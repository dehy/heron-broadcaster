// @vitest-environment jsdom
// SPDX-License-Identifier: AGPL-3.0-or-later

import { afterEach, describe, expect, it } from "vitest";
import { filtersOf, storedColumns } from "./Library";

describe("filtersOf", () => {
  it("lists the tracks on the filter's station", () => {
    expect(filtersOf(new URLSearchParams("category=3&station=1"), "", 2)).toEqual({
      category_id: 3,
      on_station_id: 2,
      station_id: 1,
    });
    expect(filtersOf(new URLSearchParams(""), "", undefined)).toEqual({});
  });

  it("shows the tracks in no category whatever the station", () => {
    expect(filtersOf(new URLSearchParams("category=none"), "", 2)).toEqual({ no_category: true });
  });

  it("filters on the tracks' own daypart separation", () => {
    expect(filtersOf(new URLSearchParams("dayparts=own"), "", undefined)).toEqual({ own_dayparts: true });
    expect(filtersOf(new URLSearchParams("dayparts=category"), "", undefined)).toEqual({ own_dayparts: false });
  });
});

describe("storedColumns", () => {
  afterEach(() => localStorage.clear());

  it("shows the categories by default, and to who chose columns before they were one", () => {
    expect(storedColumns()).toContain("categories");
    localStorage.setItem("heron.library.columns", JSON.stringify(["year", "album"]));
    expect(storedColumns()).toEqual(["album", "categories", "year"]);
  });

  it("keeps them hidden once turned off", () => {
    localStorage.setItem("heron.library.columns", JSON.stringify(["album"]));
    localStorage.setItem("heron.library.columns.2", JSON.stringify(["album"]));
    expect(storedColumns()).toEqual(["album"]);
  });
});
