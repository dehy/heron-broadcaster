// SPDX-License-Identifier: AGPL-3.0-or-later

// The review of library tracks, as files are reviewed on Import music:
// accept the release found, pick another one, search MusicBrainz again, or
// give the track its tags by hand ("not on MusicBrainz"); put it in a
// category; move it to the trash. Damage found in its file is shown.

import { type UseQueryResult, useQuery, useQueryClient } from "@tanstack/react-query";
import { type Dispatch, type ReactNode, type SetStateAction, useEffect, useRef, useState } from "react";
import { type LibraryTask, type Schemas, api, unwrap } from "../api";
import { useTask } from "../components/Task";
import { Modal, useToast } from "../components/ui";
import { type PlainKey, t } from "../i18n";
import { duration } from "../lib/format";
import { Link } from "../lib/router";
import { useAction } from "../lib/session";
import {
  AlbumPicker,
  Banner,
  type BannerText,
  CategorySelect,
  type CompareRow,
  DamageBanner,
  type Draft,
  type FooterWords,
  ManualForm,
  type Query,
  ReleaseLinks,
  ReviewFooter,
  ReviewTop,
  SearchPanel,
  TagsCompare,
  type View,
  Working,
  albumRows,
  draftChanges,
  draftInvalid,
  fromName,
  playOrPause,
  reasonText,
  releaseLine,
  rowKeys,
  tagText,
  tagsDraft,
  useShortcuts,
  withSearch,
} from "./BufferReview";

type Candidate = Schemas["ReviewCandidate"];
type AlbumKind = Schemas["AlbumKind"];
type Detail = Schemas["TrackDetail"];
type Preview = Schemas["ReleasePreview"];
type TagField = Schemas["TagField"];
type Tags = Schemas["StagedTags"];

/** The tags compared on a match, and where each is read. */
const MATCH_FIELDS: { key: keyof Tags; field: TagField; label: PlainKey; numeric?: boolean }[] = [
  { key: "title", field: "title", label: "buffer.tag.title" },
  { key: "artist", field: "artist", label: "buffer.tag.artist" },
  { key: "album", field: "album", label: "buffer.tag.album" },
  { key: "album_artist", field: "album_artist", label: "buffer.tag.albumArtist" },
  { key: "date", field: "year", label: "buffer.tag.year", numeric: true },
  { key: "track", field: "track", label: "buffer.tag.track", numeric: true },
  { key: "disc", field: "disc", label: "buffer.tag.disc", numeric: true },
];

/** How long to wait before asking again how a task does. */
const TASK_POLL_MS = 700;

/** Waits for a release preview task, then gives its tags. */
async function previewDone(task: number): Promise<Preview> {
  const done = await unwrap(api.GET("/api/v1/library/tasks/{id}", { params: { path: { id: task } } }));
  if (done.status === "done" && done.preview) {
    return done.preview;
  }
  if (done.status === "done" || done.status === "failed") {
    throw new Error(done.error ?? t("buffer.review.taskFailed"));
  }
  await new Promise((resolve) => setTimeout(resolve, TASK_POLL_MS));
  return previewDone(task);
}

/** Runs a release preview task and waits for its tags. */
async function previewOf(id: number, candidate: Candidate): Promise<Preview> {
  const queued = await unwrap(
    api.POST("/api/v1/tracks/{id}/review/preview", {
      params: { path: { id } },
      body: { release_id: candidate.release_id, recording_id: candidate.recording_id },
    }),
  );
  return previewDone(queued.id);
}

function draftOf(detail: Detail | undefined): Draft {
  const text = (value: string | number | null | undefined) => (value === null || value === undefined ? "" : String(value));
  return {
    title: text(detail?.title),
    artist: text(detail?.artist),
    album: text(detail?.album),
    album_artist: text(detail?.album_artist),
    year: text(detail?.year),
    track: text(detail?.file?.track_number),
    disc: text(detail?.file?.disc_number),
  };
}

/** The release a track is matched to (or proposed), among its candidates. */
function currentOf(detail: Detail | undefined): Candidate | undefined {
  const id = detail?.identification;
  if (!id?.release_mbid) {
    return undefined;
  }
  return (
    detail?.identification_candidates.find(
      (c) => c.release_id === id.release_mbid && c.recording_id === id.recording_mbid,
    ) ?? detail?.identification_candidates.find((c) => c.release_id === id.release_mbid)
  );
}

