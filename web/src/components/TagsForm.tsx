// SPDX-License-Identifier: AGPL-3.0-or-later

// A track's tags as one form (docs/web.md#track): every field with its value,
// MusicBrainz's beside it when it differs, saved in Heron then in the file.

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { type ReactNode, useEffect, useState } from "react";
import { type Schemas, type TrackDetail, api, unwrap } from "../api";
import { type PlainKey, number as amount, t } from "../i18n";
import { useAction, useCan } from "../lib/session";
import { ScaleSelect, TAG_FIELDS } from "./SelectionActions";
import { TagValueInput, suggestedField } from "./TagValueInput";
import { useTask } from "./Task";
import { Banner, Card, Field } from "./ui";

type TagField = Schemas["TagField"];
type Draft = Partial<Record<TagField, string>>;

const FIELDS: { field: TagField; label: PlainKey; number?: boolean }[] = [
  ...TAG_FIELDS,
  { field: "record_label", label: "selection.recordLabel" },
  { field: "isrc", label: "selection.isrc" },
  { field: "bpm", label: "library.column.bpm", number: true },
  { field: "mood", label: "library.column.mood" },
];
const LABELS = Object.fromEntries(FIELDS.map(({ field, label }) => [field, label])) as Record<
  TagField,
  PlainKey
>;

function values(track: TrackDetail): Record<TagField, string> {
  const text = (value: string | number | null | undefined) => value?.toString() ?? "";
  return {
    title: text(track.title),
    artist: text(track.artist),
    album: text(track.album),
    album_artist: text(track.album_artist),
    year: text(track.year),
    genre: text(track.genre),
    track: text(track.file.track_number),
    disc: text(track.file.disc_number),
    record_label: text(track.record_label),
    isrc: text(track.isrc),
    bpm: text(track.bpm_by_hand),
    mood: text(track.mood),
  };
}

