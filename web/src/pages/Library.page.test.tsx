// @vitest-environment jsdom
// SPDX-License-Identifier: AGPL-3.0-or-later

import { screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { answer, renderApp, sent } from "../test/render";
import { Library } from "./Library";

const track = (id: number, title: string) => ({
  id,
  title,
  artist: "Someone",
  album: "Album",
  path: `Someone/Album/${title}.flac`,
  duration_ms: 200_000,
  labels: [],
});

describe("Library", () => {
  it("shows the categories of each track of the page", async () => {
    answer({
      "GET /api/v1/tracks": {
        items: [track(7, "Hit"), track(8, "Filler")],
        total: 2,
      },
      "GET /api/v1/tracks/categories": [
        { track_id: 7, categories: [{ id: 4, name: "Classics", color: "#e0a030" }] },
        { track_id: 8, categories: [] },
      ],
    });
    renderApp(<Library />);
    const chip = await screen.findByText("Classics");
    expect(chip.closest("tr")?.textContent).toContain("Hit");
    expect(sent("GET /api/v1/tracks/categories")[0]?.options).toEqual({ params: { query: { ids: "7,8" } } });
  });
});