/** The banner of a library track. */
function trackBanner(track: Detail, view: View): BannerText {
  const status = track.identification?.status;
  if (view === "manual") {
    return { kind: "plain", title: t("buffer.review.manualTitle"), text: t("buffer.review.manualTextLibrary") };
  }
  if (view === "match") {
    return status === "identified"
      ? { kind: "good", title: t("buffer.review.identifiedTitle"), text: t("buffer.review.identifiedText") }
      : { kind: "warn", title: t("buffer.review.foundTitle"), text: reasonText(track.identification?.reason) ?? "" };
  }
  if (status === "kept") {
    return { kind: "plain", title: t("buffer.review.keptTitle"), text: t("buffer.review.keptText") };
  }
  const found = track.identification_candidates.length > 0;
  return {
    kind: found ? "plain" : "warn",
    title: found ? t("buffer.review.searchTitle") : t("buffer.review.notFoundTitle"),
    text: reasonText(track.identification?.reason) ?? t("buffer.review.notIdentified"),
  };
}

/** What accepting a match does: apply fixes, keep the match it has, or apply another. */
function acceptLabel(fixes: number, keeping: boolean): string {
  if (fixes > 0) {
    return t("buffer.review.acceptFixes", { count: fixes });
  }
  return keeping ? t("buffer.review.keepMatch") : t("buffer.review.acceptMatch");
}

const TRACK_WORDS: FooterWords = {
  discard: "buffer.review.trash",
  confirm: "buffer.review.trash",
  question: "buffer.review.trashQuestion",
  help: "buffer.review.trashHelp",
};

/** Fields fixed on top of a release's tags: `null` removes one. */
type Fixes = Record<string, string | null>;

/** The tags a release gives a track, against its own, each fixable. */
function MatchPreview({
  id,
  preview,
  fixes,
  onFixes,
  open,
  onOpen,
  busy,
}: Readonly<{
  id: number;
  preview: UseQueryResult<Preview>;
  fixes: Fixes;
  onFixes: Dispatch<SetStateAction<Fixes>>;
  open: boolean;
  onOpen: () => void;
  busy: boolean;
}>) {
  if (preview.isPending) {
    return <Working text={t("buffer.review.previewing")} />;
  }
  if (preview.isError) {
    return (
      <span className="row small bad">
        {preview.error.message}
        <button type="button" className="link-button" onClick={() => void preview.refetch()}>
          {t("buffer.review.retry")}
        </button>
      </span>
    );
  }
  const mb: Partial<Record<TagField, string>> = {};
  const rows: CompareRow[] = MATCH_FIELDS.map(({ key, field, label, numeric }) => {
    mb[field] = tagText(preview.data.applied[key], Boolean(numeric));
    const fixed = field in fixes;
    return {
      field,
      label,
      own: tagText(preview.data.own[key], Boolean(numeric)),
      value: fixed ? (fixes[field] ?? "") : (mb[field] ?? ""),
      fixed,
    };
  });
  return (
    <TagsCompare
      id={id}
      rows={rows}
      agree={rows.every((row) => row.own === mb[row.field])}
      open={open}
      onOpen={onOpen}
      busy={busy}
      help={t("buffer.review.fixesHelpLibrary")}
      onFix={(field, text) =>
        onFixes((before) => {
          const after = { ...before };
          if (text.trim() === mb[field]) {
            delete after[field];
          } else {
            after[field] = text.trim() || null;
          }
          return after;
        })
      }
      onRevert={(field) =>
        onFixes((before) => {
          const after = { ...before };
          delete after[field];
          return after;
        })
      }
      onRevertAll={() => onFixes({})}
    />
  );
}

