// @vitest-environment jsdom
// SPDX-License-Identifier: AGPL-3.0-or-later

import { fireEvent, screen, waitFor } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { answer, renderApp, sent } from "../test/render";
import { type TagValue, TagValueInput, type TagValueField, matched, suggestedField } from "./TagValueInput";

const ALBUMS: TagValue[] = [
  { value: "Abbey Road", album_artist: "The Beatles", year: 1969, tracks: 17 },
  { value: "Abba Gold", album_artist: "ABBA", tracks: 19 },
];

type Query = { params: { query: { field: string; q: string; artist?: string } } };

function Field({
  field,
  start = "",
  artist,
  onPick,
  onKeyDown,
}: Readonly<{
  field: TagValueField;
  start?: string;
  artist?: string;
  onPick?: (value: TagValue) => void;
  onKeyDown?: () => void;
}>) {
  const [value, setValue] = useState(start);
  return (
    <TagValueInput
      field={field}
      value={value}
      onValue={setValue}
      onPick={onPick}
      artist={artist}
      aria-label="Album"
      onKeyDown={onKeyDown}
    />
  );
}

const input = () => screen.getByRole("combobox", { name: "Album" }) as HTMLInputElement;

describe("matched", () => {
  it("cuts a value around what is typed, at the start of a word, accents and case aside", () => {
    expect(matched("Abbey Road", "ro")).toEqual(["Abbey ", "Ro", "ad"]);
    expect(matched("Édith Piaf", "edi")).toEqual(["", "Édi", "th Piaf"]);
    // Inside a word: no match.
    expect(matched("Abbey Road", "bey")).toEqual(["Abbey Road", "", ""]);
    expect(matched("Abbey Road", "  ")).toEqual(["Abbey Road", "", ""]);
  });

  it("proposes values for artists and albums only", () => {
    expect(suggestedField("album_artist")).toBe("album_artist");
    expect(suggestedField("title")).toBeUndefined();
  });
});

describe("TagValueInput", () => {
  it("asks the library once something is typed, the artist's albums first, and picks with the keys", async () => {
    answer({ "GET /api/v1/library/tag-values": { values: ALBUMS } });
    const onPick = vi.fn();
    renderApp(<Field field="album" start="Ab" artist=" The Beatles " onPick={onPick} />);
    // The value a field starts with is not asked for.
    expect(sent("GET /api/v1/library/tag-values")).toHaveLength(0);

    fireEvent.change(input(), { target: { value: "Abb" } });
    const first = await screen.findByRole("option", { name: /Abbey Road/ });
    const query = (sent("GET /api/v1/library/tag-values")[0]?.options as Query).params.query;
    expect(query).toEqual({ field: "album", q: "Abb", artist: "The Beatles" });
    expect(input().getAttribute("aria-expanded")).toBe("true");
    expect(first.textContent).toContain("The Beatles · 1969");
    expect(first.querySelector("mark")?.textContent).toBe("Abb");

    fireEvent.keyDown(input(), { key: "ArrowDown" });
    fireEvent.keyDown(input(), { key: "ArrowDown" });
    fireEvent.keyDown(input(), { key: "ArrowUp" });
    expect(input().getAttribute("aria-activedescendant")).toBe(first.id);
    expect(first.getAttribute("aria-selected")).toBe("true");
    fireEvent.keyDown(input(), { key: "Enter" });
    expect(input().value).toBe("Abbey Road");
    expect(onPick).toHaveBeenCalledWith(ALBUMS[0]);
    expect(input().getAttribute("aria-expanded")).toBe("false");
  });

  it("picks with the mouse, closes on Escape, opens again with the arrows", async () => {
    answer({ "GET /api/v1/library/tag-values": { values: ALBUMS } });
    const onKeyDown = vi.fn();
    renderApp(<Field field="album" onKeyDown={onKeyDown} />);
    fireEvent.change(input(), { target: { value: "Ab" } });
    await screen.findByRole("option", { name: /Abba Gold/ });

    fireEvent.keyDown(input(), { key: "Escape" });
    expect(input().getAttribute("aria-expanded")).toBe("false");
    // Closed: other keys go on to the field's own handler.
    fireEvent.keyDown(input(), { key: "Escape" });
    expect(onKeyDown).toHaveBeenCalledTimes(1);
    fireEvent.keyDown(input(), { key: "ArrowDown" });
    expect(input().getAttribute("aria-expanded")).toBe("true");

    fireEvent.mouseDown(screen.getByRole("option", { name: /Abba Gold/ }));
    expect(input().value).toBe("Abba Gold");
    fireEvent.blur(input());
    expect(input().getAttribute("aria-expanded")).toBe("false");
  });

  it("does not propose an artist typed exactly", async () => {
    answer({ "GET /api/v1/library/tag-values": { values: [{ value: "ABBA", tracks: 3 }, { value: "ABBA Tribute", tracks: 1 }] } });
    renderApp(<Field field="artist" />);
    fireEvent.change(input(), { target: { value: "ABBA" } });
    await screen.findByRole("option", { name: /ABBA Tribute/ });
    expect(screen.getAllByRole("option")).toHaveLength(1);
    await waitFor(() => expect(sent("GET /api/v1/library/tag-values").length).toBeGreaterThan(0));
    expect((sent("GET /api/v1/library/tag-values")[0]?.options as Query).params.query).toEqual({ field: "artist", q: "ABBA" });
  });
});
