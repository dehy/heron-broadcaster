// @vitest-environment jsdom
// SPDX-License-Identifier: AGPL-3.0-or-later

import { fireEvent, screen, waitFor } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import type { TrackDetail } from "../api";
import { t } from "../i18n";
import { answer, browserStubs, lenient, renderApp, sent, user } from "../test/render";
import { TagsForm } from "./TagsForm";

browserStubs();

const TRACK = {
  id: 7,
  title: "Time",
  artist: "Pink Floyd",
  album: "The Dark Side of the Moon",
  album_artist: null,
  genre: "Rock",
  year: 1994,
  mood: "former",
  isrc: null,
  record_label: "Harvest",
  bpm_by_hand: null,
  analysis: { bpm: 120 },
  file: { track_number: 4, disc_number: null },
  tag_overrides: [],
  musicbrainz: { album: "The Dark Side of the Moon", first_release_year: 1973, genres: ["progressive rock"], record_label: "Harvest", isrc: null },
};

function show(track: object = TRACK, task: object = {}, role: "viewer" | "operator" = "operator") {
  answer(
    lenient({
      "GET /api/v1/settings/programming": { moods: ["calm"], sound_codes: [] },
      "POST /api/v1/tracks/tags": { id: 5, status: "pending" },
      "GET /api/v1/library/tasks/{id}": { id: 5, status: "done", report: { done: 1, unchanged: 0, skipped: [] }, ...task },
    }),
  );
  renderApp(<TagsForm track={track as unknown as TrackDetail} />, user(role));
}

const bodies = (route: string) => sent(route).map((call) => (call.options as { body: unknown }).body);
const type = (label: "selection.discNumber" | "selection.trackNumber", value: string) =>
  fireEvent.change(screen.getByLabelText(t(label)), { target: { value } });
const save = () => screen.getByRole("button", { name: t("common.save") });

describe("TagsForm", () => {
  it("sends only what changed, an emptied field as removed", async () => {
    show();
    expect(save()).toHaveProperty("disabled", true);
    type("selection.discNumber", "1");
    type("selection.trackNumber", "");
    // MusicBrainz's year, taken with its button.
    fireEvent.click(screen.getByRole("button", { name: t("tagsForm.useValue", { field: t("library.column.year"), value: "1973" }) }));
    fireEvent.click(save());
    expect(await screen.findByText(t("tagsForm.written"))).toBeTruthy();
    expect(bodies("POST /api/v1/tracks/tags")).toEqual([
      { selection: { track_ids: [7] }, set: { disc: "1", track: null, year: "1973" } },
    ]);
  });

  it("says why the file was not written, and writes again", async () => {
    show({ ...TRACK, tag_overrides: ["title"] }, { report: { done: 0, unchanged: 0, skipped: [{ path: "a.mp3", reason: "read-only" }] } });
    expect(screen.getByText(t("tagsForm.pending", { fields: t("library.sort.title") }), { exact: false })).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: t("tagsForm.retry") }));
    expect(await screen.findByText(t("tagsForm.notWritten", { reason: "read-only" }), { exact: false })).toBeTruthy();
    expect(bodies("POST /api/v1/tracks/tags")).toEqual([{ selection: { track_ids: [7] }, set: { title: "Time" } }]);
  });

  it("shows a viewer the values only", async () => {
    show(TRACK, {}, "viewer");
    await waitFor(() => expect(screen.getByLabelText(t("library.column.mood"))).toHaveProperty("value", "former"));
    expect(screen.queryByRole("button")).toBeNull();
  });
});
