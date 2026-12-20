// @vitest-environment jsdom
// SPDX-License-Identifier: AGPL-3.0-or-later

import { fireEvent, screen, waitFor } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import type { Schemas, TrackDetail } from "../api";
import { t } from "../i18n";
import { answer, renderApp, sent } from "../test/render";
import { ReplaceFileDialog, replacementText } from "./ReplaceFile";

function comparison(same: boolean, offset: number | null, reason?: string): Schemas["StagedReplacement"] {
  return { track_id: 7, same_audio: same, offset_ms: offset, score: same ? 0.97 : 0.2, reason: reason ?? null };
}

describe("replacementText", () => {
  it("says whether the audio is the same, and by how much it moved", () => {
    expect(replacementText(comparison(true, 0))).toBe(t("replace.sameAligned"));
    expect(replacementText(comparison(true, 250))).toBe(t("replace.sameOffset", { offset: "+0.250 s" }));
    expect(replacementText(comparison(true, -1500))).toBe(t("replace.sameOffset", { offset: "−1.500 s" }));
    expect(replacementText(comparison(false, null))).toBe(t("replace.notSame"));
    expect(replacementText(comparison(false, null, "the track's file is missing"))).toBe(
      "the track's file is missing",
    );
  });
});

const TRACK = { id: 7, artist: "Nina Simone", title: "Sinnerman", path: "Nina Simone/Sinnerman.mp3" } as TrackDetail;

/** Uploads a file in the dialog, the buffer file then compared as `replacement`. */
async function uploadCompared(replacement: Schemas["StagedReplacement"]) {
  answer({
    "POST /api/v1/staging/groups": { id: 5 },
    "POST /api/v1/staging/uploads": { id: 9, size: 3 },
    "GET /api/v1/staging/uploads/{id}": { id: 9, status: "ready", replaces_track_id: 7, replacement },
    "POST /api/v1/staging/files/replace": { id: 12, status: "pending" },
    "GET /api/v1/library/tasks/{id}": { id: 12, status: "done", report: { batch_id: 3, done: 1, skipped: [] } },
    "POST /api/v1/staging/discard": { discarded: 1 },
  });
  vi.stubGlobal("fetch", vi.fn(async () => new Response(JSON.stringify({ received: 3 }), { status: 200 })));
  const onClose = vi.fn();
  renderApp(<ReplaceFileDialog track={TRACK} open onClose={onClose} />);
  const input = document.querySelector("input[type=file]") as HTMLInputElement;
  fireEvent.change(input, { target: { files: [new File([new Uint8Array([1, 2, 3])], "Sinnerman.flac")] } });
  fireEvent.click(screen.getByRole("button", { name: t("replace.upload") }));
  await screen.findByText(replacementText(replacement));
  expect(sent("POST /api/v1/staging/uploads")[0]?.options).toMatchObject({
    body: { group_id: 5, name: "Sinnerman.flac", size: 3, replaces_track_id: 7 },
  });
  return onClose;
}

describe("ReplaceFileDialog", () => {
  afterEach(() => vi.unstubAllGlobals());

  it("uploads a file, shows the offset, then replaces the track's file", async () => {
    const onClose = await uploadCompared(comparison(true, 250));
    fireEvent.click(screen.getByRole("button", { name: t("replace.action") }));
    await waitFor(() => expect(onClose).toHaveBeenCalled());
    expect(sent("POST /api/v1/staging/files/replace")[0]?.options).toMatchObject({
      body: { file_ids: [9], confirm: false },
    });
  });

  it("asks to confirm when the audio is not the same", async () => {
    await uploadCompared(comparison(false, null));
    expect(screen.getByText(t("replace.notSameHelp"))).toBeTruthy();
    fireEvent.click(screen.getByRole("button", { name: t("replace.anyway") }));
    await waitFor(() => expect(sent("POST /api/v1/staging/files/replace")).toHaveLength(1));
    expect(sent("POST /api/v1/staging/files/replace")[0]?.options).toMatchObject({
      body: { file_ids: [9], confirm: true },
    });
  });

  it("discards the uploaded file when closed without replacing", async () => {
    const onClose = await uploadCompared(comparison(true, 0));
    fireEvent.click(screen.getByRole("button", { name: t("common.cancel") }));
    expect(onClose).toHaveBeenCalled();
    expect(sent("POST /api/v1/staging/discard")[0]?.options).toMatchObject({ body: { file_ids: [9] } });
  });
});
