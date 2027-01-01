// SPDX-License-Identifier: AGPL-3.0-or-later

// Reviewing the files of the buffer zone one after another: accept what
// MusicBrainz found (with fixes of your own on top), pick another release,
// search MusicBrainz again, or give the file its tags by hand; put it in a
// category; discard it. The parts shared with the review of library tracks
// (LibraryReview.tsx) are here too.

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { type Dispatch, type ReactNode, type RefObject, type SetStateAction, useEffect, useRef, useState } from "react";
import { type Schemas, api, unwrap } from "../api";
import { type TagValue, TagValueInput, suggestedField } from "../components/TagValueInput";
import { Icon, Modal } from "../components/ui";
import { type PlainKey, t } from "../i18n";
import { bytes, duration } from "../lib/format";
import { Link } from "../lib/router";
import { useAction } from "../lib/session";

type StagedFile = Schemas["StagedFile"];
type Candidate = Schemas["ReviewCandidate"];
type AlbumKind = Schemas["AlbumKind"];
type TagField = Schemas["TagField"];
type StagedTags = Schemas["StagedTags"];
/** A tag's value, as the API gives it. */
type TagScalar = string | number | boolean | null | undefined;

/** Waiting for a decision: nobody accepted a release or the file's own tags. */
export function toReview(file: StagedFile): boolean {
  return file.status === "ready" && file.choice?.kind !== "release" && file.choice?.kind !== "own";
}

/** Accepted: a release, or its own tags, was settled on. */
export function isAccepted(file: StagedFile): boolean {
  return file.status === "ready" && (file.choice?.kind === "release" || file.choice?.kind === "own");
}

/** Found for sure, and its own tags already say the same. */
export function isSure(file: StagedFile): boolean {
  if (!toReview(file) || file.identification?.status !== "identified" || !file.release_id) {
    return false;
  }
  return FIELDS.every(({ key }) => same(file.own_tags?.[key], file.tags?.[key]));
}

/** The release and recording a file is matched to now, as a candidate. */
export function currentCandidate(file: StagedFile): Candidate | undefined {
  const recording = file.choice?.kind === "release" ? file.choice.recording_id : file.identification?.recording_id;
  return (
    file.candidates.find((c) => c.release_id === file.release_id && c.recording_id === recording) ??
    file.candidates.find((c) => c.release_id === file.release_id)
  );
}

/** The text a tag starts from in a field: a date's year for the year. */
export function tagText(value: TagScalar, numeric: boolean): string {
  if (value === null || value === undefined || value === false) {
    return "";
  }
  const text = String(value);
  return numeric ? (/^\d+/.exec(text)?.[0] ?? "") : text;
}

function same(a: TagScalar, b: TagScalar) {
  return tagText(a, false).trim() === tagText(b, false).trim();
}

/** The tags compared, and the field that edits each. */
export const FIELDS: { key: keyof StagedTags; field: TagField; label: PlainKey; numeric?: boolean }[] = [
  { key: "title", field: "title", label: "buffer.tag.title" },
  { key: "artist", field: "artist", label: "buffer.tag.artist" },
  { key: "album", field: "album", label: "buffer.tag.album" },
  { key: "album_artist", field: "album_artist", label: "buffer.tag.albumArtist" },
  { key: "date", field: "year", label: "buffer.tag.year", numeric: true },
  { key: "track", field: "track", label: "buffer.tag.track", numeric: true },
  { key: "disc", field: "disc", label: "buffer.tag.disc", numeric: true },
];

/** The manual form's layout. */
const SIZES: Record<string, string> = {
  title: "full",
  artist: "wide",
  album: "wide",
  album_artist: "wide",
  year: "narrow",
  track: "narrow",
  disc: "narrow",
};

/** The text of each tag field of the manual form. */
export type Draft = Partial<Record<TagField, string>>;

/** The manual form with these tags. */
export function tagsDraft(tags: StagedTags | null | undefined): Draft {
  const draft: Draft = {};
  for (const { key, field, numeric } of FIELDS) {
    draft[field] = tagText(tags?.[key], Boolean(numeric));
  }
  return draft;
}

/** An album given to the search by its MusicBrainz ID, or its address on any host (as `AlbumId::parse` of heron-librarian), not its name. */
const ALBUM_ID = /musicbrainz\.org\/|(^|\/)[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}\/*([?#]|$)/i;

/** `draft` with the words typed to search MusicBrainz, where they differ from `own`, what the search started from. */
export function withSearch(draft: Draft, query: Query, own: Draft): Draft {
  const typed = (["title", "artist", "album"] as const).filter(
    (field) =>
      query[field].trim() &&
      query[field].trim() !== own[field]?.trim() &&
      !(field === "album" && ALBUM_ID.test(query.album.trim())),
  );
  return { ...draft, ...Object.fromEntries(typed.map((field) => [field, query[field].trim()])) };
}

/** A number field that is not a positive whole number. */
function badNumber(text: string | undefined): boolean {
  const value = text?.trim() ?? "";
  return value !== "" && (!/^\d+$/.test(value) || Number(value) < 1);
}

/** Whether a number of the manual form is wrong: it cannot be accepted. */
export function draftInvalid(draft: Draft): boolean {
  return FIELDS.some(({ field, numeric }) => numeric && badNumber(draft[field]));
}

/** The tags `draft` changes from `base`: `null` removes one. */
export function draftChanges(draft: Draft, base: Draft): Record<string, string | null> {
  const set: Record<string, string | null> = {};
  for (const { field } of FIELDS) {
    if ((draft[field] ?? "").trim() !== (base[field] ?? "").trim()) {
      set[field] = draft[field]?.trim() || null;
    }
  }
  return set;
}

/**
 * What a file's name says: "Artist - Title", with a track number before
 * ("01 - Artist - Title", "01. Title"). Nothing for a name that is only a
 * title.
 */
export function fromName(path: string): Draft | null {
  const base = (path.split("/").pop() ?? path)
    .replace(/\.[^.]+$/, "")
    .replaceAll("_", " ")
    .replaceAll(/\s+/g, " ")
    .trim();
  const numbered = /^(\d{1,3})(?:\s*[-.)]\s*|\s+)(\S.*)$/.exec(base);
  const track = numbered?.[1] ? String(Number(numbered[1])) : undefined;
  const rest = numbered?.[2] ?? base;
  // One space around the dash: the spaces were made single above.
  const [artist, ...title] = rest.split(/ [-–—] /);
  if (artist && title.length > 0) {
    return { artist: artist.trim(), title: title.join(" - ").trim(), ...(track ? { track } : {}) };
  }
  return track ? { title: rest.trim(), track } : null;
}

