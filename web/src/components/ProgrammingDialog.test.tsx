// @vitest-environment jsdom
// SPDX-License-Identifier: AGPL-3.0-or-later

import { fireEvent, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { t } from "../i18n";
import { answer, renderApp, sent } from "../test/render";
import { ProgrammingDialog } from "./SelectionActions";

describe("ProgrammingDialog", () => {
  beforeEach(() =>
    answer({
      "GET /api/v1/settings/programming": { moods: [], sound_codes: [] },
      "POST /api/v1/tracks/programming": { tracks: 2, changed: 2 },
      "POST /api/v1/staging/files/preparation": { files: 1 },
    }),
  );

  it("marks a selection as new", async () => {
    const onClose = vi.fn();
    renderApp(<ProgrammingDialog open onClose={onClose} selection={{ track_ids: [1, 2] }} tracks={2} />);
    const apply = screen.getByRole("button", { name: t("selection.apply") });
    expect(apply.hasAttribute("disabled")).toBe(true);
    fireEvent.click(screen.getByRole("button", { name: t("track.new") }));
    fireEvent.click(apply);
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(sent("POST /api/v1/tracks/programming")[0]?.options).toEqual({
      body: { selection: { track_ids: [1, 2] }, new: true },
    });
  });

  it("prepares buffer files as not new", async () => {
    const onClose = vi.fn();
    renderApp(<ProgrammingDialog open onClose={onClose} files={[7]} tracks={1} />);
    fireEvent.click(screen.getByRole("button", { name: t("track.notNew") }));
    fireEvent.click(screen.getByRole("button", { name: t("selection.apply") }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(sent("POST /api/v1/staging/files/preparation")[0]?.options).toEqual({
      body: { file_ids: [7], new: false },
    });
  });
});
