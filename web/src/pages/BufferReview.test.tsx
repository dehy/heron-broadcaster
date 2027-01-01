// @vitest-environment jsdom
// SPDX-License-Identifier: AGPL-3.0-or-later

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Schemas } from "../api";
import { t } from "../i18n";
import { answer, calls, renderApp, sent } from "../test/render";
import { AlbumPicker, CandidateText, KindFilter, ReviewDialog, albumRows, reasonText, rowKeys } from "./BufferReview";

type Candidate = Schemas["ReviewCandidate"];

function edition(release: string, group: string, title: string, date: string, kind?: Schemas["AlbumKind"]): Candidate {
  return {
    score: 0.97,
    recording_id: "rec",
    title: "Hit",
    artist: "Someone",
    release_id: release,
    release_title: title,
    release_group_id: group,
    release_group_title: title,
    date,
    country: "GB",
    disc: 1,
    track: 3,
    ...(kind ? { album_kind: kind } : {}),
  };
}

// What AcoustID gives: editions, best first, not grouped.
const FOUND = [
  edition("best", "g-best", "Best Of", "1990", "compilation"),
  edition("late", "g-album", "Album", "2005", "studio"),
  edition("first", "g-album", "Album", "1980-05-01", "studio"),
  edition("live", "g-live", "Live", "1985", "live"),
];

describe("albumRows", () => {
  it("keeps one edition per album, the earliest, studio albums first", () => {
    const { rows, widened } = albumRows(FOUND, ["studio", "live", "compilation", "single", "other"]);
    expect(rows.map((row) => [row.release_id, row.editions ?? 1])).toEqual([
      ["first", 2],
      ["live", 1],
      ["best", 1],
    ]);
    expect(widened).toBe(false);
  });

  it("keeps the kinds asked, or every kind when none is there", () => {
    expect(albumRows(FOUND, ["live"]).rows.map((row) => row.release_id)).toEqual(["live"]);
    const none = albumRows(FOUND, ["single"]);
    expect(none.widened).toBe(true);
    expect(none.rows).toHaveLength(3);
  });

  it("keeps a search's order: one row per album already", () => {
    const searched = [
      { ...edition("b", "g-b", "B", "1990", "studio"), editions: 1 },
      { ...edition("a", "g-a", "A", "1970", "studio"), editions: 3 },
    ];
    expect(albumRows(searched, ["studio"]).rows.map((row) => row.release_id)).toEqual(["b", "a"]);
  });

  it("keeps the tracks of an album asked for, of any kind", () => {
    const tracklist = [1, 2].map((track) => ({
      ...edition(`r`, "g-best", "Best Of", "1990", "compilation"),
      recording_id: `rec-${track}`,
      track,
      editions: 1,
    }));
    const { rows, widened } = albumRows(tracklist, ["studio"]);
    expect(rows.map((row) => row.recording_id)).toEqual(["rec-1", "rec-2"]);
    expect(widened).toBe(false);
  });
});

describe("reasonText", () => {
  it("says heron-librarian's reasons in the reader's language, keeping their numbers", () => {
    expect(reasonText("matches 3 albums, none clearly better")).toBe(t("buffer.reason.albums", { count: "3" }));
    expect(reasonText("found by its sound (AcoustID 94%): accept it")).toBe(
      t("buffer.reason.foundBySound", { score: "94" }),
    );
    expect(reasonText("identification failed: timed out")).toBe(t("buffer.reason.failed", { error: "timed out" }));
    expect(reasonText("something new")).toBe("something new");
    expect(reasonText(null)).toBeUndefined();
  });
});

describe("rowKeys", () => {
  it("uses the row of a number, and the only row with A", () => {
    const used: string[] = [];
    const rows = [edition("r1", "g1", "One", "2001"), edition("r2", "g2", "Two", "2002")];
    const keys = rowKeys(rows, (candidate) => used.push(candidate.release_id));
    keys["2"]?.();
    expect(used).toEqual(["r2"]);
    expect(keys.a).toBeUndefined();
    rowKeys(rows.slice(0, 1), (candidate) => used.push(candidate.release_id)).a?.();
    expect(used).toEqual(["r2", "r1"]);
  });
});