/** The release a track is matched to, its tags, and the other releases found. */
function TrackMatch({
  track,
  current,
  preview,
  fixes,
  onFixes,
  tagsOpen,
  onTagsOpen,
  kinds,
  onKinds,
  busy,
  onPick,
}: Readonly<{
  track: Detail;
  current: Candidate | undefined;
  preview: UseQueryResult<Preview>;
  fixes: Fixes;
  onFixes: Dispatch<SetStateAction<Fixes>>;
  tagsOpen: boolean;
  onTagsOpen: () => void;
  kinds: AlbumKind[];
  onKinds: (kinds: AlbumKind[]) => void;
  busy: boolean;
  onPick: (candidate: Candidate) => void;
}>) {
  const [releasesOpen, setReleasesOpen] = useState(false);
  const candidates = track.identification_candidates;
  const releases = albumRows(candidates, ["studio", "live", "compilation", "single", "other"]).rows;
  const tags = draftOf(track);
  return (
    <>
      {current ? (
        <MatchPreview
          id={track.id}
          preview={preview}
          fixes={fixes}
          onFixes={onFixes}
          open={tagsOpen}
          onOpen={onTagsOpen}
          busy={busy}
        />
      ) : (
        <div className="review-compare" style={{ gridTemplateColumns: "7rem minmax(0, 1fr)" }}>
          {MATCH_FIELDS.slice(0, 5).map(({ field, label }) => (
            <span key={field} style={{ display: "contents" }}>
              <span className="muted">{t(label)}</span>
              <span>{tags[field] || "—"}</span>
            </span>
          ))}
        </div>
      )}
      {current && (
        <>
          <div className="row small" style={{ gap: "1rem" }}>
            <span className="muted" style={{ flex: 1 }}>
              {releaseLine(current)}
            </span>
            <ReleaseLinks current={current} count={releases.length} open={releasesOpen} onOpen={setReleasesOpen} />
          </div>
          {releasesOpen && (
            <AlbumPicker candidates={candidates} current={current} kinds={kinds} onKinds={onKinds} busy={busy} onPick={onPick} />
          )}
        </>
      )}
      {track.identification?.status !== "identified" && <span className="muted small">{t("buffer.review.applyHelp")}</span>}
    </>
  );
}

/** What the manual form starts from: the words searched, the `song` picked from the search with its fixes, or the track's `own` tags. */
function manualDraft(own: Draft, view: View, query: Query, song: Parameters<typeof tagsDraft>[0], fixes: Fixes): Draft {
  if (view === "search") {
    return withSearch(own, query, own);
  }
  if (!song) {
    return own;
  }
  const fixed = Object.fromEntries(Object.entries(fixes).map(([field, value]) => [field, value ?? ""]));
  return { ...tagsDraft(song), ...fixed };
}

