// SPDX-License-Identifier: AGPL-3.0-or-later

// Replacing a track's file with a better one (docs/library.md#replacing-a-tracks-file):
// the file is uploaded into the buffer zone bound to the track, compared
// with the track's, then replaces it.

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { type Schemas, type TrackDetail, api, errorMessage, unwrap } from "../api";
import { t } from "../i18n";
import { trackName } from "../lib/format";
import { useAction } from "../lib/session";
import { AUDIO_EXTENSIONS, replacingTransport, uploadFile } from "../lib/upload";
import { TaskState, useTask } from "./Task";
import { Banner, Modal, useToast } from "./ui";

/** How a buffer file's audio compares with its track's, in words. */
export function replacementText(replacement: Schemas["StagedReplacement"]): string {
  if (!replacement.same_audio) {
    return replacement.reason ?? t("replace.notSame");
  }
  const offset = replacement.offset_ms ?? 0;
  return offset === 0
    ? t("replace.sameAligned")
    : t("replace.sameOffset", {
        offset: `${offset > 0 ? "+" : "−"}${(Math.abs(offset) / 1000).toFixed(3)} s`,
      });
}

/** Whether the comparison of a ready file is there, or it will not come. */
function settled(file: Schemas["StagedFile"] | undefined): boolean {
  return (
    file !== undefined &&
    file.status !== "receiving" &&
    file.status !== "identifying" &&
    (file.status !== "ready" || Boolean(file.replacement))
  );
}

export function ReplaceFileDialog({
  track,
  open,
  onClose,
}: Readonly<{ track: TrackDetail; open: boolean; onClose: () => void }>) {
  const client = useQueryClient();
  const toast = useToast();
  const [picked, setPicked] = useState<File | null>(null);
  const [sent, setSent] = useState(0);
  const [fileId, setFileId] = useState<number | null>(null);
  const [taskId, setTaskId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const task = useTask(taskId);
  useEffect(() => {
    if (open) {
      setPicked(null);
      setSent(0);
      setFileId(null);
      setTaskId(null);
      setError(null);
    }
  }, [open]);
  const staged = useQuery({
    queryKey: ["staged-file", fileId],
    enabled: fileId !== null,
    queryFn: () =>
      unwrap(
        api.GET("/api/v1/staging/uploads/{id}", {
          params: { path: { id: fileId ?? 0 } },
        }),
      ),
    refetchInterval: (query) => (settled(query.state.data) ? false : 1500),
  });
  const upload = useAction(
    async (file: File) => {
      const group = await unwrap(
        api.POST("/api/v1/staging/groups", {
          body: { name: trackName(track) },
        }),
      );
      return uploadFile(replacingTransport(track.id), group.id, file, file.name, { onProgress: setSent });
    },
    { onSuccess: (id) => setFileId(id) },
  );
  const replace = useAction(
    (confirm: boolean) =>
      unwrap(
        api.POST("/api/v1/staging/files/replace", {
          body: { file_ids: [fileId ?? 0], confirm },
        }),
      ),
    { onSuccess: (queued) => setTaskId(queued.id) },
  );
  useEffect(() => {
    const done = task.data;
    if (done?.status === "done") {
      const skipped = done.report?.skipped[0];
      if (skipped) {
        setError(skipped.reason);
      } else {
        toast(t("replace.done"));
        onClose();
      }
      void client.invalidateQueries({ queryKey: ["track", track.id] });
      void client.invalidateQueries({ queryKey: ["buffer"] });
    } else if (done?.status === "failed") {
      setError(done.error ?? t("replace.failed"));
    }
  }, [task.data, client, toast, onClose, track.id]);

  // Left in the buffer zone when not used, the file is discarded.
  const close = () => {
    if (fileId !== null && taskId === null) {
      void api.POST("/api/v1/staging/discard", {
        body: { file_ids: [fileId] },
      });
    }
    onClose();
  };
  const file = staged.data;
  const replacement = file?.replacement;
  const busy = upload.isPending || replace.isPending || (taskId !== null && !error);
  return (
    <Modal
      title={t("replace.title")}
      open={open}
      onClose={close}
      footer={
        <>
          <button type="button" className="btn" onClick={close}>
            {t("common.cancel")}
          </button>
          {fileId === null ? (
            <button
              type="button"
              className="btn primary"
              disabled={!picked || busy}
              onClick={() => picked && upload.mutate(picked)}
            >
              {t("replace.upload")}
            </button>
          ) : (
            <button
              type="button"
              className={replacement?.same_audio === false ? "btn danger" : "btn primary"}
              disabled={!replacement || file?.status !== "ready" || busy}
              onClick={() => replace.mutate(replacement?.same_audio === false)}
            >
              {replacement?.same_audio === false ? t("replace.anyway") : t("replace.action")}
            </button>
          )}
        </>
      }
    >
      <div className="stack">
        <p className="muted small" style={{ margin: 0 }}>
          {t("replace.help")}
        </p>
        {fileId === null && (
          <label className="field">
            <span>{t("replace.file")}</span>
            <input
              type="file"
              accept={AUDIO_EXTENSIONS.map((extension) => `.${extension}`).join(",")}
              disabled={upload.isPending}
              onChange={(event) => setPicked(event.target.files?.[0] ?? null)}
            />
          </label>
        )}
        {upload.isPending && picked && (
          <div className="progress" title={t("buffer.receiving")}>
            <div
              style={{
                width: `${picked.size ? (100 * sent) / picked.size : 0}%`,
              }}
            />
          </div>
        )}
        {fileId !== null && !settled(file) && (
          <span className="row small muted">
            <span className="spinner" /> {t("replace.comparing")}
          </span>
        )}
        {file?.status === "failed" && <Banner kind="bad">{file.error ?? t("buffer.failed")}</Banner>}
        {replacement && (
          <p className={replacement.same_audio ? "good" : "bad"} style={{ margin: 0 }}>
            {replacementText(replacement)}
          </p>
        )}
        {replacement?.same_audio === false && <Banner kind="warn">{t("replace.notSameHelp")}</Banner>}
        {taskId !== null && !error && <TaskState task={task.data} />}
        {error && <Banner kind="bad">{error}</Banner>}
        {staged.error && <Banner kind="bad">{errorMessage(staged.error)}</Banner>}
      </div>
    </Modal>
  );
}