describe("the album rows", () => {
  it("shows the song, then the album with its kind, year and editions", () => {
    render(<CandidateText candidate={{ ...edition("first", "g-album", "Album", "1980-05-01", "studio"), editions: 4 }} />);
    expect(screen.getByText("Hit — Someone")).toBeTruthy();
    const album = screen.getByRole("link");
    expect(album.textContent).toContain(`Album · ${t("buffer.review.kinds.studio")} · 1980`);
    expect(album.textContent).toContain(t("buffer.review.editions", { count: 4 }));
    expect(album.getAttribute("href")).toBe("https://musicbrainz.org/release-group/g-album");
  });

  it("toggles the kinds, one always on", () => {
    const onChange = vi.fn();
    render(<KindFilter value={["studio"]} disabled={false} onChange={onChange} />);
    const studio = screen.getByRole("button", { name: t("buffer.review.kinds.studio") });
    expect(studio.getAttribute("aria-pressed")).toBe("true");
    expect((studio as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: t("buffer.review.kinds.live") }));
    expect(onChange).toHaveBeenCalledWith(["studio", "live"]);
  });

  it("picks another album, not the one in use", () => {
    const onPick = vi.fn();
    render(
      <AlbumPicker
        candidates={FOUND}
        current={FOUND[1] as Candidate}
        kinds={["studio", "compilation"]}
        onKinds={() => {}}
        busy={false}
        onPick={onPick}
      />,
    );
    const picked = screen.getByRole("button", { name: t("buffer.review.picked") });
    expect((picked as HTMLButtonElement).disabled).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: t("buffer.review.pick") }));
    expect(onPick).toHaveBeenCalledWith(expect.objectContaining({ release_id: "best" }));
  });
});

type StagedFile = Schemas["StagedFile"];
type Tags = Schemas["StagedTags"];

const TAGS: Tags = {
  title: "Hit",
  artist: "Someone",
  album_artist: null,
  album: "Album",
  track: 3,
  track_total: null,
  disc: 1,
  disc_total: null,
  date: "1980-05-01",
  compilation: false,
};

function staged(id: number, more: Partial<StagedFile> = {}): StagedFile {
  return {
    id,
    group_id: 1,
    name: `drop/${id} Someone - Hit.flac`,
    size: 2048,
    status: "ready",
    flags: [],
    own_tags: TAGS,
    tags: TAGS,
    duration_ms: 200_000,
    candidates: [],
    tag_edits: {},
    categories: [],
    labels: [],
    created_at_unix_ms: 0,
    identification: { status: "needs_review", reason: "Not sure" },
    ...more,
  } as StagedFile;
}

/** A file found for sure on the album "first", its own album tag differing. */
const FOUND_FILE = staged(1, {
  release_id: "first",
  identification: { status: "identified", score: 0.97, recording_id: "rec", release_id: "first" },
  candidates: FOUND,
  own_tags: { ...TAGS, album: "Album (Remastered)" },
});

const escaped = (text: string) => text.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
/** The button whose name starts with `text` (after an icon), its key after. */
const button = (text: string) =>
  screen.getByRole("button", { name: new RegExp(`^\\W*${escaped(text)}`) }) as HTMLButtonElement;
const press = (key: string) => fireEvent.keyDown(document.body, { key });

function review(files: StagedFile[], start = 0, onClose = vi.fn()) {
  answer({
    "GET /api/v1/categories": [{ id: 4, name: "Rock", color: "#f00", type_id: 1, station_ids: [1] }],
    "POST /api/v1/staging/files/{id}/choice": {},
    "POST /api/v1/staging/files/tags": {},
    "POST /api/v1/staging/files/preparation": {},
    "POST /api/v1/staging/discard": {},
  });
  renderApp(<ReviewDialog queue={files.map((f) => f.id)} start={start} files={files} onClose={onClose} />);
  return onClose;
}