/** The library's tracks reviewed one after another. */
export function LibraryReviewDialog({
  queue,
  start,
  onClose,
}: Readonly<{ queue: number[]; start: number; onClose: () => void }>) {
  const client = useQueryClient();
  const toast = useToast();
  const [index, setIndex] = useState(start);
  const id = queue[index] ?? 0;
  const detail = useQuery({
    queryKey: ["track", id],
    queryFn: () => unwrap(api.GET("/api/v1/tracks/{id}", { params: { path: { id } } })),
  });
  const library = useQuery({
    queryKey: ["library-settings"],
    queryFn: () => unwrap(api.GET("/api/v1/settings/library")),
  });
  const categories = useQuery({ queryKey: ["categories"], queryFn: () => unwrap(api.GET("/api/v1/categories")) });
  const track = detail.data;
  // A search result picked: reviewed, and fixed, before it is applied.
  const [picked, setPicked] = useState<Candidate | null>(null);
  const current = picked ?? currentOf(track);
  const [view, setView] = useState<View>("search");
  const [confirming, setConfirming] = useState(false);
  const [query, setQuery] = useState<Query>({ title: "", artist: "", album: "" });
  const [searched, setSearched] = useState(false);
  const [kinds, setKinds] = useState<AlbumKind[]>(["studio"]);
  const [draft, setDraft] = useState<Draft>({});
  const [fixes, setFixes] = useState<Fixes>({});
  const [tagsOpen, setTagsOpen] = useState(false);
  const [lastCategory, setLastCategory] = useState<number | null>(null);
  // The running task, what it does, and what follows once it is done.
  const [taskId, setTaskId] = useState<number | null>(null);
  const [doing, setDoing] = useState("");
  const after = useRef<((done: LibraryTask) => void) | null>(null);
  const task = useTask(taskId);
  const audio = useRef<HTMLAudioElement>(null);

  const shown = useRef<number | null>(null);
  useEffect(() => {
    if (!track || shown.current === track.id) {
      return;
    }
    shown.current = track.id;
    setView(currentOf(track) || track.identification?.status === "identified" ? "match" : "search");
    setConfirming(false);
    setSearched(false);
    setQuery({ title: track.title ?? "", artist: track.artist ?? "", album: track.album ?? "" });
    setDraft(draftOf(track));
    setFixes({});
    setTagsOpen(false);
    setPicked(null);
  }, [track]);
  // Fixes belong to one release.
  // biome-ignore lint/correctness/useExhaustiveDependencies: reset when the release changes.
  useEffect(() => setFixes({}), [current?.release_id, current?.recording_id]);
  const preview = useQuery({
    queryKey: ["review-preview", id, current?.release_id, current?.recording_id],
    enabled: view === "match" && current !== undefined && taskId === null,
    staleTime: Number.POSITIVE_INFINITY,
    retry: false,
    queryFn: () => (current ? previewOf(id, current) : Promise.reject(new Error("no release"))),
  });

  const refresh = () => {
    for (const key of [["track", id], ["review"], ["todo-counts"], ["tracks"], ["categories"], ["library-batches"]]) {
      void client.invalidateQueries({ queryKey: key });
    }
  };
  useEffect(() => {
    const status = task.data?.status;
    if (status !== "done" && status !== "failed") {
      return;
    }
    if (status === "failed") {
      toast(task.data?.error ?? t("buffer.review.taskFailed"), true);
    }
    setTaskId(null);
    refresh();
    const then = after.current;
    after.current = null;
    if (status === "done" && task.data) {
      then?.(task.data);
    }
    // biome-ignore lint/correctness/useExhaustiveDependencies: once per finished task.
  }, [task.data?.status]);

  /** Runs a library task, saying what it does, then `then` once it is done. */
  const run = (started: Promise<LibraryTask>, what: string, then?: (done: LibraryTask) => void) => {
    setDoing(what);
    after.current = then ?? null;
    started.then((queued) => setTaskId(queued.id)).catch((error: unknown) => toast(String(error), true));
  };

  const next = () => {
    if (index + 1 < queue.length) {
      setIndex(index + 1);
    } else {
      onClose();
    }
  };
  const move = (by: number) => setIndex((index + by + queue.length) % queue.length);
  /** `then` unless heron-librarian left the file as it was: then why, and the track stays open. */
  const unlessSkipped = (then: () => void) => (done: LibraryTask) => {
    const why = done.report?.skipped[0]?.reason;
    if (why) {
      toast(t("buffer.review.notDone", { reason: why }), true);
    } else {
      then();
    }
  };
  const name = track?.title ?? track?.path ?? "";

  const categorize = () => {
    if (track?.categories.length === 0 && lastCategory !== null) {
      void api.POST("/api/v1/tracks/categories", {
        body: { selection: { track_ids: [id] }, add: [{ category_id: lastCategory, weight: 1 }] },
      });
    }
  };
  const identified = track?.identification?.status === "identified";
  const keeping = identified && current?.release_id === track?.identification?.release_mbid;
  const acceptMatch = () => {
    categorize();
    if (!current) {
      next();
      return;
    }
    const release = current.release_title ?? current.release_id;
    if (keeping && Object.keys(fixes).length === 0) {
      toast(t("buffer.review.matchKept", { track: name, release }));
      next();
      return;
    }
    // The cover is only waited for when it goes into the file.
    const coverLater = library.data?.save_cover === true && library.data.embed_cover !== true;
    run(
      unwrap(
        api.POST("/api/v1/tracks/{id}/review/apply", {
          params: { path: { id } },
          body: { release_id: current.release_id, recording_id: current.recording_id, fixes },
        }),
      ),
      t("buffer.review.applying"),
      unlessSkipped(() => {
        toast(t(coverLater ? "buffer.review.appliedCoverLater" : "buffer.review.applied", { track: name, release }));
        next();
      }),
    );
  };
  const runSearch = (wanted: AlbumKind[]) => {
    setSearched(true);
    run(
      unwrap(
        api.POST("/api/v1/tracks/{id}/review/search", {
          params: { path: { id } },
          body: {
            title: query.title.trim(),
            artist: query.artist.trim(),
            ...(query.album.trim() ? { album: query.album.trim() } : {}),
            kinds: wanted,
          },
        }),
      ),
      t("buffer.review.searching"),
    );
  };
  const keep = useAction(() => unwrap(api.POST("/api/v1/tracks/{id}/review/keep", { params: { path: { id } } })), {
    invalidate: [["track", id], ["review"], ["todo-counts"]],
  });
  const acceptManual = async () => {
    if (!track) {
      return;
    }
    categorize();
    const set = draftChanges(draft, draftOf(track));
    const done = (said: string) =>
      keep.mutate(undefined, {
        onSuccess: () => {
          toast(said);
          next();
        },
      });
    if (Object.keys(set).length === 0) {
      done(t("buffer.review.tagsKept", { track: name }));
    } else {
      run(
        unwrap(api.POST("/api/v1/tracks/tags", { body: { selection: { track_ids: [id] }, set } })),
        t("buffer.review.writingTags"),
        unlessSkipped(() => done(t("buffer.review.tagsWritten", { track: name }))),
      );
    }
  };
  const setCategory = async (value: string) => {
    if (!track) {
      return;
    }
    const chosen = value ? Number(value) : null;
    setLastCategory(chosen);
    const remove = track.categories.map((c) => c.category_id).filter((c) => c !== chosen);
    if (remove.length > 0) {
      await api.POST("/api/v1/tracks/categories", { body: { selection: { track_ids: [id] }, remove } });
    }
    if (chosen !== null) {
      await api.POST("/api/v1/tracks/categories", {
        body: { selection: { track_ids: [id] }, add: [{ category_id: chosen, weight: 1 }] },
      });
    }
    refresh();
  };
  const discard = () => {
    setConfirming(false);
    run(unwrap(api.POST("/api/v1/tracks/delete", { body: { track_ids: [id] } })), t("buffer.review.trashing"), () => {
      toast(t("buffer.review.trashed"));
      next();
    });
  };
  const manualWaits = view === "match" && picked !== null && preview.isPending;
  const toManual = () => {
    if (manualWaits) {
      return;
    }
    const song = picked ? preview.data?.applied : undefined;
    setDraft(manualDraft(draftOf(track), view, query, song, fixes));
    setView("manual");
  };
  const usePicked = (candidate: Candidate) => {
    setPicked(candidate);
    setView("match");
  };

  const busy = taskId !== null || keep.isPending || !track;
  const acceptBy: Record<View, (() => void) | undefined> = {
    match: acceptMatch,
    search: undefined,
    manual: () => void acceptManual(),
  };
  const candidates = track?.identification_candidates ?? [];
  const albums = albumRows(candidates, kinds);
  useShortcuts(
    busy
      ? undefined
      : {
          arrowleft: () => move(-1),
          arrowright: () => move(1),
          " ": () => playOrPause(audio.current),
          d: () => setConfirming(true),
          s: () => setView("search"),
          m: toManual,
          a: acceptBy[view],
          ...(view === "search" ? rowKeys(albums.rows, usePicked) : {}),
        },
  );
  const footer = (
    <ReviewFooter
      words={TRACK_WORDS}
      confirming={confirming}
      onConfirming={setConfirming}
      discarding={false}
      onDiscard={discard}
      view={view}
      onView={setView}
      busy={busy}
      accept={acceptLabel(Object.keys(fixes).length, keeping)}
      canAccept
      onAccept={acceptMatch}
      backToMatch={current !== undefined}
      manualFirst={searched && candidates.length === 0}
      manualWaits={manualWaits}
      onManual={toManual}
      draftBad={draftInvalid(draft)}
      onAcceptManual={() => void acceptManual()}
    />
  );
  const body: Record<View, ReactNode> | null = track
    ? {
        match: (
          <TrackMatch
            key={track.id}
            track={track}
            current={current}
            preview={preview}
            fixes={fixes}
            onFixes={setFixes}
            tagsOpen={tagsOpen}
            onTagsOpen={() => setTagsOpen(true)}
            kinds={kinds}
            onKinds={setKinds}
            busy={busy}
            onPick={setPicked}
          />
        ),
        search: (
          <SearchPanel
            query={query}
            onQuery={setQuery}
            kinds={kinds}
            onKinds={setKinds}
            searched={searched}
            busy={busy}
            albums={albums}
            length={track.duration_ms ?? 0}
            onSearch={runSearch}
            onUse={usePicked}
          />
        ),
        manual: <ManualForm draft={draft} onDraft={setDraft} named={fromName(track.path)} />,
      }
    : null;

  return (
    <Modal title={t("buffer.review.title", { index: index + 1, total: queue.length })} open onClose={onClose} wide footer={footer}>
      {track && body ? (
        // biome-ignore lint: the shortcuts are the dialog's, not one control's.
        <div className="stack review" tabIndex={-1} data-autofocus>
          <ReviewTop
            name={
              <Link to={`/library/${id}`} className="mono small ellipsis" style={{ flex: 1 }}>
                {track.path}
              </Link>
            }
            info={duration(track.duration_ms ?? 0)}
            src={`/api/v1/tracks/${id}/audio`}
            audio={audio}
            onMove={move}
          />
          <DamageBanner flags={track.damage} text={t("buffer.review.damagedTextLibrary")} />
          <Banner banner={trackBanner(track, view)} />
          {taskId === null ? body[view] : <Working text={task.data?.status === "pending" ? t("review.waiting") : doing} />}
          <CategorySelect
            value={track.categories[0]?.category_id ?? lastCategory ?? ""}
            disabled={busy}
            categories={categories.data}
            onChange={(value) => void setCategory(value)}
          />
          <span className="muted small">{t("buffer.review.keys")}</span>
        </div>
      ) : (
        <p className="muted">{t("ui.loading")}</p>
      )}
    </Modal>
  );
}