export function TagsForm({ track }: Readonly<{ track: TrackDetail }>) {
  const canEdit = useCan("operator") && !track.deleted_at_unix_ms;
  const client = useQueryClient();
  const programming = useQuery({
    queryKey: ["settings", "programming"],
    queryFn: () => unwrap(api.GET("/api/v1/settings/programming")),
  });
  // Only what was changed: a refreshed track does not undo what is typed.
  const [draft, setDraft] = useState<Draft>({});
  const [taskId, setTaskId] = useState<number | null>(null);
  const task = useTask(taskId).data;
  const finished = task?.status === "done" || task?.status === "failed";
  useEffect(() => {
    if (finished) {
      for (const queryKey of [["track", track.id], ["tracks"], ["tag-overrides"], ["library-batches"]]) {
        void client.invalidateQueries({ queryKey });
      }
    }
  }, [finished, client, track.id]);

  const saved = values(track);
  const changed = (Object.keys(draft) as TagField[]).filter((field) => draft[field]?.trim() !== saved[field]);
  const save = useAction(
    (fields: TagField[]) =>
      unwrap(
        api.POST("/api/v1/tracks/tags", {
          body: {
            selection: { track_ids: [track.id] },
            set: Object.fromEntries(fields.map((field) => [field, (draft[field] ?? saved[field]).trim() || null])),
          },
        }),
      ),
    {
      invalidate: [["track", track.id], ["tracks"], ["library-tasks"]],
      onSuccess: (queued) => {
        setDraft({});
        setTaskId(queued.id);
      },
    },
  );
  const busy = save.isPending || (taskId !== null && !finished);

  const mb = track.musicbrainz;
  const fromMusicbrainz: Draft = {
    album: mb?.album ?? "",
    year: mb?.first_release_year?.toString() ?? "",
    genre: mb?.genres[0] ?? "",
    record_label: mb?.record_label ?? "",
    isrc: mb?.isrc ?? "",
  };
  const measured = track.analysis?.bpm;

  const input = (field: TagField, numeric?: boolean): ReactNode => {
    const value = draft[field] ?? saved[field];
    const set = (text: string) => setDraft((all) => ({ ...all, [field]: text }));
    const suggested = suggestedField(field);
    if (field === "mood") {
      // The mood of a former scale stays offered.
      const scale = programming.data?.moods ?? [];
      return (
        <ScaleSelect
          values={saved.mood && !scale.includes(saved.mood) ? [saved.mood, ...scale] : scale}
          value={value}
          set={set}
        />
      );
    }
    if (suggested) {
      return (
        <TagValueInput
          field={suggested}
          value={value}
          onValue={set}
          artist={draft.artist ?? saved.artist}
          aria-label={t(LABELS[field])}
        />
      );
    }
    return (
      <input
        className="input"
        type={numeric ? "number" : "text"}
        min={field === "bpm" ? 20 : 1}
        max={field === "bpm" ? 400 : undefined}
        step={field === "bpm" ? 0.1 : undefined}
        value={value}
        placeholder={field === "bpm" && measured ? t("tagsForm.measured", { bpm: amount(measured) }) : undefined}
        list={field === "genre" ? "tags-form-genres" : undefined}
        onChange={(event) => set(event.target.value)}
      />
    );
  };
  const hint = (field: TagField): ReactNode => {
    const theirs = fromMusicbrainz[field];
    if (!theirs || theirs === (draft[field] ?? saved[field])) {
      return undefined;
    }
    return (
      <>
        MusicBrainz: {theirs}{" "}
        {canEdit && (
          <button
            type="button"
            className="link-button"
            onClick={() => setDraft((all) => ({ ...all, [field]: theirs }))}
            aria-label={t("tagsForm.useValue", { field: t(LABELS[field]), value: theirs })}
          >
            {t("tagsForm.use")}
          </button>
        )}
      </>
    );
  };

  return (
    <Card title={t("tagsForm.title")}>
      <form
        className="stack"
        onSubmit={(event) => {
          event.preventDefault();
          save.mutate(changed);
        }}
      >
        <Written task={task} pending={busy ? [] : track.tag_overrides} retry={canEdit ? save.mutate : undefined} />
        <fieldset disabled={!canEdit || busy} style={{ border: 0, padding: 0 }}>
          <div className="form-grid">
            {FIELDS.map(({ field, label, number }) => (
              <Field key={field} label={t(label)} hint={hint(field)}>
                {input(field, number)}
              </Field>
            ))}
          </div>
          <datalist id="tags-form-genres">
            {mb?.genres.map((genre) => <option key={genre} value={genre} />)}
          </datalist>
        </fieldset>
        {canEdit && (
          <div className="row between">
            <span className="muted small">{t("tagsForm.help")}</span>
            <div className="row">
              {changed.length > 0 && (
                <button type="button" className="btn" disabled={busy} onClick={() => setDraft({})}>
                  {t("tagsForm.revert")}
                </button>
              )}
              <button type="submit" className="btn primary" disabled={changed.length === 0 || busy}>
                {t("common.save")}
              </button>
            </div>
          </div>
        )}
      </form>
    </Card>
  );
}

/** Where the values are: being written, in the file too, or in Heron only and why. */
function Written({
  task,
  pending,
  retry,
}: Readonly<{
  task: Schemas["LibraryTask"] | undefined;
  pending: TagField[];
  retry: ((fields: TagField[]) => void) | undefined;
}>) {
  if (task?.status === "pending" || task?.status === "running") {
    return (
      <output className="row small muted">
        <span className="spinner" /> {t("tagsForm.writing")}
      </output>
    );
  }
  const reason = task?.error ?? task?.report?.skipped[0]?.reason;
  if (reason || pending.length > 0) {
    return (
      <Banner kind="warn">
        {reason
          ? t("tagsForm.notWritten", { reason })
          : t("tagsForm.pending", { fields: pending.map((field) => t(LABELS[field])).join(", ") })}{" "}
        {retry && pending.length > 0 && (
          <button type="button" className="link-button" onClick={() => retry(pending)}>
            {t("tagsForm.retry")}
          </button>
        )}
      </Banner>
    );
  }
  return task ? <output className="small good">{t("tagsForm.written")}</output> : null;
}