const bodies = (route: string) => sent(route).map((call) => (call.options as { body: unknown }).body);

describe("ReviewDialog", () => {
  it("accepts the match after a fix of the user's, then goes on to the next file", async () => {
    review([FOUND_FILE, staged(2)]);
    expect(screen.getByText(t("buffer.review.foundTitle"))).toBeTruthy();
    expect(screen.getByText(t("buffer.review.foundDiffer", { score: 97 }))).toBeTruthy();
    const album = screen.getByRole("textbox", { name: t("buffer.review.importedAs", { field: t("buffer.tag.album") }) });
    expect((album as HTMLInputElement).value).toBe("Album");
    // Escape puts the value back; Enter saves it.
    fireEvent.change(album, { target: { value: "Other" } });
    fireEvent.keyDown(album, { key: "Escape" });
    expect((album as HTMLInputElement).value).toBe("Album");
    fireEvent.change(album, { target: { value: "Album (Remastered)" } });
    fireEvent.keyDown(album, { key: "Enter" });
    fireEvent.blur(album);
    await waitFor(() => expect(bodies("POST /api/v1/staging/files/tags")).toEqual([{ file_ids: [1], set: { album: "Album (Remastered)" } }]));

    fireEvent.click(button(t("buffer.review.acceptMatch")));
    await waitFor(() =>
      expect(bodies("POST /api/v1/staging/files/{id}/choice")).toEqual([{ kind: "release", release_id: "first", recording_id: "rec" }]),
    );
    await screen.findByText("drop/2 Someone - Hit.flac");
    expect(screen.getByText(t("buffer.review.title", { index: 2, total: 2 }))).toBeTruthy();
  });

  it("folds tags that agree, reverts fixes, and picks another album", async () => {
    const fixed = staged(1, { ...FOUND_FILE, own_tags: TAGS, tag_edits: {} });
    review([fixed]);
    fireEvent.click(button(t("buffer.review.allAgree")));
    expect(screen.getByText(t("buffer.review.fixesHelp"))).toBeTruthy();

    fireEvent.click(button(t("buffer.review.otherReleases", { count: 3 })));
    fireEvent.click(screen.getByRole("button", { name: t("buffer.review.kinds.live") }));
    fireEvent.click(screen.getAllByRole("button", { name: t("buffer.review.pick") })[0] as HTMLElement);
    await waitFor(() =>
      expect(bodies("POST /api/v1/staging/files/{id}/choice")).toEqual([{ kind: "release", release_id: "live", recording_id: "rec" }]),
    );
  });

  it("puts back a tag fixed, or all of them", async () => {
    review([staged(1, { ...FOUND_FILE, tag_edits: { album: "Mine", title: "Mine" } })]);
    expect(button(t("buffer.review.acceptFixes", { count: 2 }))).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: t("buffer.review.revert", { field: t("buffer.tag.album") }) }));
    fireEvent.click(button(t("buffer.review.revertAll")));
    await waitFor(() =>
      expect(bodies("POST /api/v1/staging/files/tags")).toEqual([
        { file_ids: [1], reset: ["album"] },
        { file_ids: [1], reset: ["title", "album"] },
      ]),
    );
  });

  it("searches MusicBrainz again, on the kinds of album asked, and uses a song found", async () => {
    const results = FOUND.map((candidate) => ({ ...candidate, editions: 1 }));
    review([staged(1, { candidates: results, duration_ms: 120_000 })]);
    expect(screen.getByText(t("buffer.review.searchTitle"))).toBeTruthy();
    fireEvent.change(screen.getByRole("textbox", { name: t("buffer.review.albumOptional") }), { target: { value: " Album " } });
    fireEvent.click(screen.getByRole("button", { name: t("buffer.review.search") }));
    const live = screen.getByRole("button", { name: t("buffer.review.kinds.live") }) as HTMLButtonElement;
    await waitFor(() => expect(live.disabled).toBe(false));
    fireEvent.click(live);
    await waitFor(() =>
      expect(bodies("POST /api/v1/staging/files/{id}/choice")).toEqual([
        { kind: "search", title: "Hit", artist: "Someone", album: "Album", kinds: ["studio"] },
        { kind: "search", title: "Hit", artist: "Someone", album: "Album", kinds: ["studio", "live"] },
      ]),
    );
    // Its length is far from the file's: dimmed.
    const rows = screen.getAllByRole("listitem");
    expect(rows[0]?.getAttribute("style")).toBeNull();
    fireEvent.click(screen.getAllByRole("button", { name: t("buffer.use") })[1] as HTMLElement);
    await waitFor(() => expect(bodies("POST /api/v1/staging/files/{id}/choice")).toHaveLength(3));
    expect(bodies("POST /api/v1/staging/files/{id}/choice")[2]).toEqual({ kind: "release", release_id: "late", recording_id: "rec" });
  });

  it("says when nothing was found, or when identification is off", () => {
    review([staged(1, { identification: { status: "off" } }), staged(2, { identification: { status: "needs_review", reason: "Nothing like it" } })]);
    expect(screen.getByText(t("buffer.review.keyOffTitle"))).toBeTruthy();
    expect(screen.getByRole("link", { name: t("buffer.review.addKey") }).getAttribute("href")).toBe("/settings/library");
    press("ArrowRight");
    expect(screen.getByText("Nothing like it")).toBeTruthy();
    press("ArrowLeft");
    expect(screen.getByText(t("buffer.review.keyOffTitle"))).toBeTruthy();
  });

  it("gives a file its tags by hand, from its name, refusing a wrong number", async () => {
    const onClose = review([staged(1, { name: "01 - Björk - Hunter.flac", tags: null, own_tags: { ...TAGS, title: "Track 1", artist: null } })]);
    press("m");
    expect(screen.getByText(t("buffer.review.manualTitle"))).toBeTruthy();
    fireEvent.click(button(t("buffer.fill.use")));
    expect((screen.getByRole("combobox", { name: t("buffer.tag.artist") }) as HTMLInputElement).value).toBe("Björk");
    const year = screen.getByRole("textbox", { name: t("buffer.tag.year") });
    fireEvent.change(year, { target: { value: "19x7" } });
    expect(year.getAttribute("aria-invalid")).toBe("true");
    expect(button(t("buffer.review.acceptTags")).disabled).toBe(true);
    fireEvent.change(year, { target: { value: "1997" } });
    press("a");
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(bodies("POST /api/v1/staging/files/tags")).toEqual([
      { file_ids: [1], set: { title: "Hunter", artist: "Björk", year: "1997", track: "1" } },
    ]);
    expect(bodies("POST /api/v1/staging/files/{id}/choice")).toEqual([{ kind: "own" }]);
  });

  it("fills the tags by hand with the words searched", () => {
    review([staged(1)]);
    press("s");
    fireEvent.change(screen.getByRole("textbox", { name: t("buffer.tag.artist") }), { target: { value: "Somebody" } });
    fireEvent.click(button(t("buffer.review.manual")));
    expect((screen.getByRole("combobox", { name: t("buffer.tag.artist") }) as HTMLInputElement).value).toBe("Somebody");
  });

  it("does not take an album's MusicBrainz address for its name", () => {
    const mbid = "1f0a1b6c-5ad5-4c1c-9d4c-0a2c5e6f7a8b";
    for (const id of [
      mbid,
      `https://musicbrainz.org/release/${mbid}`,
      `https://mirror.example/release-group/${mbid}/?tab=x#top`,
      `release/${mbid}`,
    ]) {
      review([staged(1)]);
      press("s");
      fireEvent.change(screen.getByRole("textbox", { name: t("buffer.review.albumOptional") }), { target: { value: id } });
      fireEvent.click(button(t("buffer.review.manual")));
      expect((screen.getByRole("combobox", { name: t("buffer.tag.album") }) as HTMLInputElement).value).toBe("Album");
      cleanup();
    }
  });

  it("keeps the tags shown that the release gave, when they are accepted by hand", async () => {
    const onClose = review([staged(1, { tags: { ...TAGS, title: "Real Hit" }, own_tags: TAGS })]);
    press("m");
    press("a");
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(bodies("POST /api/v1/staging/files/tags")).toEqual([{ file_ids: [1], set: { title: "Real Hit" } }]);
    // The choice is refused once the edits have the file identified again.
    expect(calls.map((call) => call.path).filter((path) => /choice|files\/tags/.test(path))).toEqual([
      "/api/v1/staging/files/{id}/choice",
      "/api/v1/staging/files/tags",
    ]);
  });

  it("discards a copy of a track of the library, once asked again", async () => {
    const onClose = review([staged(1, { flags: ["duplicate_in_library"], duplicate_of_track_id: 9 })]);
    expect(screen.getByRole("link", { name: t("buffer.review.openTrack") }).getAttribute("href")).toBe("/library/9");
    fireEvent.click(button(t("buffer.review.discardCopy")));
    fireEvent.click(button(t("buffer.review.keepIt")));
    press("d");
    expect(screen.getByText(t("buffer.review.discardQuestion"))).toBeTruthy();
    fireEvent.click(button(t("buffer.review.discardFile")));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(bodies("POST /api/v1/staging/discard")).toEqual([{ file_ids: [1] }]);
  });

  it("shows the other copy of a file dropped twice, and the damage found", () => {
    review([staged(1, { flags: ["damaged_audio", "same_recording_in_library"] }), staged(2, { duplicate_of_file_id: 1 })]);
    expect(screen.getByText(t("buffer.flag.damagedHelp"))).toBeTruthy();
    expect(screen.getByText(t("buffer.review.sameRecording"))).toBeTruthy();
    expect(screen.getByText(t("buffer.review.twiceTitle"))).toBeTruthy();
    fireEvent.click(button(t("buffer.review.otherCopy")));
    expect(screen.getByText("drop/2 Someone - Hit.flac")).toBeTruthy();
  });

  it("puts a file in a category, then the next ones accepted", async () => {
    review([staged(1), staged(2, { categories: [{ category_id: 5, weight: 1 } as never] })]);
    const select = await screen.findByRole("combobox", { name: new RegExp(t("buffer.review.category")) });
    await screen.findByRole("option", { name: "Rock" });
    fireEvent.change(select, { target: { value: "4" } });
    fireEvent.click(button(t("buffer.review.manual")));
    fireEvent.click(button(t("buffer.review.acceptTags")));
    await waitFor(() => expect(bodies("POST /api/v1/staging/files/{id}/choice")).toEqual([{ kind: "own" }]));
    expect(bodies("POST /api/v1/staging/files/preparation")).toEqual([
      { file_ids: [1], remove_categories: [], add_categories: [{ category_id: 4, weight: 1 }] },
      { file_ids: [1], add_categories: [{ category_id: 4, weight: 1 }] },
    ]);
  });

  it("waits while a file is identified, and says when it is gone", () => {
    review([staged(1, { status: "identifying" })]);
    expect(screen.getByText(t("buffer.review.working"))).toBeTruthy();
    cleanup();
    answer({ "GET /api/v1/categories": [] });
    renderApp(<ReviewDialog queue={[7]} start={0} files={[]} onClose={() => {}} />);
    expect(screen.getByText(t("buffer.fill.gone"))).toBeTruthy();
  });
});
