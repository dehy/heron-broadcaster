// @vitest-environment jsdom
// SPDX-License-Identifier: AGPL-3.0-or-later

import { fireEvent, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import type { Schemas } from "../api";
import { t } from "../i18n";
import { Failure, answer, renderApp, sent } from "../test/render";
import { LibraryReviewDialog } from "./LibraryReview";

type Detail = Schemas["TrackDetail"];
type Candidate = Schemas["ReviewCandidate"];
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
  date: "1980",
  compilation: false,
};

function candidate(release: string, kind: Schemas["AlbumKind"]): Candidate {
  return {
    score: 0.9,
    recording_id: "rec",
    title: "Hit",
    artist: "Someone",
    release_id: release,
    release_title: release,
    release_group_id: `g-${release}`,
    release_group_title: release,
    date: "1980",
    disc: 1,
    track: 3,
    album_kind: kind,
  };
}

function track(more: Partial<Detail> = {}): Detail {
  return {
    id: 7,
    path: "Someone/Album/03 Someone - Hit.flac",
    title: "Hit",
    artist: "Someone",
    album: "Album",
    album_artist: null,
    year: 1980,
    duration_ms: 200_000,
    file: { track_number: 3, disc_number: 1 },
    categories: [],
    damage: [],
    identification: { status: "identified", release_mbid: "studio", recording_mbid: "rec" },
    identification_candidates: [candidate("studio", "studio"), candidate("live", "live")],
    ...more,
  } as unknown as Detail;
}

type Options = { params?: { path?: { id: number } }; body?: unknown };

/** Tasks run as soon as they are asked for: 50 is a preview, the others just finish. */
function show(detail: Detail, more: Record<string, unknown> = {}, onClose = vi.fn()) {
  let next = 50;
  answer({
    "GET /api/v1/tracks/{id}": detail,
    "GET /api/v1/settings/library": {},
    "GET /api/v1/categories": [{ id: 4, name: "Rock", color: "#f00", type_id: 1, station_ids: [1] }],
    "POST /api/v1/tracks/{id}/review/preview": () => ({ id: 50 }),
    "POST /api/v1/tracks/{id}/review/apply": () => ({ id: ++next }),
    "POST /api/v1/tracks/{id}/review/search": () => ({ id: ++next }),
    "POST /api/v1/tracks/{id}/review/keep": undefined,
    "POST /api/v1/tracks/tags": () => ({ id: ++next }),
    "POST /api/v1/tracks/delete": () => ({ id: ++next }),
    "POST /api/v1/tracks/categories": {},
    "GET /api/v1/library/tasks/{id}": (options: Options) =>
      options.params?.path?.id === 50
        ? { id: 50, status: "done", preview: { own: TAGS, applied: { ...TAGS, album: "Album (1980)" } } }
        : { id: options.params?.path?.id, status: "done" },
    ...more,
  });
  renderApp(<LibraryReviewDialog queue={[detail.id]} start={0} onClose={onClose} />);
  return onClose;
}

const escaped = (text: string) => text.replaceAll(/[.*+?^${}()|[\]\\]/g, String.raw`\$&`);
/** The button whose name starts with `text` (after an icon), its key after. */
const button = (text: string) =>
  screen.getByRole("button", { name: new RegExp(`^\\W*${escaped(text)}`) }) as HTMLButtonElement;
const press = (key: string) => fireEvent.keyDown(document.body, { key });
const bodies = (route: string) => sent(route).map((call) => (call.options as Options).body);
const albumCell = async () =>
  (await screen.findByRole("textbox", { name: t("buffer.review.importedAs", { field: t("buffer.tag.album") }) })) as HTMLInputElement;