export function releaseLine(candidate: Candidate): string {
  return [
    candidate.release_group_title ?? candidate.release_title ?? candidate.release_id,
    candidate.album_kind ? t(`buffer.review.kinds.${candidate.album_kind}`) : null,
    (candidate.album_date ?? candidate.date)?.slice(0, 4),
    candidate.track ? t("buffer.review.trackNumber", { track: candidate.track }) : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

/** A length in seconds, as `m:ss`. */
function clock(ms: number | null | undefined): string {
  return ms ? duration(ms) : "–";
}

/** The damage a file can have, and what it means for it. */
const DAMAGE: Partial<Record<string, PlainKey>> = {
  broken_seek_table: "buffer.flag.seekTableHelp",
  damaged_audio: "buffer.flag.damagedHelp",
  mixed_streams: "buffer.flag.mixedHelp",
  undecodable: "buffer.flag.unreadableHelp",
};

/** Where a review is: the match, a search, or tags given by hand. */
export type View = "match" | "search" | "manual";

/** Where a file's review starts: its match, else the search. */
function firstView(file: StagedFile | undefined): View {
  return file?.release_id ? "match" : "search";
}

/** What a review says of the file or track shown. */
export type BannerText = { kind: "good" | "warn" | "plain" | "bad"; title: string; text: string };

/** The banner of a file of the buffer zone. */
function fileBanner(file: StagedFile, view: View, agree: boolean, keyOff: boolean, found: boolean): BannerText {
  if (view === "manual") {
    return { kind: "plain", title: t("buffer.review.manualTitle"), text: t("buffer.review.manualText") };
  }
  if (view === "match") {
    if (file.choice?.kind === "release" && file.identification?.status !== "identified") {
      return { kind: "good", title: t("buffer.review.pickedTitle"), text: t("buffer.review.pickedText") };
    }
    const score = Math.round((file.identification?.score ?? 0) * 100);
    return {
      kind: agree ? "good" : "warn",
      title: t("buffer.review.foundTitle"),
      text: agree ? t("buffer.review.foundAgree", { score }) : t("buffer.review.foundDiffer", { score }),
    };
  }
  if (keyOff) {
    return { kind: "warn", title: t("buffer.review.keyOffTitle"), text: t("buffer.review.keyOffText") };
  }
  if (file.release_id || found) {
    return { kind: "plain", title: t("buffer.review.searchTitle"), text: t("buffer.review.searchText") };
  }
  return {
    kind: "warn",
    title: t("buffer.review.notFoundTitle"),
    text: reasonText(file.identification?.reason) ?? t("buffer.review.notFoundText"),
  };
}

/** The reasons heron-librarian gives, in the reader's language; one it
 * does not know as it is. */
const REASONS: [RegExp, (m: RegExpMatchArray) => string][] = [
  [/^found by its sound \(AcoustID (\d+)%\)/, (m) => t("buffer.reason.foundBySound", { score: m[1] ?? "" })],
  [/^no title or artist to search/, () => t("buffer.reason.noTitle")],
  [/^not found on MusicBrainz by its title/, () => t("buffer.reason.notFoundBySearch")],
  [/^found on MusicBrainz by its title/, () => t("buffer.reason.foundBySearch")],
  [/^on MusicBrainz now/, () => t("buffer.reason.onMbNow")],
  [/^identification failed: (.*)$/s, (m) => t("buffer.reason.failed", { error: m[1] ?? "" })],
  [/^not found on AcoustID/, () => t("buffer.reason.notOnAcoustid")],
  [/^best AcoustID score ([\d.]+) is below ([\d.]+)/, (m) => t("buffer.reason.lowScore", { best: m[1] ?? "", min: m[2] ?? "" })],
  [/^the audio could not be fingerprinted/, () => t("buffer.reason.noFingerprint")],
  [/^matches (\d+) albums,/, (m) => t("buffer.reason.albums", { count: m[1] ?? "" })],
  [/^matches (\d+) editions of one album,/, (m) => t("buffer.reason.editions", { count: m[1] ?? "" })],
  [/^matches (\d+) releases,/, (m) => t("buffer.reason.releases", { count: m[1] ?? "" })],
  [/^matches several tracks of the release/, () => t("buffer.reason.severalTracks")],
];

export function reasonText(reason: string | null | undefined): string | undefined {
  if (!reason) {
    return undefined;
  }
  for (const [pattern, text] of REASONS) {
    const found = pattern.exec(reason);
    if (found) {
      return text(found);
    }
  }
  return reason;
}

/** The search's row keys: 1 to 9 use the row of that number, A the only row. */
export function rowKeys(rows: Candidate[], use: (candidate: Candidate) => void): Record<string, () => void> {
  const keys: Record<string, () => void> = {};
  rows.slice(0, 9).forEach((candidate, index) => {
    keys[String(index + 1)] = () => use(candidate);
  });
  const [only] = rows;
  if (rows.length === 1 && only) {
    keys.a = () => use(only);
  }
  return keys;
}

/** Whether a key pressed is for the review: not typed in a field, without a modifier. */
function forShortcuts(event: globalThis.KeyboardEvent): boolean {
  const target = event.target as HTMLElement;
  return !(
    ["INPUT", "SELECT", "TEXTAREA", "AUDIO"].includes(target.tagName) ||
    target.isContentEditable ||
    event.metaKey ||
    event.ctrlKey ||
    event.altKey ||
    event.defaultPrevented
  );
}

/**
 * The review's shortcuts, by key in lower case. They work wherever the focus
 * is in the dialog (its close button, the footer), not only in its body;
 * none while `actions` is undefined.
 */
export function useShortcuts(actions: Record<string, (() => void) | undefined> | undefined): void {
  const now = useRef(actions);
  now.current = actions;
  useEffect(() => {
    const listener = (event: globalThis.KeyboardEvent) => {
      const action = now.current?.[event.key.toLowerCase()];
      if (action && forShortcuts(event)) {
        event.preventDefault();
        action();
      }
    };
    window.addEventListener("keydown", listener);
    return () => window.removeEventListener("keydown", listener);
  }, []);
}

/** Plays the file, or pauses it. */
export function playOrPause(player: HTMLAudioElement | null): void {
  if (!player) {
    return;
  }
  if (player.paused) {
    player.play().catch(() => undefined);
  } else {
    player.pause();
  }
}

/** The file or track reviewed: its name, a way to the others, and its sound. */
export function ReviewTop({
  name,
  info,
  src,
  audio,
  onMove,
}: Readonly<{
  name: ReactNode;
  info: string;
  src: string;
  audio: RefObject<HTMLAudioElement | null>;
  onMove: (by: number) => void;
}>) {
  return (
    <>
      <div className="row" style={{ gap: "0.5rem" }}>
        <button type="button" className="btn small" aria-label={t("buffer.review.previous")} onClick={() => onMove(-1)}>
          ‹<kbd>←</kbd>
        </button>
        {name}
        <span className="muted small">{info}</span>
        <button type="button" className="btn small" aria-label={t("buffer.review.next")} onClick={() => onMove(1)}>
          <kbd style={{ margin: "0 0.35rem 0 0" }}>→</kbd>›
        </button>
      </div>
      <audio ref={audio} key={src} controls preload="metadata" src={src} style={{ width: "100%" }}>
        <track kind="captions" />
      </audio>
    </>
  );
}

/** What a review says, with links or actions after. */
export function Banner({ banner, children }: Readonly<{ banner: BannerText; children?: ReactNode }>) {
  return (
    <div className={`review-banner ${banner.kind}`}>
      <strong>{banner.title}</strong>
      <span>{banner.text}</span>
      {children}
    </div>
  );
}

/** The damage found in a file, what it means, then `children`: nothing when there is none. */
export function DamageBanner({ flags, text, children }: Readonly<{ flags: string[]; text: string; children?: ReactNode }>) {
  if (flags.length === 0) {
    return null;
  }
  return (
    <div className="review-banner bad">
      <strong>{t("buffer.review.damagedTitle")}</strong>
      <ul style={{ margin: 0, paddingLeft: "1.1rem", flexBasis: "100%" }}>
        {flags.map((flag) => (
          <li key={flag}>{t(DAMAGE[flag] ?? "buffer.flag.unreadableHelp")}</li>
        ))}
      </ul>
      <span>{text}</span>
      {children}
    </div>
  );
}

/** The work under way, in place of the review's body. */
export function Working({ text }: Readonly<{ text: string }>) {
  return (
    <span className="row small muted">
      <span className="spinner" /> {text}
    </span>
  );
}

/** One tag compared: what the file says, and what it is imported with. */
export type CompareRow = { field: TagField; label: PlainKey; own: string; value: string; fixed: boolean };

/**
 * The tags of a match, each fixable in place; folded into one line when
 * they all agree and nothing was fixed.
 */
export function TagsCompare({
  id,
  rows,
  agree,
  open,
  onOpen,
  busy,
  help,
  onFix,
  onRevert,
  onRevertAll,
}: Readonly<{
  id: number;
  rows: CompareRow[];
  agree: boolean;
  open: boolean;
  onOpen: () => void;
  busy: boolean;
  help: string;
  onFix: (field: TagField, text: string, value: string) => void;
  onRevert: (field: TagField) => void;
  onRevertAll: () => void;
}>) {
  const edited = rows.filter((row) => row.fixed).length;
  if (agree && edited === 0 && !open) {
    return (
      <button type="button" className="btn small review-agree" onClick={onOpen}>
        ✓ {t("buffer.review.allAgree")} ▸
      </button>
    );
  }
  return (
    <>
      <div className="review-compare">
        <span className="head">{t("buffer.tag")}</span>
        <span className="head">{t("buffer.inFile")}</span>
        <span className="head">{t("buffer.review.importedWith")}</span>
        <span className="head" />
        {rows.map(({ field, label, own, value, fixed }) => (
          <FixRow
            key={`${id}-${field}-${value}`}
            label={t(label)}
            own={own}
            value={value}
            fixed={fixed}
            differs={own !== value}
            disabled={busy}
            onFix={(text) => onFix(field, text, value)}
            onRevert={() => onRevert(field)}
          />
        ))}
      </div>
      <div className="row small" style={{ gap: "1rem" }}>
        <span className="muted" style={{ flex: 1 }}>
          {help}
        </span>
        {edited > 0 && (
          <button type="button" className="link-button warn" disabled={busy} onClick={onRevertAll}>
            ↺ {t("buffer.review.revertAll")}
          </button>
        )}
      </div>
    </>
  );
}

/** The release in use, its other editions, and a link to it on MusicBrainz. */
export function ReleaseLinks({
  current,
  count,
  open,
  onOpen,
}: Readonly<{ current: Candidate; count: number; open: boolean; onOpen: (open: boolean) => void }>) {
  return (
    <>
      {count > 1 && (
        <button type="button" className="link-button" aria-expanded={open} onClick={() => onOpen(!open)}>
          {open ? t("buffer.review.hideReleases") : t("buffer.review.otherReleases", { count })}
        </button>
      )}
      <a href={`https://musicbrainz.org/release/${current.release_id}`} target="_blank" rel="noreferrer">
        {t("buffer.review.onMusicBrainz")}
      </a>
    </>
  );
}

/** What a MusicBrainz search is asked with. */
export type Query = { title: string; artist: string; album: string };

const QUERY_LABELS: Record<keyof Query, PlainKey> = {
  title: "buffer.tag.title",
  artist: "buffer.tag.artist",
  album: "buffer.review.albumOptional",
};

/** A MusicBrainz search by title and artist, and the songs it found. */
export function SearchPanel({
  query,
  onQuery,
  kinds,
  onKinds,
  searched,
  busy,
  albums,
  length,
  onSearch,
  onUse,
}: Readonly<{
  query: Query;
  onQuery: (query: Query) => void;
  kinds: AlbumKind[];
  onKinds: (kinds: AlbumKind[]) => void;
  searched: boolean;
  busy: boolean;
  albums: { rows: Candidate[]; widened: boolean };
  length: number;
  onSearch: (kinds: AlbumKind[]) => void;
  onUse: (candidate: Candidate) => void;
}>) {
  const filled = Boolean(query.title.trim() && query.artist.trim());
  return (
    <>
      <form
        className="review-search"
        onSubmit={(event) => {
          event.preventDefault();
          if (filled) {
            onSearch(kinds);
          }
        }}
      >
        {(["title", "artist", "album"] as const).map((name) => (
          <label key={name} className="field">
            <span>{t(QUERY_LABELS[name])}</span>
            <input className="input" value={query[name]} onChange={(event) => onQuery({ ...query, [name]: event.target.value })} />
          </label>
        ))}
        <button type="submit" className="btn" disabled={busy || !filled}>
          <Icon name="search" size={14} /> {t("buffer.review.search")}
        </button>
      </form>
      <KindFilter
        value={kinds}
        disabled={busy}
        onChange={(next) => {
          onKinds(next);
          if (searched && filled) {
            onSearch(next);
          }
        }}
      />
      {albums.widened && <span className="muted small">{t("buffer.review.kinds.widened")}</span>}
      {albums.rows.length > 0 && (
        <>
          <ul className="review-list">
            {albums.rows.map((candidate, index) => (
              <SearchResult
                key={`${candidate.recording_id}-${candidate.release_id}-${candidate.disc}-${candidate.track}`}
                number={index < 9 ? index + 1 : undefined}
                candidate={candidate}
                length={length}
                busy={busy}
                onUse={onUse}
              />
            ))}
          </ul>
          <span className="muted small">{t("buffer.review.dimmed")}</span>
          <ChooseHelp />
        </>
      )}
      {searched && albums.rows.length === 0 && <div className="review-empty">{t("buffer.review.nothing")}</div>}
    </>
  );
}

/** A song found, dimmed when its length is far from the file's. */
function SearchResult({
  number,
  candidate,
  length,
  busy,
  onUse,
}: Readonly<{
  number: number | undefined;
  candidate: Candidate;
  length: number;
  busy: boolean;
  onUse: (candidate: Candidate) => void;
}>) {
  const off = Boolean(candidate.length_ms && length && Math.abs(candidate.length_ms - length) > 10_000);
  return (
    <li style={off ? { opacity: 0.5 } : undefined}>
      <CandidateText candidate={candidate} />
      <span className={`small ${off ? "bad" : "good"}`}>
        {candidate.length_ms ? t("buffer.review.lengths", { length: clock(candidate.length_ms), file: clock(length) }) : ""} ·{" "}
        {t("buffer.percent", { score: Math.round(candidate.score * 100) })}
      </span>
      <button
        type="button"
        className="btn small"
        disabled={busy}
        aria-keyshortcuts={number === undefined ? undefined : String(number)}
        onClick={() => onUse(candidate)}
      >
        {t("buffer.use")}
        {number !== undefined && <kbd aria-hidden="true">{number}</kbd>}
      </button>
    </li>
  );
}

/** What a file's name offers: "3. Artist – Title". */
function nameText(named: Draft): string {
  return [named.track, [named.artist, named.title].filter(Boolean).join(" – ")].filter(Boolean).join(". ");
}

/** An album picked from the library's: its artist and year fill those left empty. */
function withAlbum(all: Draft, album: TagValue): Draft {
  return {
    ...all,
    ...(!all.album_artist?.trim() && album.album_artist && album.album_artist !== all.artist?.trim()
      ? { album_artist: album.album_artist }
      : {}),
    ...(!all.year?.trim() && album.year ? { year: String(album.year) } : {}),
  };
}

/** The tags given by hand, with what the file's name says offered. */
export function ManualForm({
  draft,
  onDraft,
  named,
}: Readonly<{ draft: Draft; onDraft: Dispatch<SetStateAction<Draft>>; named: Draft | null }>) {
  const offered =
    named && Object.entries(named).some(([field, value]) => draft[field as TagField]?.trim() !== value) ? named : null;
  return (
    <>
      {offered && (
        <div className="row small" style={{ gap: "0.5rem" }}>
          <span className="muted">{t("buffer.fill.fromName", { value: nameText(offered) })}</span>
          <button type="button" className="btn small" onClick={() => onDraft({ ...draft, ...offered })}>
            {t("buffer.fill.use")}
          </button>
        </div>
      )}
      <div className="fill-form">
        {FIELDS.map(({ field, label, numeric }) => (
          <ManualField key={field} field={field} label={label} numeric={Boolean(numeric)} draft={draft} onDraft={onDraft} />
        ))}
      </div>
      <div className="review-banner plain small">{t("buffer.review.notOnMbNote")}</div>
    </>
  );
}

function ManualField({
  field,
  label,
  numeric,
  draft,
  onDraft,
}: Readonly<{ field: TagField; label: PlainKey; numeric: boolean; draft: Draft; onDraft: Dispatch<SetStateAction<Draft>> }>) {
  const name = t(label);
  const suggested = suggestedField(field);
  const bad = numeric && badNumber(draft[field]);
  const common = { "aria-label": name, "aria-invalid": bad || undefined, className: bad ? "input invalid" : "input" };
  return (
    <div className={`field ${SIZES[field] ?? "wide"}`}>
      <span>{name}</span>
      {suggested ? (
        <TagValueInput
          field={suggested}
          value={draft[field] ?? ""}
          onValue={(value) => onDraft((all) => ({ ...all, [field]: value }))}
          onPick={suggested === "album" ? (album: TagValue) => onDraft((all) => withAlbum(all, album)) : undefined}
          artist={draft.album_artist?.trim() || draft.artist}
          {...common}
        />
      ) : (
        <input
          type="text"
          inputMode={numeric ? "numeric" : undefined}
          autoComplete="off"
          value={draft[field] ?? ""}
          onChange={(event) => onDraft((all) => ({ ...all, [field]: event.target.value }))}
          {...common}
        />
      )}
    </div>
  );
}

/** The category a file or track is put in. */
export function CategorySelect({
  value,
  disabled,
  categories,
  onChange,
}: Readonly<{
  value: number | string;
  disabled: boolean;
  categories: { id: number; name: string }[] | undefined;
  onChange: (value: string) => void;
}>) {
  return (
    <label className="row review-category">
      <strong>{t("buffer.review.category")}</strong>
      <select
        className="input"
        style={{ width: "auto", minWidth: "14rem" }}
        value={String(value)}
        disabled={disabled || !categories}
        onChange={(event) => onChange(event.target.value)}
      >
        <option value="">{t("buffer.review.noCategory")}</option>
        {categories?.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </select>
      <span className="muted small">{t("buffer.review.categoryHelp")}</span>
    </label>
  );
}

/** The words of a review's footer that differ between files and tracks. */
export type FooterWords = { discard: PlainKey; confirm: PlainKey; question: PlainKey; help: PlainKey };

/** A review's buttons: discard (asked again), and those of the view shown. */
export function ReviewFooter({
  words,
  confirming,
  onConfirming,
  discarding,
  onDiscard,
  view,
  onView,
  busy,
  accept,
  canAccept,
  onAccept,
  backToMatch,
  manualFirst,
  manualWaits = false,
  onManual,
  draftBad,
  onAcceptManual,
}: Readonly<{
  words: FooterWords;
  confirming: boolean;
  onConfirming: (confirming: boolean) => void;
  discarding: boolean;
  onDiscard: () => void;
  view: View;
  onView: (view: View) => void;
  busy: boolean;
  accept: string;
  canAccept: boolean;
  onAccept: () => void;
  backToMatch: boolean;
  manualFirst: boolean;
  /** The tags the manual form starts from are still on their way. */
  manualWaits?: boolean;
  onManual: () => void;
  draftBad: boolean;
  onAcceptManual: () => void;
}>) {
  if (confirming) {
    return (
      <>
        <span className="bad" style={{ marginRight: "auto", alignSelf: "center" }}>
          <strong>{t(words.question)}</strong> {t(words.help)}
        </span>
        <button type="button" className="btn" onClick={() => onConfirming(false)}>
          {t("buffer.review.keepIt")}
        </button>
        <button type="button" className="btn danger" disabled={discarding} onClick={onDiscard}>
          {t(words.confirm)}
        </button>
      </>
    );
  }
  const buttons: Record<View, ReactNode> = {
    match: (
      <>
        <button type="button" className="btn" disabled={busy} onClick={() => onView("search")}>
          {t("buffer.review.wrongSong")}
          <kbd>S</kbd>
        </button>
        <button type="button" className="btn" disabled={busy || manualWaits} onClick={onManual}>
          {t("buffer.review.notOnMb")}
          <kbd>M</kbd>
        </button>
        <button type="button" className="btn primary" disabled={busy || !canAccept} onClick={onAccept}>
          {accept}
          <kbd>A</kbd>
        </button>
      </>
    ),
    search: (
      <>
        {backToMatch && (
          <button type="button" className="btn" disabled={busy} onClick={() => onView("match")}>
            ‹ {t("buffer.review.backToMatch")}
          </button>
        )}
        <button type="button" className={manualFirst ? "btn primary" : "btn"} disabled={busy} onClick={onManual}>
          {t("buffer.review.manual")}
          <kbd>M</kbd>
        </button>
      </>
    ),
    manual: (
      <>
        <button type="button" className="btn" disabled={busy} onClick={() => onView("search")}>
          ‹ {t("buffer.review.backToSearch")}
          <kbd>S</kbd>
        </button>
        <button type="button" className="btn primary" disabled={busy || draftBad} onClick={onAcceptManual}>
          {t("buffer.review.acceptTags")}
          <kbd>A</kbd>
        </button>
      </>
    ),
  };
  return (
    <>
      <button type="button" className="btn ghost danger-text" disabled={busy} onClick={() => onConfirming(true)}>
        {t(words.discard)}
        <kbd>D</kbd>
      </button>
      <span style={{ flex: 1 }} />
      {buttons[view]}
    </>
  );
}

const FILE_WORDS: FooterWords = {
  discard: "buffer.review.discard",
  confirm: "buffer.review.discardFile",
  question: "buffer.review.discardQuestion",
  help: "buffer.review.discardHelp",
};

/** The banners of a file found twice: in the library, or in the buffer zone. */
function CopyBanners({
  file,
  twinAt,
  onTwin,
  onDiscard,
}: Readonly<{ file: StagedFile; twinAt: number | undefined; onTwin: (at: number) => void; onDiscard: () => void }>) {
  const sameRecording = file.flags.includes("same_recording_in_library");
  const inLibrary = sameRecording || file.flags.includes("duplicate_in_library");
  return (
    <>
      {inLibrary && (
        <div className="review-banner bad">
          <strong>{t("buffer.review.inLibraryTitle")}</strong>
          <span>{sameRecording ? t("buffer.review.sameRecording") : t("buffer.review.sameFile")}</span>
          {file.duplicate_of_track_id && (
            <Link to={`/library/${file.duplicate_of_track_id}`}>{t("buffer.review.openTrack")}</Link>
          )}
          <button type="button" className="btn small danger" style={{ marginLeft: "auto" }} onClick={onDiscard}>
            {t("buffer.review.discardCopy")}
          </button>
        </div>
      )}
      {twinAt !== undefined && (
        <div className="review-banner bad">
          <strong>{t("buffer.review.twiceTitle")}</strong>
          <span>{t("buffer.review.twiceText")}</span>
          {twinAt >= 0 && (
            <button type="button" className="btn small" style={{ marginLeft: "auto" }} onClick={() => onTwin(twinAt)}>
              {t("buffer.review.otherCopy")}
            </button>
          )}
        </div>
      )}
    </>
  );
}

/** The release a file is matched to, its tags, and the other releases found. */
function FileMatch({
  file,
  current,
  busy,
  kinds,
  onKinds,
  tagsOpen,
  onTagsOpen,
  onPick,
  onFix,
  onReset,
}: Readonly<{
  file: StagedFile;
  current: Candidate;
  busy: boolean;
  kinds: AlbumKind[];
  onKinds: (kinds: AlbumKind[]) => void;
  tagsOpen: boolean;
  onTagsOpen: () => void;
  onPick: (candidate: Candidate) => void;
  onFix: (field: TagField, text: string, value: string) => void;
  onReset: (fields: TagField[]) => void;
}>) {
  const [releasesOpen, setReleasesOpen] = useState(false);
  const releases = albumRows(file.candidates, KINDS).rows;
  const rows = FIELDS.map(({ key, field, label, numeric }) => ({
    field,
    label,
    own: tagText(file.own_tags?.[key], Boolean(numeric)),
    value: tagText(file.tags?.[key], Boolean(numeric)),
    fixed: field in file.tag_edits,
  }));
  return (
    <>
      <div className="row" style={{ alignItems: "flex-start", gap: "1rem", flexWrap: "nowrap" }}>
        <Cover release={current.release_id} />
        <div className="stack" style={{ gap: "0.2rem", minWidth: 0 }}>
          <strong style={{ fontSize: "1.1rem" }}>{file.tags?.title ?? "–"}</strong>
          <span>{file.tags?.artist ?? "–"}</span>
          <span className="muted">{releaseLine(current)}</span>
          <div className="row small" style={{ gap: "1rem" }}>
            <ReleaseLinks current={current} count={releases.length} open={releasesOpen} onOpen={setReleasesOpen} />
          </div>
        </div>
      </div>
      {releasesOpen && (
        <AlbumPicker
          candidates={file.candidates}
          current={current}
          kinds={kinds}
          onKinds={onKinds}
          busy={busy}
          onPick={(candidate) => {
            setReleasesOpen(false);
            onPick(candidate);
          }}
        />
      )}
      <TagsCompare
        id={file.id}
        rows={rows}
        agree={FIELDS.every(({ key }) => same(file.own_tags?.[key], file.tags?.[key]))}
        open={tagsOpen}
        onOpen={onTagsOpen}
        busy={busy}
        help={t("buffer.review.fixesHelp")}
        onFix={onFix}
        onRevert={(field) => onReset([field])}
        onRevertAll={() => onReset(rows.filter((row) => row.fixed).map((row) => row.field))}
      />
    </>
  );
}

/**
 * The review of files one after another. `queue` is the files' order;
 * `start` the one it opens on.
 */
export function ReviewDialog({
  queue,
  start,
  files,
  onClose,
}: Readonly<{ queue: number[]; start: number; files: StagedFile[]; onClose: () => void }>) {
  const client = useQueryClient();
  const [index, setIndex] = useState(start);
  const id = queue[index] ?? 0;
  const file = files.find((f) => f.id === id);
  const [view, setView] = useState<View>(() => firstView(file));
  const [confirming, setConfirming] = useState(false);
  const [tagsOpen, setTagsOpen] = useState(false);
  const [query, setQuery] = useState<Query>({ title: "", artist: "", album: "" });
  const [searched, setSearched] = useState(false);
  const [kinds, setKinds] = useState<AlbumKind[]>(["studio"]);
  const [draft, setDraft] = useState<Draft>({});
  // Accepted or discarded in this review, before the list says so.
  const [done, setDone] = useState<Set<number>>(new Set());
  // The category last picked, offered for the next files.
  const [lastCategory, setLastCategory] = useState<number | null>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const saving = useRef<Promise<unknown>>(Promise.resolve());

  // Another file: its review starts over.
  const shown = useRef<number | null>(null);
  useEffect(() => {
    if (!file || shown.current === file.id) {
      return;
    }
    shown.current = file.id;
    setView(firstView(file));
    setConfirming(false);
    setTagsOpen(false);
    setSearched(false);
    const own = file.own_tags ?? file.tags;
    setQuery({ title: own?.title ?? "", artist: own?.artist ?? "", album: own?.album ?? "" });
    setDraft(tagsDraft(file.tags ?? file.own_tags));
  }, [file]);

  const invalidate = [["buffer"]];
  const choose = useAction(
    (body: Schemas["ChoiceRequest"]) =>
      unwrap(api.POST("/api/v1/staging/files/{id}/choice", { params: { path: { id } }, body })),
    { invalidate },
  );
  const tags = useAction(
    (body: { set?: Record<string, string | null>; reset?: TagField[] }) =>
      unwrap(api.POST("/api/v1/staging/files/tags", { body: { file_ids: [id], ...body } })),
    { invalidate },
  );
  const prepare = useAction(
    (body: Omit<Schemas["Preparation"], "file_ids">) =>
      unwrap(api.POST("/api/v1/staging/files/preparation", { body: { file_ids: [id], ...body } })),
    { invalidate },
  );
  const discard = useAction(
    () => unwrap(api.POST("/api/v1/staging/discard", { body: { file_ids: [id] } })),
    { invalidate, success: t("buffer.review.discarded") },
  );
  const categories = useQuery({ queryKey: ["categories"], queryFn: () => unwrap(api.GET("/api/v1/categories")) });

  const waiting = file?.status === "identifying";
  const busy = waiting || choose.isPending || tags.isPending || discard.isPending;

  /** The next file not done yet, else the end of the review. */
  const next = (doneNow?: number) => {
    const finished = new Set(done);
    if (doneNow !== undefined) {
      finished.add(doneNow);
      setDone(finished);
    }
    for (let step = 1; step <= queue.length; step += 1) {
      const at = (index + step) % queue.length;
      const candidate = files.find((f) => f.id === queue[at]);
      if (candidate && !finished.has(candidate.id) && toReview(candidate)) {
        setIndex(at);
        return;
      }
    }
    onClose();
  };
  const move = (by: number) => setIndex((index + by + queue.length) % queue.length);

  /** The category last picked goes to a file that has none. */
  const categorize = () => {
    if (file?.categories.length === 0 && lastCategory !== null) {
      prepare.mutate({ add_categories: [{ category_id: lastCategory, weight: 1 }] });
    }
  };

  const current = file ? currentCandidate(file) : undefined;
  const edited = file ? FIELDS.filter(({ field }) => field in file.tag_edits) : [];

  const acceptMatch = async () => {
    if (!file || !current) {
      return;
    }
    await saving.current;
    categorize();
    if (file.choice?.kind === "release" && file.choice.release_id === current.release_id) {
      next(file.id);
      return;
    }
    choose.mutate(
      { kind: "release", release_id: current.release_id, recording_id: current.recording_id },
      { onSuccess: () => next(file.id) },
    );
  };
  const pickRelease = (candidate: Candidate) => {
    setView("match");
    choose.mutate({ kind: "release", release_id: candidate.release_id, recording_id: candidate.recording_id });
  };
  const runSearch = (wanted: AlbumKind[]) => {
    setSearched(true);
    choose.mutate({
      kind: "search",
      title: query.title.trim(),
      artist: query.artist.trim(),
      ...(query.album.trim() ? { album: query.album.trim() } : {}),
      kinds: wanted,
    });
  };
  const toManual = () => {
    const tags = tagsDraft(file?.tags ?? file?.own_tags);
    setDraft(view === "search" ? withSearch(tags, query, tagsDraft(file?.own_tags ?? file?.tags)) : tags);
    setView("manual");
  };
  const acceptManual = () => {
    if (!file) {
      return;
    }
    // The file goes back to its own tags, the edits made before on top: what differs from either is said.
    const set = {
      ...draftChanges(draft, tagsDraft(file.own_tags ?? file.tags)),
      ...draftChanges(draft, tagsDraft(file.tags ?? file.own_tags)),
    };
    categorize();
    // The choice first: it needs a ready file, which edits make wait for the librarian.
    choose.mutate(
      { kind: "own" },
      {
        onSuccess: () => {
          if (Object.keys(set).length > 0) {
            tags.mutate({ set }, { onSuccess: () => next(file.id) });
          } else {
            next(file.id);
          }
        },
      },
    );
  };
  const fixTag = (field: TagField, value: string, before: string) => {
    if (value.trim() === before.trim()) {
      return;
    }
    saving.current = tags.mutateAsync({ set: { [field]: value.trim() || null } }).catch(() => undefined);
  };
  const setCategory = (value: string) => {
    if (!file) {
      return;
    }
    const chosen = value ? Number(value) : null;
    setLastCategory(chosen);
    prepare.mutate({
      remove_categories: file.categories.map((c) => c.category_id).filter((c) => c !== chosen),
      ...(chosen === null ? {} : { add_categories: [{ category_id: chosen, weight: 1 }] }),
    });
  };
  const onDiscard = () =>
    discard.mutate(undefined, {
      onSuccess: () => {
        setConfirming(false);
        void client.invalidateQueries({ queryKey: ["buffer"] });
        next(id);
      },
    });

  const acceptBy: Record<View, (() => void) | undefined> = {
    match: () => void acceptMatch(),
    search: undefined,
    manual: acceptManual,
  };
  const albums = albumRows(file?.candidates ?? [], kinds);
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
          ...(view === "search" ? rowKeys(albums.rows, pickRelease) : {}),
        },
  );

  const footer = (
    <ReviewFooter
      words={FILE_WORDS}
      confirming={confirming}
      onConfirming={setConfirming}
      discarding={discard.isPending}
      onDiscard={onDiscard}
      view={view}
      onView={setView}
      busy={busy}
      accept={
        edited.length > 0 ? t("buffer.review.acceptFixes", { count: edited.length }) : t("buffer.review.acceptMatch")
      }
      canAccept={current !== undefined}
      onAccept={() => void acceptMatch()}
      backToMatch={Boolean(file?.release_id)}
      manualFirst={searched && !waiting && (file?.candidates.length ?? 0) === 0}
      onManual={toManual}
      draftBad={draftInvalid(draft)}
      onAcceptManual={acceptManual}
    />
  );

  return (
    <Modal
      title={t("buffer.review.title", { index: index + 1, total: queue.length })}
      open
      onClose={onClose}
      wide
      footer={footer}
    >
      {file ? (
        <FileReview
          file={file}
          files={files}
          queue={queue}
          view={view}
          searched={searched}
          audio={audio}
          onMove={move}
          onIndex={setIndex}
          onConfirm={() => setConfirming(true)}
          body={
            {
              match: current && (
                <FileMatch
                  key={file.id}
                  file={file}
                  current={current}
                  busy={busy}
                  kinds={kinds}
                  onKinds={setKinds}
                  tagsOpen={tagsOpen}
                  onTagsOpen={() => setTagsOpen(true)}
                  onPick={pickRelease}
                  onFix={fixTag}
                  onReset={(reset) => tags.mutate({ reset })}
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
                  length={file.duration_ms ?? 0}
                  onSearch={runSearch}
                  onUse={pickRelease}
                />
              ),
              manual: <ManualForm draft={draft} onDraft={setDraft} named={fromName(file.name)} />,
            }[view]
          }
          category={
            <CategorySelect
              value={file.categories[0]?.category_id ?? lastCategory ?? ""}
              disabled={prepare.isPending}
              categories={categories.data}
              onChange={setCategory}
            />
          }
        />
      ) : (
        <p className="muted">{t("buffer.fill.gone")}</p>
      )}
    </Modal>
  );
}

/** The body of a file's review: its name and sound, banners, then `body`. */
function FileReview({
  file,
  files,
  queue,
  view,
  searched,
  audio,
  onMove,
  onIndex,
  onConfirm,
  body,
  category,
}: Readonly<{
  file: StagedFile;
  files: StagedFile[];
  queue: number[];
  view: View;
  searched: boolean;
  audio: RefObject<HTMLAudioElement | null>;
  onMove: (by: number) => void;
  onIndex: (index: number) => void;
  onConfirm: () => void;
  body: ReactNode;
  category: ReactNode;
}>) {
  // Heron marks the later copy; both say so.
  const twinId = file.duplicate_of_file_id ?? files.find((f) => f.duplicate_of_file_id === file.id)?.id;
  const damage = file.flags.filter((flag) => flag in DAMAGE);
  const keyOff = file.identification?.status === "off" && !file.release_id && view === "search" && !searched;
  const agree = FIELDS.every(({ key }) => same(file.own_tags?.[key], file.tags?.[key]));
  const waiting = file.status === "identifying";
  return (
    // biome-ignore lint: the shortcuts are the dialog's, not one control's.
    <div className="stack review" tabIndex={-1} data-autofocus>
      <ReviewTop
        name={
          <span className="mono small ellipsis" style={{ flex: 1 }} title={file.name}>
            {file.name}
          </span>
        }
        info={`${clock(file.duration_ms)} · ${bytes(file.size)}`}
        src={`/api/v1/staging/files/${file.id}/audio`}
        audio={audio}
        onMove={onMove}
      />
      <CopyBanners
        file={file}
        twinAt={twinId === undefined ? undefined : queue.indexOf(twinId)}
        onTwin={onIndex}
        onDiscard={onConfirm}
      />
      <DamageBanner flags={damage} text={t("buffer.review.damagedText")}>
        <button type="button" className="btn small danger" style={{ marginLeft: "auto" }} onClick={onConfirm}>
          {t("buffer.review.discardFile")}
        </button>
      </DamageBanner>
      <Banner banner={fileBanner(file, view, agree, keyOff, file.candidates.length > 0)}>
        {keyOff && <Link to="/settings/library">{t("buffer.review.addKey")}</Link>}
      </Banner>
      {file.error && <span className="bad small">{file.error}</span>}
      {waiting ? <Working text={searched ? t("buffer.review.searching") : t("buffer.review.working")} /> : body}
      {category}
      <span className="muted small">{t("buffer.review.keys")}</span>
    </div>
  );
}

/** A release's front cover, or nothing when the Cover Art Archive has none. */
function Cover({ release }: Readonly<{ release: string }>) {
  const [shown, setShown] = useState(true);
  useEffect(() => setShown(true), [release]);
  return shown ? (
    <img
      className="cover-thumb"
      src={`https://coverartarchive.org/release/${release}/front-250`}
      alt={t("buffer.cover")}
      loading="lazy"
      onError={() => setShown(false)}
    />
  ) : (
    <div className="cover-thumb review-cover-none" aria-hidden="true">
      <Icon name="image" size={28} />
    </div>
  );
}

/** How to pick among the songs and editions found. */
export function ChooseHelp() {
  return (
    <details className="choose-help small">
      <summary>
        <Icon name="info" size={14} /> {t("buffer.review.choose.title")}
      </summary>
      <ul>
        <li>{t("buffer.review.choose.song")}</li>
        <li>{t("buffer.review.choose.edition")}</li>
        <li>{t("buffer.review.choose.country")}</li>
        <li>{t("buffer.review.choose.later")}</li>
      </ul>
    </details>
  );
}

const KINDS: AlbumKind[] = ["studio", "live", "compilation", "single", "other"];

/** The albums a file or track was found on, to pick another: with the
 * kinds as toggles, as in a search. */
export function AlbumPicker({
  candidates,
  current,
  kinds,
  onKinds,
  busy,
  onPick,
}: Readonly<{
  candidates: Candidate[];
  current: Candidate;
  kinds: AlbumKind[];
  onKinds: (kinds: AlbumKind[]) => void;
  busy: boolean;
  onPick: (candidate: Candidate) => void;
}>) {
  const albums = albumRows(candidates, kinds);
  const album = (candidate: Candidate) => candidate.release_group_id ?? candidate.release_id;
  return (
    <>
      <KindFilter value={kinds} disabled={busy} onChange={onKinds} />
      {albums.widened && <span className="muted small">{t("buffer.review.kinds.widened")}</span>}
      <ul className="review-list">
        {albums.rows.map((candidate) => {
          const chosen = album(candidate) === album(current);
          return (
            <li key={album(candidate)} className={chosen ? "chosen" : undefined}>
              <CandidateText candidate={candidate} />
              <span />
              <button type="button" className="btn small" disabled={chosen || busy} onClick={() => onPick(candidate)}>
                {chosen ? t("buffer.review.picked") : t("buffer.review.pick")}
              </button>
            </li>
          );
        })}
      </ul>
      <ChooseHelp />
    </>
  );
}

/** The kinds of album a search looks on, as toggles: at least one stays on. */
export function KindFilter({
  value,
  disabled,
  onChange,
}: Readonly<{ value: AlbumKind[]; disabled: boolean; onChange: (kinds: AlbumKind[]) => void }>) {
  return (
    <fieldset className="kind-filter" aria-label={t("buffer.review.kinds.label")}>
      {KINDS.map((kind) => {
        const on = value.includes(kind);
        return (
          <button
            key={kind}
            type="button"
            className="exact-chip"
            aria-pressed={on}
            disabled={disabled || (on && value.length === 1)}
            onClick={() => onChange(on ? value.filter((k) => k !== kind) : KINDS.filter((k) => k === kind || value.includes(k)))}
          >
            {t(`buffer.review.kinds.${kind}`)}
          </button>
        );
      })}
    </fieldset>
  );
}

/** One row per album, in the order given, keeping the kinds wanted (all of
 * them, `widened`, when none is). */
export function albumRows(candidates: Candidate[], kinds: AlbumKind[]): { rows: Candidate[]; widened: boolean } {
  // A search gives its rows already (one per album, or the tracks of the
  // album asked for), in its order and of the kinds it was asked for.
  if (candidates.length > 0 && candidates.every((candidate) => candidate.editions != null)) {
    return { rows: candidates, widened: false };
  }
  // AcoustID gives editions: each album keeps its earliest, counted, studio
  // albums first.
  const grouped = new Map<string, Candidate[]>();
  for (const candidate of candidates) {
    const key = candidate.release_group_id ?? candidate.release_id;
    grouped.set(key, [...(grouped.get(key) ?? []), candidate]);
  }
  const later = (a?: string | null, b?: string | null) => (a ?? "9999").localeCompare(b ?? "9999");
  let rows = [...grouped.values()].map((editions) => {
    const first = [...editions].sort((a, b) => later(a.date, b.date))[0] as Candidate;
    return editions.length === 1
      ? first
      : { ...first, editions: new Set(editions.map((e) => e.release_id)).size, album_date: first.date ?? null };
  });
  const rank = (candidate: Candidate) => (candidate.album_kind ? KINDS.indexOf(candidate.album_kind) : KINDS.length);
  rows = rows.sort((a, b) => rank(a) - rank(b) || later(a.album_date ?? a.date, b.album_date ?? b.date));
  const wanted = rows.filter((candidate) => !candidate.album_kind || kinds.includes(candidate.album_kind));
  return wanted.length > 0 || rows.length === 0 ? { rows: wanted, widened: false } : { rows, widened: true };
}

/** A search result on two lines: the song, then the album it is on (its
 * kind, first year and editions found), linked to MusicBrainz. */
export function CandidateText({ candidate }: Readonly<{ candidate: Candidate }>) {
  const song = [candidate.title, candidate.artist].filter(Boolean).join(" — ");
  const album = candidate.release_group_title ?? candidate.release_title ?? candidate.release_id;
  const year = (candidate.album_date ?? candidate.date)?.slice(0, 4);
  const line = [
    song ? album : null,
    candidate.album_kind ? t(`buffer.review.kinds.${candidate.album_kind}`) : null,
    year,
    candidate.editions && candidate.editions > 1 ? t("buffer.review.editions", { count: candidate.editions }) : null,
    candidate.track ? t("buffer.review.trackNumber", { track: candidate.track }) : null,
  ]
    .filter(Boolean)
    .join(" · ");
  // The edition used for its tags, shown on hover.
  const edition = [
    candidate.release_title,
    candidate.date,
    candidate.country,
    candidate.format,
    candidate.track_count ? t("buffer.review.tracks", { count: candidate.track_count }) : null,
  ]
    .filter(Boolean)
    .join(" · ");
  const href = candidate.release_group_id
    ? `https://musicbrainz.org/release-group/${candidate.release_group_id}`
    : `https://musicbrainz.org/release/${candidate.release_id}`;
  return (
    <span className="candidate-text">
      <span className="ellipsis">{song || album}</span>
      <a
        className="ellipsis muted small edition"
        href={href}
        target="_blank"
        rel="noreferrer"
        title={edition ? t("buffer.review.editionUsed", { edition }) : t("buffer.review.onMusicBrainz")}
      >
        {line || album} ↗
      </a>
    </span>
  );
}

/** One tag of the match: what the file says, what it is imported with (fixed in place). */
export function FixRow({
  label,
  own,
  value,
  fixed,
  differs,
  disabled,
  onFix,
  onRevert,
}: Readonly<{
  label: string;
  own: string;
  value: string;
  fixed: boolean;
  differs: boolean;
  disabled: boolean;
  onFix: (value: string) => void;
  onRevert: () => void;
}>) {
  const [text, setText] = useState(value);
  let state = "";
  if (fixed) {
    state = " fixed";
  } else if (differs) {
    state = " changed";
  }
  return (
    <>
      <span className="muted">{label}</span>
      <span className={differs ? "muted struck" : "muted"}>{own || "—"}</span>
      <input
        className={`cell${state}`}
        aria-label={t("buffer.review.importedAs", { field: label })}
        value={text}
        disabled={disabled}
        onChange={(event) => setText(event.target.value)}
        onBlur={() => onFix(text)}
        onKeyDown={(event) => {
          if (event.key === "Enter") {
            event.currentTarget.blur();
          } else if (event.key === "Escape") {
            event.stopPropagation();
            setText(value);
          }
        }}
      />
      {fixed ? (
        <button
          type="button"
          className="btn small revert"
          title={t("buffer.review.revertHelp")}
          aria-label={t("buffer.review.revert", { field: label })}
          disabled={disabled}
          onClick={onRevert}
        >
          ↺ MB
        </button>
      ) : (
        <span className="small accent">{differs ? t("buffer.review.fromMb") : ""}</span>
      )}
    </>
  );
}
