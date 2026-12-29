// @vitest-environment jsdom
// SPDX-License-Identifier: AGPL-3.0-or-later

import { fireEvent, screen, waitFor } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { t } from "../i18n";
import { answer, renderApp, sent } from "../test/render";
import { FlagDialog } from "./SelectionActions";

const POST = "POST /api/v1/tracks/programming";

describe("FlagDialog", () => {
  beforeEach(() => answer({ [POST]: { tracks: 1, changed: 1 } }));

  it("flags a track with a comment, trimmed", async () => {
    const onClose = vi.fn();
    renderApp(<FlagDialog open onClose={onClose} selection={{ track_ids: [1] }} tracks={1} current={null} />);
    expect(screen.queryByRole("button", { name: t("flag.remove") })).toBeNull();
    fireEvent.change(screen.getByRole("textbox"), { target: { value: " Fade cut " } });
    fireEvent.click(screen.getByRole("button", { name: t("flag.set") }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(sent(POST)[0]?.options).toEqual({
      body: { selection: { track_ids: [1] }, flag_comment: "Fade cut" },
    });
  });

  it("starts from the track's comment, and removes the flag", async () => {
    const onClose = vi.fn();
    renderApp(<FlagDialog open onClose={onClose} selection={{ track_ids: [1] }} tracks={1} current="Fade cut" />);
    expect(screen.getByRole<HTMLTextAreaElement>("textbox").value).toBe("Fade cut");
    fireEvent.click(screen.getByRole("button", { name: t("flag.remove") }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(sent(POST)[0]?.options).toEqual({
      body: { selection: { track_ids: [1] }, flag_comment: null },
    });
  });
});