describe("LibraryReviewDialog", () => {
  it("keeps the match a track has, as it is", async () => {
    const onClose = show(track());
    expect(await screen.findByText(t("buffer.review.identifiedTitle"))).toBeTruthy();
    expect((await albumCell()).value).toBe("Album (1980)");
    expect(bodies("POST /api/v1/tracks/{id}/review/preview")).toEqual([{ release_id: "studio", recording_id: "rec" }]);
    fireEvent.click(button(t("buffer.review.keepMatch")));
    expect(onClose).toHaveBeenCalled();
    expect(sent("POST /api/v1/tracks/{id}/review/apply")).toHaveLength(0);
  });

  it("applies the match with a fix of the user's, then a fix put back", async () => {
    const onClose = show(track());
    const album = await albumCell();
    fireEvent.change(album, { target: { value: "Album" } });
    fireEvent.blur(album);
    expect(button(t("buffer.review.acceptFixes", { count: 1 }))).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: t("buffer.review.revert", { field: t("buffer.tag.album") }) }));
    expect(button(t("buffer.review.keepMatch"))).toBeTruthy();
    // Typed back as MusicBrainz says: no fix.
    fireEvent.change(await albumCell(), { target: { value: "Mine" } });
    fireEvent.blur(await albumCell());
    fireEvent.change(await albumCell(), { target: { value: "Album (1980)" } });
    fireEvent.blur(await albumCell());
    expect(button(t("buffer.review.keepMatch"))).toBeTruthy();
    fireEvent.change(await albumCell(), { target: { value: "" } });
    fireEvent.blur(await albumCell());
    fireEvent.click(button(t("buffer.review.revertAll")));
    fireEvent.change(await albumCell(), { target: { value: "" } });
    fireEvent.blur(await albumCell());
    press("a");
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(bodies("POST /api/v1/tracks/{id}/review/apply")).toEqual([
      { release_id: "studio", recording_id: "rec", fixes: { album: null } },
    ]);
  });

  it("proposes another album, previewed before it is applied", async () => {
    show(track({ identification: { status: "needs_review", reason: "Close", release_mbid: "studio" } as never }));
    expect(await screen.findByText("Close")).toBeTruthy();
    expect(screen.getByText(t("buffer.review.applyHelp"))).toBeTruthy();
    await albumCell();
    fireEvent.click(button(t("buffer.review.otherReleases", { count: 2 })));
    fireEvent.click(screen.getByRole("button", { name: t("buffer.review.kinds.live") }));
    fireEvent.click(screen.getByRole("button", { name: t("buffer.review.pick") }));
    await waitFor(() =>
      expect(bodies("POST /api/v1/tracks/{id}/review/preview")).toEqual([
        { release_id: "studio", recording_id: "rec" },
        { release_id: "live", recording_id: "rec" },
      ]),
    );
    fireEvent.click(button(t("buffer.review.acceptMatch")));
    await waitFor(() => expect(bodies("POST /api/v1/tracks/{id}/review/apply")).toHaveLength(1));
    expect(await screen.findByText(t("buffer.review.applied", { track: "Hit", release: "live" }))).toBeTruthy();
  });

  it("says the cover follows when only cover.jpg is saved", async () => {
    const onClose = show(track({ identification: { status: "needs_review", reason: "Close", release_mbid: "studio" } as never }), {
      "GET /api/v1/settings/library": { save_cover: true, embed_cover: false },
    });
    await albumCell();
    fireEvent.click(button(t("buffer.review.acceptMatch")));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(
      await screen.findByText(t("buffer.review.appliedCoverLater", { track: "Hit", release: "studio" })),
    ).toBeTruthy();
  });

  it("says why an accepted release left the file as it was, and stays on the track", async () => {
    const skipped = { batch_id: 3, done: 0, skipped: [{ path: "a.flac", reason: "the file is read-only" }] };
    const onClose = show(track({ identification: { status: "needs_review", reason: "Close", release_mbid: "studio" } as never }), {
      "GET /api/v1/library/tasks/{id}": (options: Options) =>
        options.params?.path?.id === 50
          ? { id: 50, status: "done", preview: { own: TAGS, applied: TAGS } }
          : { id: options.params?.path?.id, status: "done", report: skipped },
    });
    await screen.findByText("Close");
    fireEvent.click(button(t("buffer.review.acceptMatch")));
    expect(await screen.findByText(t("buffer.review.notDone", { reason: "the file is read-only" }))).toBeTruthy();
    expect(onClose).not.toHaveBeenCalled();
  });

  it("says when the preview failed, and tries again", async () => {
    show(track(), { "POST /api/v1/tracks/{id}/review/preview": new Failure(502, "musicbrainz", "MusicBrainz is away") });
    expect(await screen.findByText("MusicBrainz is away")).toBeTruthy();
    fireEvent.click(button(t("buffer.review.retry")));
    await waitFor(() => expect(sent("POST /api/v1/tracks/{id}/review/preview")).toHaveLength(2));
  });

  it("shows a match whose tags all agree folded", async () => {
    show(track(), {
      "GET /api/v1/library/tasks/{id}": { id: 50, status: "done", preview: { own: TAGS, applied: TAGS } },
    });
    fireEvent.click(await screen.findByRole("button", { name: new RegExp(escaped(t("buffer.review.allAgree"))) }));
    expect(await albumCell()).toBeTruthy();
  });

  it("searches MusicBrainz, and offers the tags by hand when nothing is found", async () => {
    show(track({ identification: null, identification_candidates: [] } as never));
    expect(await screen.findByText(t("buffer.review.notFoundTitle"))).toBeTruthy();
    fireEvent.change(screen.getByRole("textbox", { name: t("buffer.review.albumOptional") }), { target: { value: "" } });
    fireEvent.click(screen.getByRole("button", { name: t("buffer.review.search") }));
    await waitFor(() => expect(screen.getByText(t("buffer.review.nothing"))).toBeTruthy());
    expect(bodies("POST /api/v1/tracks/{id}/review/search")).toEqual([{ title: "Hit", artist: "Someone", kinds: ["studio"] }]);
    expect(button(t("buffer.review.manual")).className).toContain("primary");
  });

  it("fills the tags by hand with the words searched", async () => {
    show(track({ identification: null, identification_candidates: [] } as never));
    const typed = { [t("buffer.tag.title")]: "Real Hit", [t("buffer.review.albumOptional")]: " " };
    for (const [name, value] of Object.entries(typed)) {
      fireEvent.change(await screen.findByRole("textbox", { name }), { target: { value } });
    }
    fireEvent.click(button(t("buffer.review.manual")));
    fireEvent.click(button(t("buffer.review.acceptTags")));
    // The album left empty for the search is not removed from the track.
    await waitFor(() =>
      expect(bodies("POST /api/v1/tracks/tags")).toEqual([{ selection: { track_ids: [7] }, set: { title: "Real Hit" } }]),
    );
  });

  it("fills the tags by hand with the song picked from the search, and its fixes", async () => {
    const found = [{ ...candidate("live", "live"), editions: 1 }];
    show(track({ identification: { status: "kept" }, identification_candidates: found } as never));
    fireEvent.click(await screen.findByRole("button", { name: t("buffer.use") }));
    // Not before its tags are there: the form would show the track's own.
    press("m");
    expect(button(t("buffer.review.notOnMb")).disabled).toBe(true);
    fireEvent.change(await albumCell(), { target: { value: "Album, live" } });
    fireEvent.blur(await albumCell());
    press("m");
    expect((screen.getByRole("combobox", { name: t("buffer.tag.album") }) as HTMLInputElement).value).toBe("Album, live");
    expect((screen.getByRole("textbox", { name: t("buffer.tag.year") }) as HTMLInputElement).value).toBe("1980");
  });

  it("uses a song found by a search", async () => {
    const found = [candidate("studio", "studio"), candidate("live", "live")].map((c) => ({ ...c, editions: 1 }));
    show(track({ identification: { status: "kept" }, identification_candidates: found } as never));
    expect(await screen.findByText(t("buffer.review.keptTitle"))).toBeTruthy();
    fireEvent.click(screen.getAllByRole("button", { name: t("buffer.use") })[1] as HTMLElement);
    await waitFor(() =>
      expect(bodies("POST /api/v1/tracks/{id}/review/preview")).toEqual([{ release_id: "live", recording_id: "rec" }]),
    );
    // Back to the search, and to the song picked.
    fireEvent.click(button(t("buffer.review.wrongSong")));
    fireEvent.click(screen.getByRole("button", { name: new RegExp(escaped(t("buffer.review.backToMatch"))) }));
    expect(button(t("buffer.review.acceptMatch"))).toBeTruthy();
  });

  it("uses a row by its number, not A among several, and says why in the reader's language", async () => {
    const found = [candidate("studio", "studio"), candidate("live", "live")].map((c) => ({ ...c, editions: 1 }));
    const reason = "matches 7 releases, none clearly better";
    show(track({ identification: { status: "needs_review", reason }, identification_candidates: found } as never));
    expect(await screen.findByText(t("buffer.reason.releases", { count: "7" }))).toBeTruthy();
    press("a");
    press("2");
    await waitFor(() =>
      expect(bodies("POST /api/v1/tracks/{id}/review/preview")).toEqual([{ release_id: "live", recording_id: "rec" }]),
    );
  });

  it("uses the only row with A", async () => {
    const reason = "matches 7 releases, none clearly better";
    const found = [{ ...candidate("studio", "studio"), editions: 1 }];
    show(track({ identification: { status: "needs_review", reason }, identification_candidates: found } as never));
    await screen.findByText(t("buffer.reason.releases", { count: "7" }));
    press("a");
    await waitFor(() =>
      expect(bodies("POST /api/v1/tracks/{id}/review/preview")).toEqual([{ release_id: "studio", recording_id: "rec" }]),
    );
  });

  it("writes tags given by hand into the file, then keeps the track", async () => {
    const onClose = show(track({ title: "Track 3", artist: null, identification: null, identification_candidates: [] } as never));
    await screen.findByText(t("buffer.review.notFoundTitle"));
    press("m");
    fireEvent.click(button(t("buffer.fill.use")));
    press("a");
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(bodies("POST /api/v1/tracks/tags")).toEqual([
      { selection: { track_ids: [7] }, set: { title: "Hit", artist: "Someone" } },
    ]);
    expect(sent("POST /api/v1/tracks/{id}/review/keep")).toHaveLength(1);
  });

  it("moves a damaged track to the trash, once asked again", async () => {
    const onClose = show(track({ damage: ["broken_seek_table", "odd"] }));
    expect(await screen.findByText(t("buffer.flag.seekTableHelp"))).toBeTruthy();
    expect(screen.getByText(t("buffer.flag.unreadableHelp"))).toBeTruthy();
    press("d");
    expect(screen.getByText(t("buffer.review.trashQuestion"))).toBeTruthy();
    fireEvent.click(screen.getAllByRole("button", { name: t("buffer.review.trash") }).at(-1) as HTMLElement);
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(bodies("POST /api/v1/tracks/delete")).toEqual([{ track_ids: [7] }]);
  });

  it("says when a task failed", async () => {
    show(track({ identification: null, identification_candidates: [] } as never), {
      "GET /api/v1/library/tasks/{id}": { id: 51, status: "failed", error: "MusicBrainz said no" },
    });
    await screen.findByText(t("buffer.review.notFoundTitle"));
    fireEvent.click(screen.getByRole("button", { name: t("buffer.review.search") }));
    expect(await screen.findByText("MusicBrainz said no")).toBeTruthy();
  });

  it("puts the track in a category, taking it out of the one it was in", async () => {
    show(track({ categories: [{ category_id: 2, weight: 1 }] } as never));
    await screen.findByRole("option", { name: "Rock" });
    fireEvent.change(screen.getByRole("combobox", { name: new RegExp(t("buffer.review.category")) }), { target: { value: "4" } });
    await waitFor(() =>
      expect(bodies("POST /api/v1/tracks/categories")).toEqual([
        { selection: { track_ids: [7] }, remove: [2] },
        { selection: { track_ids: [7] }, add: [{ category_id: 4, weight: 1 }] },
      ]),
    );
  });
});
