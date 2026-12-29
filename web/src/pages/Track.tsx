// SPDX-License-Identifier: AGPL-3.0-or-later

// One track: waveform with its cue and fade points, preview, per-track
// overrides, play ratio, categories, programming details and labels,
// analysis, file and plays, when it played, and its tags edited.

import { CoverCard } from "../components/Cover";
import { PlaysByStation, useStations } from "../components/Stations";
import { DisableDialog, EnableDialog, RatioCounter, RatioScale, WeightOrRatio } from "../components/Ratio";
import { TrackDaypartsCard } from "../components/TrackDayparts";
import { RATIOS, disabledText, effectiveRatio, nextText, ratioLabel, ratioSummary } from "../lib/ratio";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { type ComponentProps, type Dispatch, type RefObject, type SetStateAction, useEffect, useRef, useState } from "react";
import {
  type Fade,
  type PlayoutSettings,
  type Schemas,
  type TrackDetail,
  type TrackOverrides,
  api,
  done,
  unwrap,
} from "../api";
import { FadeEditor } from "../components/FadeEditor";
import { TrackLikesCard } from "../components/Likes";
import { PlayGrids } from "../components/PlayGrids";
import { NewCategory } from "../components/NewCategory";
import { ReplaceFileDialog } from "../components/ReplaceFile";
import { TaskState, useTask } from "../components/Task";
import { TryTransition } from "../components/TryTransition";
import {
  LabelChip,
  LabelsDialog,
  FlagDialog,
  ProgrammingDialog,
  TagsDialog,
  type TagValues,
} from "../components/SelectionActions";
import { type Marker, type Region, WaveformView, useWaveform } from "../components/Waveform";
import {
  Banner,
  Card,
  ConfirmButton,
  Empty,
  ErrorView,
  Field,
  Icon,
  Loading,
  NumberInput,
  PageHead,
  Segmented,
  useToast,
} from "../components/ui";
import { type PlainKey, number, rich, t } from "../i18n";
import { ago, bytes, dateTime, db, duration, parseDuration, trackName } from "../lib/format";
import { endingLabel } from "../lib/labels";
import { useModule } from "../lib/modules";
import { withNextStart } from "../lib/nextStart";
import { Link, setSearch, useLocation } from "../lib/router";
import { useAction, useCan, useCanOn } from "../lib/session";
import { DeleteQuestion, bitrate } from "./Library";
import { LibraryReviewDialog } from "./LibraryReview";
import { type StationInfo, currentStation, here } from "../lib/station";
import { levelAt, levelText } from "../lib/level";

/** Whether overrides change anything (every field unset). */
function isDefault(overrides: TrackOverrides): boolean {
  const unset = (value: unknown) => value === null || value === undefined;
  return (
    unset(overrides.cue_in_ms) &&
    unset(overrides.cue_out_ms) &&
    unset(overrides.gap_killer_enabled) &&
    Object.values(overrides.crossfade ?? {}).every(unset)
  );
}

/** The same overrides, with unset fields as `null`, so drafts compare. */
function normalize(overrides: TrackOverrides): TrackOverrides {
  const cf = overrides.crossfade ?? {};
  return {
    cue_in_ms: overrides.cue_in_ms ?? null,
    cue_out_ms: overrides.cue_out_ms ?? null,
    gap_killer_enabled: overrides.gap_killer_enabled ?? null,
    crossfade: {
      crossfade: cf.crossfade ?? null,
      fade_in: cf.fade_in ?? null,
      fade_out: cf.fade_out ?? null,
      fixed_ms: cf.fixed_ms ?? null,
      mode: cf.mode ?? null,
    },
  };
}

/** Disabling or enabling a track, asked before it is done. */
type Switch = "disable" | "enable";

/** The track page's tabs, the sound first: the `tab` of the URL. */
const TRACK_TABS = ["sound", "programming", "details", "plays"] as const;
type TrackTab = (typeof TRACK_TABS)[number];

const TRACK_TAB_LABELS: Record<TrackTab, PlainKey> = {
  sound: "track.tabSound",
  programming: "track.tabProgramming",
  details: "track.tabDetails",
  plays: "track.tabPlays",
};

export function Track({ id }: Readonly<{ id: number }>) {
  const track = useQuery({
    queryKey: ["track", id],
    queryFn: () => unwrap(api.GET("/api/v1/tracks/{id}", { params: { path: { id } } })),
  });
  const playout = useQuery({
    queryKey: ["settings", "playout"],
    queryFn: () => unwrap(api.GET("/api/v1/stations/{station_id}/settings/playout", { params: { path: here() } })),
  });
  if (track.isPending) {
    return <Loading />;
  }
  if (track.isError) {
    return <ErrorView error={track.error} />;
  }
  return <TrackView track={track.data} settings={playout.data} />;
}

/** Where the track plays from and to, with `overrides` applied. */
export function effectiveCues(track: TrackDetail, overrides: TrackOverrides) {
  const length = track.duration_ms ?? track.analysis?.cue_out_ms ?? 0;
  let cueIn = track.analysis?.cue_in_ms ?? 0;
  let cueOut = track.analysis?.cue_out_ms ?? length;
  if (overrides.gap_killer_enabled === false) {
    cueIn = 0;
    cueOut = length;
  }
  cueIn = overrides.cue_in_ms ?? cueIn;
  cueOut = Math.min(overrides.cue_out_ms ?? cueOut, length || Number.POSITIVE_INFINITY);
  return { length, cueIn: Math.min(cueIn, cueOut), cueOut };
}

function TrackView({ track, settings }: Readonly<{ track: TrackDetail; settings: PlayoutSettings | undefined }>) {
  const canEdit = useCan("operator");
  const { search } = useLocation();
  const asked = search.get("tab") as TrackTab | null;
  const tab: TrackTab = asked && TRACK_TABS.includes(asked) ? asked : "sound";
  const waveform = useWaveform(track.id);
  const saved = normalize(track.overrides);
  const [draft, setDraft] = useState<TrackOverrides>(saved);
  // Where the vocals start, kept apart from the overrides (`track_markers`).
  const savedIntro = track.markers?.intro_ms ?? null;
  const [intro, setIntro] = useState<number | null>(savedIntro);
  // The hook (most recognizable part), likewise.
  const savedHook: Hook = { in: track.markers?.hook_in_ms ?? null, out: track.markers?.hook_out_ms ?? null };
  const [hook, setHook] = useState<Hook>(savedHook);
  // Looping the hook being edited, until stopped.
  const [looping, setLooping] = useState(false);
  const loop = useRef<Hook | null>(null);
  loop.current = looping ? hook : null;
  const [zoom, setZoom] = useState<Zoom>("whole");
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [playhead, setPlayhead] = useState<number | null>(null);
  const [editingTags, setEditingTags] = useState(false);
  const [replacing, setReplacing] = useState(false);
  const [flagging, setFlagging] = useState(false);

  useEffect(() => {
    setDraft(normalize(track.overrides));
  }, [track.overrides]);
  useEffect(() => {
    setIntro(savedIntro);
  }, [savedIntro]);
  useEffect(() => {
    setHook({ in: savedHook.in, out: savedHook.out });
  }, [savedHook.in, savedHook.out]);

  useFollowPlayhead(audio, loop, playing, setPlayhead);

  // The overrides and the intro point, each when it changed.
  const saveOverrides = useAction(
    async ({
      overrides,
      introMs,
      hookPoints,
    }: {
      overrides: TrackOverrides | null;
      introMs: number | null | undefined;
      hookPoints: Hook | undefined;
    }) => {
      const path = { params: { path: { id: track.id } } };
      if (overrides) {
        await unwrap(api.PUT("/api/v1/tracks/{id}/overrides", { ...path, body: overrides }));
      }
      if (introMs !== undefined) {
        await unwrap(api.PUT("/api/v1/tracks/{id}/intro", { ...path, body: { intro_ms: introMs } }));
      }
      if (hookPoints) {
        await unwrap(
          api.PUT("/api/v1/tracks/{id}/hook", {
            ...path,
            body: { hook_in_ms: hookPoints.in, hook_out_ms: hookPoints.out },
          }),
        );
      }
    },
    { success: t("track.saved"), invalidate: [["track", track.id], ["tracks"]] },
  );
  const clearOverrides = useAction(
    () => done(api.DELETE("/api/v1/tracks/{id}/overrides", { params: { path: { id: track.id } } })),
    { success: t("track.cleared"), invalidate: [["track", track.id]] },
  );
  const setEnabled = useEnabled(track.id);
  const [switching, setSwitching] = useState<Switch | null>(null);
  const enqueue = useAction(
    (next: boolean) =>
      unwrap(
        api.POST("/api/v1/stations/{station_id}/queue", { params: { path: here() },
          body: next ? { track_ids: [track.id], position: 0 } : { track_ids: [track.id] },
        }),
      ),
    { success: t("queuePage.queued") },
  );
  const { deleting, remove, deleted, removing, deleteBusy } = useDeleteTrack(track);

  const { length, cueIn, cueOut } = effectiveCues(track, draft);
  const { shortTrack, crossfades, mixPoint, fadeOut, fadeIn } = mixOf(track, draft, settings, cueIn, cueOut);

  const overridesDirty = JSON.stringify(draft) !== JSON.stringify(saved);
  const introDirty = intro !== savedIntro;
  const hookDirty = hook.in !== savedHook.in || hook.out !== savedHook.out;
  // Both points, in before out, or none.
  const hookValid = (hook.in === null) === (hook.out === null) && (hook.in === null || hook.in < (hook.out ?? 0));
  const hookSet = hook.in !== null && hook.out !== null && hook.in < hook.out;
  const dirty = overridesDirty || introDirty || hookDirty;
  const hasOverrides = !isDefault(track.overrides);

  const imported = track.markers;
  const { markers, regions } = annotations({
    canEdit,
    cueIn,
    cueOut,
    length,
    mixPoint,
    shortTrack,
    crossfades,
    fadeOut,
    fadeIn,
    intro,
    imported,
    hook,
    hookSet,
    setDraft,
    setIntro,
    setHook,
  });

  let view: [number, number] | undefined;
  if (zoom === "intro") view = [Math.max(0, cueIn - 5_000), Math.min(length, cueIn + 20_000)];
  else if (zoom === "outro") view = [Math.max(0, (mixPoint ?? cueOut) - 15_000), Math.min(length, cueOut + 5_000)];

  const playFrom = (ms: number) => {
    const element = audio.current;
    if (!element) {
      return;
    }
    element.currentTime = ms / 1000;
    setPlayhead(ms);
    void element.play();
  };

  return (
    <>
      <PageHead
        title={track.title ?? trackName(track)}
        description={
          <>
            {track.new && <span className="badge accent">{t("track.new")}</span>}{" "}
            {[track.artist, track.album].filter(Boolean).join(" · ") || t("track.noTags")} ·{" "}
            <code>{track.path}</code>
          </>
        }
        actions={
          canEdit &&
          !deleted && (
            <TrackActions
              track={track}
              deleting={deleteBusy}
              onQueue={(next) => enqueue.mutate(next)}
              onEditTags={() => setEditingTags(true)}
              onFlag={() => setFlagging(true)}
              onReplace={() => setReplacing(true)}
              onSwitch={() => setSwitching(track.enabled ? "disable" : "enable")}
              onDelete={() => remove.mutate(undefined)}
            />
          )
        }
      />
      <TrackBanners track={track} deleted={deleted} removing={removing} task={deleting.data} />
      <div className="tabs" role="tablist">
        {TRACK_TABS.map((name) => (
          <button
            key={name}
            type="button"
            role="tab"
            aria-selected={tab === name}
            onClick={() => setSearch({ tab: name === "sound" ? null : name })}
          >
            {t(TRACK_TAB_LABELS[name])}
          </button>
        ))}
      </div>
      <div className="stack track-tab" hidden={tab !== "sound"}>

        <Card
          title={t("track.waveform")}
          actions={
            <WaveformControls
              track={track}
              zoom={zoom}
              setZoom={setZoom}
              playing={playing}
              pause={() => audio.current?.pause()}
              playFrom={playFrom}
              playhead={playhead}
              cueIn={cueIn}
              cueOut={cueOut}
              mixPoint={mixPoint}
              hook={hook}
              hookSet={hookSet}
              looping={looping}
              setLooping={setLooping}
            />
          }
        >
          <div className="stack">
            {waveform.isError ? (
              <ErrorView error={waveform.error} />
            ) : (
              <WaveformView
                data={waveform.data ?? null}
                durationMs={length}
                markers={markers}
                regions={regions}
                playheadMs={playhead}
                onSeek={playFrom}
                {...(view && { view })}
              />
            )}
            {!track.missing && (
              <div className="row" style={{ justifyContent: "flex-end", marginTop: "-0.4rem" }}>
                <span
                  className="num small playhead-time"
                  title={t("track.playheadHelp", { fromCueIn: duration((playhead ?? cueIn) - cueIn, true) })}
                >
                  <span className="visually-hidden">{t("track.playhead")} </span>
                  {duration(playhead ?? 0, true)} / {duration(length)}
                  {waveform.data && (
                    <>
                      {" · "}
                      <span title={t("track.levelHelp")}>
                        {levelText(levelAt(waveform.data.peaks, waveform.data.intervalMs, playhead ?? 0))}
                      </span>
                    </>
                  )}
                </span>
              </div>
            )}
            <div className="legend muted">
              <span>
                <span className="swatch" style={{ background: "var(--good)" }} /> {t("track.cueIn")}{" "}
                <strong className="num">{duration(cueIn, true)}</strong>
              </span>
              <span>
                <span className="swatch" style={{ background: "var(--bad)" }} /> {t("track.cueOut")}{" "}
                <strong className="num">{duration(cueOut, true)}</strong>
              </span>
              <span>
                <span className="swatch" style={{ background: "var(--accent)" }} /> {t("track.nextTrackStarts")}{" "}
                <strong className="num">
                  {mixPoint !== null ? duration(mixPoint, true) : t("track.backToBackAt", { at: duration(cueOut, true) })}
                </strong>
              </span>
              <span>{t("track.plays", { duration: duration(cueOut - cueIn) })}</span>
              {intro !== null && (
                <span>
                  <span className="swatch" style={{ background: "var(--fx)" }} /> {t("track.introEnds")}{" "}
                  <strong className="num">{duration(intro, true)}</strong>
                  {imported?.intro2_ms != null && (
                    <>
                      {" · "}
                      {t("track.intro2Ends")} <strong className="num">{duration(imported.intro2_ms, true)}</strong>
                    </>
                  )}
                </span>
              )}
              {hookSet && (
                <span>
                  <span className="swatch" style={{ background: "var(--deck-b)" }} /> {t("track.hook")}{" "}
                  <strong className="num">
                    {duration(hook.in, true)} – {duration(hook.out, true)}
                  </strong>
                </span>
              )}
              {(imported?.next_soft_ms != null || imported?.next_hard_ms != null) && (
                <span title={t("track.importedNextHelp")}>
                  {t("track.importedNext", {
                    soft: imported.next_soft_ms != null ? duration(imported.next_soft_ms, true) : "–",
                    hard: imported.next_hard_ms != null ? duration(imported.next_hard_ms, true) : "–",
                  })}
                </span>
              )}
              {canEdit && <span>{t("track.dragHelp")}</span>}
            </div>
            <audio
              ref={audio}
              preload="none"
              src={`/api/v1/tracks/${track.id}/audio`}
              onPlay={() => setPlaying(true)}
              onPause={() => {
                setPlaying(false);
                setLooping(false);
                // Where it stopped, to the frame.
                if (audio.current) {
                  setPlayhead(audio.current.currentTime * 1000);
                }
              }}
              onEnded={() => setPlaying(false)}
            />
          </div>
        </Card>

        {track.analysis && <TryTransition trackId={track.id} trackName={trackName(track)} overrides={draft} />}

        <OverridesCard
          track={track}
          settings={settings}
          draft={draft}
          setDraft={setDraft}
          canEdit={canEdit}
          dirty={dirty}
          hasOverrides={hasOverrides}
          shortTrack={shortTrack}
          cueOut={cueOut}
          mixPoint={mixPoint}
          intro={intro}
          setIntro={setIntro}
          hook={hook}
          setHook={setHook}
          hookValid={hookValid}
          playhead={playhead}
          onSave={() =>
            saveOverrides.mutate({
              overrides: overridesDirty ? draft : null,
              introMs: introDirty ? intro : undefined,
              hookPoints: hookDirty ? hook : undefined,
            })
          }
          onRevert={() => {
            setDraft(saved);
            setIntro(savedIntro);
            setHook(savedHook);
          }}
          onClear={() => clearOverrides.mutate(undefined)}
          saving={saveOverrides.isPending}
        />
      </div>
      <div className="grid two track-tab" hidden={tab !== "programming"}>
        <div className="stack">
          <CategoriesCard track={track} canEdit={canEdit} />
          <RatioCard track={track} canEdit={canEdit} />
        </div>
        <div className="stack">
          <TrackDaypartsCard track={track} canEdit={canEdit} />
          <ProgrammingCard track={track} canEdit={canEdit} />
        </div>
      </div>
      <div className="grid two track-tab" hidden={tab !== "details"}>
        <CoverCard track={track} />
        <DetailsCard track={track} />
      </div>
      <div className="stack track-tab" hidden={tab !== "plays"}>
        <PlaysCard track={track} />
        <TrackLikesCard trackId={track.id} />
        <PlayGrids trackId={track.id} />
      </div>
      <FlagDialog
        open={flagging}
        onClose={() => setFlagging(false)}
        selection={{ track_ids: [track.id] }}
        tracks={1}
        current={track.flag_comment ?? null}
      />
      <ReplaceFileDialog track={track} open={replacing} onClose={() => setReplacing(false)} />
      <TagsDialog
        open={editingTags}
        onClose={() => setEditingTags(false)}
        selection={{ track_ids: [track.id] }}
        tracks={1}
        current={currentTags(track)}
        genres={track.musicbrainz?.genres ?? []}
      />
      <DisableDialog
        open={switching === "disable"}
        onClose={() => setSwitching(null)}
        onConfirm={() => setEnabled.mutate({ play_ratio: 0 })}
        name={track.title ?? trackName(track)}
        count={1}
        trackIds={[track.id]}
        previous={track.play_ratio}
      />
      <EnableDialog
        open={switching === "enable"}
        onClose={() => setSwitching(null)}
        onConfirm={(play_ratio, reset_counters) =>
          setEnabled.mutate({ enabled: true, play_ratio, reset_counters }, { onSuccess: () => setSwitching(null) })
        }
        name={track.title ?? trackName(track)}
        count={1}
        proposed={track.play_ratio}
        pending={setEnabled.isPending}
      />
    </>
  );
}

/** Why a track does not play on a station: disabled everywhere, or there. */
function offHere(on: TrackDetail["station_ratios"][number]): string {
  if (on.enabled) return t("ratio.disabledEverywhere");
  return `${t("ratio.disabledHereLong")} ${disabledText(on.disabled_by, on.disabled_at_unix_ms)}`;
}

/** Changes the track's `enabled`, play ratio or counters. */
function useEnabled(id: number) {
  return useAction(
    (body: Schemas["TrackPatch"]) => unwrap(api.PATCH("/api/v1/tracks/{id}", { params: { path: { id } }, body })),
    { invalidate: [["track", id], ["tracks"]] },
  );
}

/** The play ratio: the default, each station's (its own, or disabled
 * there) with its counter, reset to 10, and who disabled the track. */
function RatioCard({ track, canEdit }: Readonly<{ track: TrackDetail; canEdit: boolean }>) {
  const saved = track.enabled ? track.play_ratio : 0;
  const [draft, setDraft] = useState(saved);
  useEffect(() => setDraft(saved), [saved]);
  const [asking, setAsking] = useState<Switch | null>(null);
  const patch = useEnabled(track.id);
  const stations = useStations();
  const canOn = useCanOn("operator");
  const name = track.title ?? trackName(track);
  // The counters drawn with the ratio being chosen; the saved one at 0.
  const shown = draft > 0 ? draft : track.play_ratio;
  const save = () => {
    if (draft === 0) {
      setAsking("disable");
    } else if (!track.enabled) {
      setAsking("enable");
    } else {
      patch.mutate({ play_ratio: draft });
    }
  };
  return (
    <Card
      title={t("ratio.title")}
      actions={
        canEdit &&
        draft !== saved && (
          <button type="button" className="btn small primary" disabled={patch.isPending} onClick={save}>
            {t("common.save")}
          </button>
        )
      }
    >
      <div className="stack">
        <p className="small" style={{ margin: 0 }}>
          {rich("ratio.intro", { strong: <strong>{t("ratio.introStrong")}</strong> })}
        </p>
        <p className="muted small" style={{ margin: 0 }}>
          {t("ratio.introNote")}
        </p>
        <div className="field">
          <span>{t("ratio.default")}</span>
          <RatioScale value={draft} onChange={setDraft} withZero disabled={!canEdit} />
          <span className="hint">
            {ratioSummary(draft)} {t("ratio.defaultHelp")}
          </span>
          {!track.enabled && (
            <span className="hint">{disabledText(track.disabled_by, track.disabled_at_unix_ms)}</span>
          )}
        </div>
        {track.station_ratios.length > 0 && (
          <div className="field">
            <span>{t("ratio.onEachStation")}</span>
            <div className="stack" style={{ gap: "0.9rem" }}>
              {track.station_ratios.map((on) => (
                <StationRatioLine
                  key={on.station_id}
                  track={track}
                  on={on}
                  station={stations.find((s) => s.id === on.station_id)}
                  shownDefault={shown}
                  canEdit={canOn(on.station_id)}
                  patch={patch}
                />
              ))}
            </div>
            <span className="hint">{t("ratio.countersHelp")}</span>
          </div>
        )}
        <div className="legend small muted">
          <span>
            <i className="ratio-dot plays" /> {t("ratio.plays")}
          </span>
          <span>
            <i className="ratio-dot" /> {t("ratio.heldNext")}
          </span>
        </div>
        <div className="row between">
          <span className="muted small">
            {t("ratio.current", { ratio: saved === 0 ? t("ratio.offLabel") : ratioLabel(saved) })}
          </span>
          {canEdit && (
            <button
              type="button"
              className="btn small"
              disabled={patch.isPending || track.station_ratios.every((on) => on.counter === 10)}
              onClick={() => patch.mutate({ reset_counters: true })}
            >
              {t("ratio.reset")}
            </button>
          )}
        </div>
        <WeightOrRatio />
      </div>
      <DisableDialog
        open={asking === "disable"}
        onClose={() => setAsking(null)}
        onConfirm={() => patch.mutate({ play_ratio: 0 })}
        name={name}
        count={1}
        trackIds={[track.id]}
        previous={track.play_ratio}
      />
      <EnableDialog
        open={asking === "enable"}
        onClose={() => setAsking(null)}
        onConfirm={(play_ratio, reset_counters) =>
          patch.mutate({ enabled: true, play_ratio, reset_counters }, { onSuccess: () => setAsking(null) })
        }
        name={name}
        count={1}
        proposed={draft}
        pending={patch.isPending}
      />
    </Card>
  );
}

/** A station's line: its ratio for the track (the default, its own, or
 * disabled there), its counter, and reset to 10. */
function StationRatioLine({
  track,
  on,
  station,
  shownDefault,
  canEdit,
  patch,
}: Readonly<{
  track: TrackDetail;
  on: Schemas["StationRatio"];
  station: StationInfo | undefined;
  /** The default being chosen. */
  shownDefault: number;
  canEdit: boolean;
  patch: ReturnType<typeof useEnabled>;
}>) {
  const [asking, setAsking] = useState<Switch | null>(null);
  const stationName = station?.name ?? `#${on.station_id}`;
  const own = on.play_ratio ?? null;
  // What rotation uses there, the default being chosen included.
  const ratio = own ?? shownDefault;
  const queuedHere = on.station_id === currentStation();
  const change = (value: string) => {
    if (value === "default") {
      patch.mutate({ station_id: on.station_id, default_ratio: true });
    } else if (value === "0") {
      setAsking("disable");
    } else {
      patch.mutate({ station_id: on.station_id, play_ratio: Number(value) });
    }
  };
  return (
    <div className="station-counter">
      <span className="stack" style={{ gap: "0.2rem" }}>
        <span className="row">
          <span className="badge">{station?.code ?? `#${on.station_id}`}</span>
          {station && <span className="small muted">{station.name}</span>}
        </span>
        {on.enabled ? (
          <label>
            <span className="visually-hidden">{t("ratio.onStation", { station: stationName })}</span>
            <select
              className="input"
              value={own === null ? "default" : String(own)}
              disabled={!canEdit || patch.isPending}
              onChange={(event) => change(event.target.value)}
            >
              <option value="default">{t("ratio.followsDefault", { ratio: ratioLabel(shownDefault) })}</option>
              <option value="0">{t("ratio.offHere")}</option>
              {RATIOS.map((tenths) => (
                <option key={tenths} value={tenths}>
                  {ratioLabel(tenths)}
                </option>
              ))}
            </select>
          </label>
        ) : (
          <span className="stack" style={{ gap: "0.2rem" }}>
            <span className="badge warn" title={disabledText(on.disabled_by, on.disabled_at_unix_ms)}>
              {t("ratio.disabledHere")}
            </span>
            {canEdit && (
              <button type="button" className="btn small" onClick={() => setAsking("enable")}>
                {t("ratio.enableHere")}
              </button>
            )}
          </span>
        )}
      </span>
      <div className="stack" style={{ gap: "0.3rem" }}>
        {on.enabled && track.enabled ? (
          <RatioCounter ratio={ratio} counter={on.counter ?? 10} />
        ) : (
          <span className="muted small">{offHere(on)}</span>
        )}
        <span className="row between small muted">
          <span>{on.enabled && track.enabled ? nextText(ratio, on.counter ?? 10) : ""}</span>
          {canEdit && (
            <button
              type="button"
              className="btn small ghost"
              disabled={patch.isPending || (on.counter ?? 10) === 10}
              onClick={() => patch.mutate({ station_id: on.station_id, reset_counters: true })}
            >
              {t("ratio.resetHere")}
            </button>
          )}
        </span>
      </div>
      <DisableDialog
        open={asking === "disable"}
        onClose={() => setAsking(null)}
        onConfirm={() => patch.mutate({ station_id: on.station_id, play_ratio: 0 })}
        name={track.title ?? trackName(track)}
        count={1}
        trackIds={queuedHere ? [track.id] : []}
        previous={own ?? undefined}
        station={stationName}
      />
      <EnableDialog
        open={asking === "enable"}
        onClose={() => setAsking(null)}
        onConfirm={(play_ratio, reset_counters) =>
          patch.mutate(
            own === null && play_ratio === track.play_ratio
              ? { station_id: on.station_id, default_ratio: true, reset_counters }
              : { station_id: on.station_id, enabled: true, play_ratio, reset_counters },
            { onSuccess: () => setAsking(null) },
          )
        }
        name={track.title ?? trackName(track)}
        count={1}
        proposed={own}
        fallback={track.play_ratio}
        pending={patch.isPending}
        station={stationName}
      />
    </div>
  );
}

/** What an operator does with the track: queue it, edit its tags, replace its file, disable or enable it, delete it. */
function TrackActions({
  track,
  deleting,
  onQueue,
  onEditTags,
  onFlag,
  onReplace,
  onSwitch,
  onDelete,
}: Readonly<{
  track: TrackDetail;
  deleting: boolean;
  onQueue: (next: boolean) => void;
  onEditTags: () => void;
  onFlag: () => void;
  onReplace: () => void;
  onSwitch: () => void;
  onDelete: () => void;
}>) {
  return (
    <>
      {!track.missing && !track.silent && (
        <>
          <button type="button" className="btn" onClick={() => onQueue(true)}>
            <Icon name="next" /> {t("queue.playNext")}
          </button>
          <button type="button" className="btn" onClick={() => onQueue(false)}>
            <Icon name="plus" /> {t("track.queue")}
          </button>
        </>
      )}
      {!track.missing && (
        <button type="button" className="btn" onClick={onEditTags}>
          <Icon name="edit" /> {t("track.editTags")}
        </button>
      )}
      <button type="button" className="btn" onClick={onFlag}>
        {t("flag.action")}
      </button>
      <button type="button" className="btn" onClick={onReplace}>
        {t("replace.title")}
      </button>
      <button
        type="button"
        className="btn"
        onClick={onSwitch}
        title={track.enabled ? t("track.disableHelp") : undefined}
      >
        {track.enabled ? t("track.disable") : t("track.enable")}
      </button>
      <ConfirmButton
        className="btn danger"
        confirm={t("library.delete")}
        disabled={deleting}
        question={<DeleteQuestion tracks={[track]} />}
        onConfirm={onDelete}
      >
        <Icon name="trash" /> {t("library.delete")}
      </ConfirmButton>
    </>
  );
}

/** Why the track does not play as it is: deleting, in the trash, missing, silent, disabled, flagged, to review. */
function TrackBanners({
  track,
  deleted,
  removing,
  task,
}: Readonly<{
  track: TrackDetail;
  deleted: boolean;
  removing: boolean;
  task: ComponentProps<typeof TaskState>["task"];
}>) {
  const trashOn = useModule("trash");
  const reviewOn = useModule("review");
  // The review routes answer 404 while the module is off.
  const canReview = useCan("operator") && reviewOn;
  const [reviewing, setReviewing] = useState(false);
  const damage: Record<string, PlainKey> = {
    broken_seek_table: "buffer.flag.seekTable",
    damaged_audio: "buffer.flag.damaged",
    mixed_streams: "buffer.flag.mixed",
  };
  return (
    <>
      {track.damage.length > 0 && (
        <Banner kind="bad">
          {t("track.damaged", { damage: track.damage.map((flag) => t(damage[flag] ?? "buffer.flag.damaged")).join(", ") })}{" "}
          {canReview && (
            <button type="button" className="link-button" onClick={() => setReviewing(true)}>
              {t("buffer.review.action")}
            </button>
          )}
        </Banner>
      )}
      {canReview && track.damage.length === 0 && track.identification?.status !== "needs_review" && !deleted && (
        <div className="row" style={{ justifyContent: "flex-end" }}>
          <button type="button" className="btn small" onClick={() => setReviewing(true)}>
            <Icon name="check" size={14} /> {t("track.reviewMb")}
          </button>
        </div>
      )}
      {reviewing && <LibraryReviewDialog queue={[track.id]} start={0} onClose={() => setReviewing(false)} />}
      {removing && (
        <Banner kind="warn">
          {t("library.deleting")} <TaskState task={task} />
        </Banner>
      )}
      {deleted && (
        <Banner kind="warn">
          {rich("track.inTrash", {
            date: dateTime(track.deleted_at_unix_ms),
            link: trashOn ? <Link to="/trash">{t("track.restoreFromTrash")}</Link> : t("track.restoreFromTrash"),
          })}
        </Banner>
      )}
      {track.missing && !deleted && (
        <Banner kind="bad">
          {t("track.missingSince", { date: dateTime(track.file.missing_since_unix_ms) })}
        </Banner>
      )}
      {track.silent && <Banner kind="bad">{t("track.silent")}</Banner>}
      {track.flag_comment != null && (
        <Banner kind="warn">
          <strong>{t("flag.banner")}</strong>
          {track.flag_comment && <div style={{ whiteSpace: "pre-wrap" }}>{track.flag_comment}</div>}
        </Banner>
      )}
      {track.points_to_check && <Banner kind="warn">{t("replace.pointsToCheck")}</Banner>}
      {!track.enabled && (
        <Banner kind="warn">
          {t("track.disabled")} {disabledText(track.disabled_by, track.disabled_at_unix_ms)}
        </Banner>
      )}
      {reviewOn && track.identification?.status === "needs_review" && (
        <Banner kind="warn">
          {rich("track.needsReview", {
            reason: track.identification.reason,
            link: canReview ? (
              <button type="button" className="link-button" onClick={() => setReviewing(true)}>
                {t("track.reviewIt")}
              </button>
            ) : (
              <Link to="/to-do">{t("track.reviewIt")}</Link>
            ),
          })}
        </Banner>
      )}
    </>
  );
}

/** Zoom, listen and jump to a point of a track. */
function WaveformControls({
  track,
  zoom,
  setZoom,
  playing,
  pause,
  playFrom,
  playhead,
  cueIn,
  cueOut,
  mixPoint,
  hook,
  hookSet,
  looping,
  setLooping,
}: Readonly<{
  track: TrackDetail;
  zoom: Zoom;
  setZoom: Setter<Zoom>;
  playing: boolean;
  pause: () => void;
  playFrom: (ms: number) => void;
  playhead: number | null;
  cueIn: number;
  cueOut: number;
  mixPoint: number | null;
  hook: Hook;
  hookSet: boolean;
  looping: boolean;
  setLooping: Setter<boolean>;
}>) {
  return (
    <>
      <Segmented
        label={t("track.zoom")}
        value={zoom}
        onChange={setZoom}
        options={[
          { value: "whole", label: t("track.whole") },
          { value: "intro", label: t("track.intro") },
          { value: "outro", label: t("track.outro") },
        ]}
      />
      {!track.missing && (
        <>
          <button
            type="button"
            className="btn small"
            onClick={() => (playing ? pause() : playFrom(playhead ?? cueIn))}
          >
            <Icon name={playing ? "pause" : "play"} size={14} /> {playing ? t("dashboard.pause") : t("track.listen")}
          </button>
          <button type="button" className="btn small" onClick={() => playFrom(cueIn)}>
            {t("track.fromCueIn")}
          </button>
          {(hookSet || looping) && (
            <button
              type="button"
              className={looping ? "btn small primary" : "btn small"}
              aria-pressed={looping}
              onClick={() => {
                if (looping) {
                  pause();
                } else {
                  playFrom(hook.in ?? 0);
                  setLooping(true);
                }
              }}
            >
              <Icon name={looping ? "stop" : "play"} size={14} /> {looping ? t("track.stopHook") : t("track.loopHook")}
            </button>
          )}
          <button
            type="button"
            className="btn small"
            onClick={() => playFrom(Math.max(0, (mixPoint ?? cueOut) - 5_000))}
          >
            {t("track.ending")}
          </button>
        </>
      )}
    </>
  );
}

type Zoom = "whole" | "intro" | "outro";

type Setter<T> = Dispatch<SetStateAction<T>>;

/** Follows the audio while it plays, looping the hook being edited when asked to. */
function useFollowPlayhead(
  audio: RefObject<HTMLAudioElement | null>,
  loop: RefObject<Hook | null>,
  playing: boolean,
  setPlayhead: Setter<number | null>,
) {
  useEffect(() => {
    if (!playing) {
      return;
    }
    let frame = 0;
    const step = () => {
      const element = audio.current;
      if (element) {
        // Looping the hook: back to its start at its end.
        const range = loop.current;
        if (range?.in != null && range.out != null && element.currentTime * 1000 >= range.out) {
          element.currentTime = range.in / 1000;
        }
        setPlayhead(element.currentTime * 1000);
      }
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [playing, audio, loop, setPlayhead]);
}

/** Deleting the track: the task that does it, and what to tell when it ends. */
function useDeleteTrack(track: TrackDetail) {
  const client = useQueryClient();
  const toast = useToast();
  const [deleteTask, setDeleteTask] = useState<number | null>(null);
  const deleting = useTask(deleteTask);
  const remove = useAction(
    () => unwrap(api.POST("/api/v1/tracks/delete", { body: { track_ids: [track.id] } })),
    { onSuccess: (task) => setDeleteTask(task.id) },
  );
  useEffect(() => {
    const task = deleting.data;
    if (task?.status === "done") {
      const skipped = task.report?.skipped[0];
      toast(skipped ? t("track.notDeleted", { reason: skipped.reason }) : t("track.deleted"), Boolean(skipped));
      void client.invalidateQueries({ queryKey: ["track", track.id] });
      void client.invalidateQueries({ queryKey: ["tracks"] });
      void client.invalidateQueries({ queryKey: ["trash"] });
    } else if (task?.status === "failed") {
      toast(task.error ?? t("track.deleteFailed"), true);
    }
  }, [deleting.data, client, toast, track.id]);
  const deleted = track.deleted_at_unix_ms !== null && track.deleted_at_unix_ms !== undefined;
  const status = deleting.data?.status;
  // Running, or not started: the track is not gone yet and can not be deleted twice.
  const removing = deleteTask !== null && status !== "done" && status !== "failed";
  const deleteBusy = deleteTask !== null && status !== "failed";
  return { deleting, remove, deleted, removing, deleteBusy };
}

/** Where the next track starts over this one, and the fades around it, with `draft` applied. */
export function mixOf(
  track: TrackDetail,
  draft: TrackOverrides,
  settings: PlayoutSettings | undefined,
  cueIn: number,
  cueOut: number,
) {
  const crossfade = settings?.crossfade;
  const overrides = draft.crossfade;
  const mode = overrides.mode ?? crossfade?.mode ?? "auto";
  const fixedMs = overrides.fixed_ms ?? crossfade?.fixed_ms ?? 2000;
  const shortTrack = crossfade ? cueOut - cueIn <= crossfade.min_track_ms : false;
  const crossfades = overrides.crossfade !== false && !shortTrack;
  const autoPoint = track.analysis?.fade_out_start_ms ?? null;
  // A short track keeps a point it sets itself, without fades.
  const ownPoint =
    overrides.crossfade !== false && overrides.mode === "fixed" && overrides.fixed_ms != null
      ? cueOut - overrides.fixed_ms
      : null;
  const withinCues = (point: number | null) => (point !== null && point >= cueIn && point < cueOut ? point : null);
  let mixPoint: number | null;
  if (shortTrack) mixPoint = withinCues(ownPoint);
  else if (!crossfades) mixPoint = null;
  else if (mode === "fixed") mixPoint = Math.max(cueIn, cueOut - fixedMs);
  else mixPoint = withinCues(autoPoint);
  const fadeOut: Fade | undefined = overrides.fade_out ?? crossfade?.fade_out;
  const fadeIn: Fade | undefined = overrides.fade_in ?? crossfade?.fade_in;
  return { shortTrack, crossfades, mixPoint, fadeOut, fadeIn };
}

interface AnnotationInput {
  canEdit: boolean;
  cueIn: number;
  cueOut: number;
  length: number;
  mixPoint: number | null;
  shortTrack: boolean;
  crossfades: boolean;
  fadeOut: Fade | undefined;
  fadeIn: Fade | undefined;
  intro: number | null;
  imported: TrackDetail["markers"];
  hook: Hook;
  hookSet: boolean;
  setDraft: Setter<TrackOverrides>;
  setIntro: Setter<number | null>;
  setHook: Setter<Hook>;
}

/** The flags and the colored stretches drawn on the waveform. */
export function annotations(input: AnnotationInput): { markers: Marker[]; regions: Region[] } {
  return {
    markers: [...cueMarkers(input), ...pointMarkers(input)],
    regions: fadeRegions(input, input.hookSet ? input.hook : null),
  };
}

function cueMarkers({ canEdit, cueIn, cueOut, mixPoint, setDraft }: AnnotationInput): Marker[] {
  return [
    {
      id: "cue_in",
      label: t("track.cueIn"),
      ms: cueIn,
      color: "var(--good)",
      ...(canEdit && {
        onDrag: (ms: number) => setDraft((d) => ({ ...d, cue_in_ms: Math.min(ms, cueOut - 100) })),
      }),
    },
    {
      id: "cue_out",
      label: t("track.cueOut"),
      ms: cueOut,
      color: "var(--bad)",
      end: true,
      ...(canEdit && {
        onDrag: (ms: number) => setDraft((d) => ({ ...d, cue_out_ms: Math.max(ms, cueIn + 100) })),
      }),
    },
    // Always shown: on the cue-out when the next track follows back to back.
    {
      id: "mix",
      label: mixPoint !== null ? t("transition.nextStarts") : t("transition.nextStartsBackToBack"),
      ms: mixPoint ?? cueOut,
      color: "var(--accent)",
      end: true,
      row: 1,
      // Dragging it sets a fixed crossfade for this track.
      ...(canEdit && {
        onDrag: (ms: number) => setDraft((d) => withNextStart(d, ms, cueOut)),
      }),
    },
  ];
}

/** The intro, the points imported from another software (shown, not played by Heron) and the hook. */
function pointMarkers({ canEdit, length, intro, imported, hook, setIntro, setHook }: AnnotationInput): Marker[] {
  const markers: Marker[] = [];
  if (intro !== null) {
    markers.push({
      id: "intro",
      label: t("track.introEnds"),
      ms: intro,
      color: "var(--fx)",
      row: 2,
      ...(canEdit && { onDrag: (ms: number) => setIntro(Math.max(1, Math.min(ms, length))) }),
    });
  }
  if (imported?.intro2_ms != null) {
    markers.push({ id: "intro2", label: t("track.intro2Ends"), ms: imported.intro2_ms, color: "var(--fx)", row: 2 });
  }
  if (hook.in !== null) {
    markers.push({
      id: "hook_in",
      label: t("track.hookIn"),
      ms: hook.in,
      color: "var(--deck-b)",
      row: 3,
      ...(canEdit && {
        onDrag: (ms: number) => setHook((h) => ({ ...h, in: Math.max(0, Math.min(ms, (h.out ?? length) - 100)) })),
      }),
    });
  }
  if (hook.out !== null) {
    markers.push({
      id: "hook_out",
      label: t("track.hookOut"),
      ms: hook.out,
      color: "var(--deck-b)",
      end: true,
      // A row of its own: a short hook would put both flags on each other.
      row: 4,
      ...(canEdit && {
        onDrag: (ms: number) => setHook((h) => ({ ...h, out: Math.min(length, Math.max(ms, (h.in ?? 0) + 100)) })),
      }),
    });
  }
  return markers;
}

function fadeRegions(
  { cueIn, cueOut, mixPoint, shortTrack, crossfades, fadeOut, fadeIn }: AnnotationInput,
  hook: Hook | null,
): Region[] {
  const regions: Region[] = [];
  if (mixPoint !== null && fadeOut?.enabled && !shortTrack) {
    regions.push({
      startMs: mixPoint,
      endMs: Math.min(cueOut, mixPoint + fadeOut.time_ms),
      color: getVar("--bad"),
      label: t("track.fadeOut"),
    });
  }
  if (fadeIn?.enabled && crossfades) {
    regions.push({
      startMs: cueIn,
      endMs: Math.min(cueOut, cueIn + fadeIn.time_ms),
      color: getVar("--good"),
      label: t("track.fadeIn"),
    });
  }
  if (hook) {
    regions.push({ startMs: hook.in ?? 0, endMs: hook.out ?? 0, color: getVar("--deck-b"), label: t("track.hook") });
  }
  return regions;
}

/** What the scanner read from the file, to start a tag edit from. */
/** What the scanner read from the file, to start a tag edit from. */
function currentTags(track: TrackDetail): TagValues {
  return {
    title: track.title,
    artist: track.artist,
    album: track.album,
    album_artist: track.album_artist,
    year: track.file.year_tag,
    genre: track.genre,
    track: track.file.track_number,
    disc: track.file.disc_number,
  };
}

function ProgrammingCard({ track, canEdit }: Readonly<{ track: TrackDetail; canEdit: boolean }>) {
  const [dialog, setDialog] = useState<"labels" | "programming" | null>(null);
  const labelsOn = useModule("labels");
  const measured = track.analysis?.bpm;
  const mb = track.musicbrainz;
  const bpm = (value: number | null | undefined) =>
    value === null || value === undefined ? "–" : number(value);
  return (
    <Card
      title={t("track.programming")}
      actions={
        canEdit && (
          <>
            {labelsOn && (
              <button type="button" className="btn small" onClick={() => setDialog("labels")}>
                {t("library.column.labels")}
              </button>
            )}
            <button type="button" className="btn small" onClick={() => setDialog("programming")}>
              {t("track.programmingEdit")}
            </button>
          </>
        )
      }
    >
      <dl className="facts small">
        <dt>{t("ratio.short")}</dt>
        <dd>
          {effectiveRatio(track) === 0 ? t("ratio.offLabel") : ratioLabel(track.play_ratio)}{" "}
          <span className="muted">{t("ratio.outOfTen", { plays: effectiveRatio(track) })}</span>
        </dd>
        {labelsOn && (
          <>
            <dt>{t("library.column.labels")}</dt>
            <dd>
              {track.labels.length === 0 ? (
                <span className="muted">{t("track.noLabel")}</span>
              ) : (
                <span className="chips">
                  {track.labels.map((label) => (
                    <Link key={label.id} to={`/library?labels_any=${label.id}`}>
                      <LabelChip label={label} />
                    </Link>
                  ))}
                </span>
              )}
            </dd>
          </>
        )}
        <dt>{t("library.column.era")}</dt>
        <dd>
          {track.era ?? "–"}
          {track.year && (
            <span className="muted">
              {" "}
              {mb?.first_release_year
                ? // A year, not an amount: no thousands separator ("2,018").
                  t("track.firstReleased", { year: String(track.year) })
                : t("track.yearTag", { year: String(track.year) })}
            </span>
          )}
        </dd>
        <dt>{t("library.column.bpm")}</dt>
        <dd>
          {bpm(track.bpm)}
          {track.bpm_by_hand !== null && track.bpm_by_hand !== undefined ? (
            <span className="muted">
              {" "}
              {measured ? t("track.bpmByHandMeasured", { bpm: number(measured) }) : t("track.bpmByHand")}
            </span>
          ) : (
            measured && <span className="muted"> {t("track.bpmMeasured")}</span>
          )}
        </dd>
        <dt>{t("library.column.mood")}</dt>
        <dd>{track.mood ?? "–"}</dd>
        <dt>{t("library.column.soundCode")}</dt>
        <dd>{track.sound_code ?? "–"}</dd>
        <dt>{t("track.new")}</dt>
        <dd>{track.new ? t("track.new") : t("track.notNew")}</dd>
        {mb ? (
          <>
            <dt>{t("library.sort.album")}</dt>
            <dd>{mb.album ?? "–"}</dd>
            <dt>{t("selection.recordLabel")}</dt>
            <dd>
              {mb.record_label ?? "–"}
              {mb.catalog_number && <span className="muted"> · {mb.catalog_number}</span>}
            </dd>
            <dt>{t("selection.isrc")}</dt>
            <dd>
              <code>{mb.isrc ?? "–"}</code>
            </dd>
            {mb.genres.length > 0 && (
              <>
                <dt>{t("track.genres")}</dt>
                <dd title={t("track.genresHelp")}>{mb.genres.join(", ")}</dd>
              </>
            )}
            <dt>MusicBrainz</dt>
            <dd className="muted">{t("track.lookedUp", { ago: ago(mb.fetched_at_unix_ms) })}</dd>
          </>
        ) : (
          <>
            <dt>MusicBrainz</dt>
            <dd className="muted">
              {track.file.musicbrainz_release_id ? t("track.notLookedUp") : t("track.notIdentified")}
            </dd>
          </>
        )}
        {track.file.musicbrainz_release_group_id && (
          <>
            <dt>{t("track.releaseGroup")}</dt>
            <dd>
              <a
                href={`https://musicbrainz.org/release-group/${encodeURIComponent(track.file.musicbrainz_release_group_id)}`}
                target="_blank"
                rel="noreferrer"
              >
                <code>{track.file.musicbrainz_release_group_id}</code>
              </a>
            </dd>
          </>
        )}
        {track.file.artist_wikidata_id && (
          <>
            <dt>{t("track.artistWikidata")}</dt>
            <dd>
              <a
                href={`https://www.wikidata.org/wiki/${encodeURIComponent(track.file.artist_wikidata_id)}`}
                target="_blank"
                rel="noreferrer"
              >
                <code>{track.file.artist_wikidata_id}</code>
              </a>
            </dd>
          </>
        )}
      </dl>
      <LabelsDialog
        open={dialog === "labels"}
        onClose={() => setDialog(null)}
        selection={{ track_ids: [track.id] }}
        tracks={1}
      />
      <ProgrammingDialog
        open={dialog === "programming"}
        onClose={() => setDialog(null)}
        selection={{ track_ids: [track.id] }}
        tracks={1}
      />
    </Card>
  );
}

function getVar(name: string): string {
  return getComputedStyle(document.documentElement).getPropertyValue(name).trim() || "#888";
}

/** A time typed as `m:ss.t`, or empty for the default. */
function CueInput({
  value,
  placeholder,
  onChange,
  disabled,
}: Readonly<{
  value: number | null;
  /** Shown when empty; nothing when missing. */
  placeholder?: number;
  onChange: (ms: number | null) => void;
  disabled: boolean;
}>) {
  const [text, setText] = useState(value === null ? "" : duration(value, true));
  useEffect(() => {
    setText(value === null ? "" : duration(value, true));
  }, [value]);
  const valid = text.trim() === "" || parseDuration(text) !== null;
  return (
    <input
      className={valid ? "input num" : "input num invalid"}
      value={text}
      placeholder={placeholder === undefined ? undefined : duration(placeholder, true)}
      disabled={disabled}
      aria-invalid={!valid}
      onChange={(event) => setText(event.target.value)}
      onBlur={() => {
        if (text.trim() === "") {
          onChange(null);
        } else {
          const ms = parseDuration(text);
          if (ms !== null) {
            onChange(ms);
          }
        }
      }}
    />
  );
}

/** A hook's start and end, on the file's timeline; both null for none. */
type Hook = { in: number | null; out: number | null };

type Tri = "default" | "on" | "off";
const tri = (value: boolean | null): Tri => {
  if (value === null) return "default";
  return value ? "on" : "off";
};
const fromTri = (value: Tri): boolean | null => (value === "default" ? null : value === "on");

function OverridesCard({
  track,
  settings,
  draft,
  setDraft,
  canEdit,
  dirty,
  hasOverrides,
  shortTrack,
  cueOut,
  mixPoint,
  intro,
  setIntro,
  hook,
  setHook,
  hookValid,
  playhead,
  onSave,
  onRevert,
  onClear,
  saving,
}: Readonly<{
  track: TrackDetail;
  settings: PlayoutSettings | undefined;
  draft: TrackOverrides;
  setDraft: (update: (draft: TrackOverrides) => TrackOverrides) => void;
  /** Where the vocals start, on the file's timeline. */
  intro: number | null;
  setIntro: (ms: number | null) => void;
  hook: Hook;
  setHook: (update: (hook: Hook) => Hook) => void;
  /** Both points in order, or none: it can be saved. */
  hookValid: boolean;
  /** Where the preview is, to set the intro there. */
  playhead: number | null;
  canEdit: boolean;
  dirty: boolean;
  hasOverrides: boolean;
  shortTrack: boolean;
  /** The cue-out, with the draft applied. */
  cueOut: number;
  /** Where the next track starts, with the draft applied; null: back to back. */
  mixPoint: number | null;
  onSave: () => void;
  onRevert: () => void;
  onClear: () => void;
  saving: boolean;
}>) {
  const disabled = !canEdit;
  const analysis = track.analysis;
  const station = settings?.crossfade;
  const cf = draft.crossfade;
  const setCrossfade = (changes: Partial<TrackOverrides["crossfade"]>) =>
    setDraft((d) => ({ ...d, crossfade: { ...d.crossfade, ...changes } }));
  return (
    <Card
      title={t("track.playout")}
      actions={
        canEdit && (
          <>
            {hasOverrides && !dirty && (
              <button type="button" className="btn small" onClick={onClear}>
                <Icon name="undo" size={14} /> {t("track.useDefaults")}
              </button>
            )}
            {dirty && (
              <button type="button" className="btn small" onClick={onRevert}>
                {t("track.revert")}
              </button>
            )}
            <button type="button" className="btn small primary" disabled={!dirty || saving || !hookValid} onClick={onSave}>
              {t("common.save")}
            </button>
          </>
        )
      }
    >
      <div className="stack">
        <p className="muted small" style={{ margin: 0 }}>
          {rich("track.emptyFields", { link: <Link to="/playout">{t("track.crossfadeSettings")}</Link> })}
        </p>
        <div className="form-grid">
          <Field label={t("track.cueIn")} hint={t("track.analysisValue", { value: duration(analysis?.cue_in_ms ?? 0, true) })}>
            <CueInput
              value={draft.cue_in_ms}
              placeholder={analysis?.cue_in_ms ?? 0}
              disabled={disabled}
              onChange={(ms) => setDraft((d) => ({ ...d, cue_in_ms: ms }))}
            />
          </Field>
          <Field
            label={t("track.cueOut")}
            hint={t("track.analysisValue", { value: duration(analysis?.cue_out_ms ?? track.duration_ms ?? 0, true) })}
          >
            <CueInput
              value={draft.cue_out_ms}
              placeholder={analysis?.cue_out_ms ?? track.duration_ms ?? 0}
              disabled={disabled}
              onChange={(ms) => setDraft((d) => ({ ...d, cue_out_ms: ms }))}
            />
          </Field>
          <Field
            label={t("transition.nextStarts")}
            hint={
              shortTrack && mixPoint === null
                ? t("track.nextStartsShort")
                : t("track.nextStartsNow", {
                    value: mixPoint === null ? t("track.backToBackAt", { at: duration(cueOut, true) }) : duration(mixPoint, true),
                  })
            }
          >
            <CueInput
              value={
                draft.crossfade?.mode === "fixed" && draft.crossfade.fixed_ms != null && draft.crossfade.crossfade !== false
                  ? Math.max(0, cueOut - draft.crossfade.fixed_ms)
                  : null
              }
              placeholder={mixPoint ?? cueOut}
              disabled={disabled}
              onChange={(ms) =>
                setDraft((d) =>
                  ms === null
                    ? { ...d, crossfade: { ...d.crossfade, mode: null, fixed_ms: null } }
                    : withNextStart(d, ms, cueOut),
                )
              }
            />
          </Field>
          <Field label={t("track.gapKiller")} hint={t("track.gapKillerHelp")}>
            <select
              className="input"
              value={tri(draft.gap_killer_enabled)}
              disabled={disabled}
              onChange={(event) =>
                setDraft((d) => ({ ...d, gap_killer_enabled: fromTri(event.target.value as Tri) }))
              }
            >
              <option value="default">{t("track.stationDefaultOn")}</option>
              <option value="on">{t("track.on")}</option>
              <option value="off">{t("track.off")}</option>
            </select>
          </Field>
          <Field label={t("track.introField")} hint={t("track.introHelp")}>
            <div className="row" style={{ flexWrap: "nowrap" }}>
              <CueInput value={intro} disabled={disabled} onChange={(ms) => setIntro(ms === 0 ? null : ms)} />
              {canEdit && (
                <button
                  type="button"
                  className="btn small"
                  disabled={playhead === null}
                  title={t("track.introAtPlayheadHelp")}
                  onClick={() => playhead !== null && setIntro(Math.max(1, Math.round(playhead / 100) * 100))}
                >
                  {t("track.introAtPlayhead")}
                </button>
              )}
            </div>
          </Field>
        </div>

        <fieldset>
          <legend>{t("track.hook")}</legend>
          <div className="stack">
            <p className="muted small" style={{ margin: 0 }}>
              {t("track.hookHelp")}
            </p>
            <div className="form-grid">
              {(["in", "out"] as const).map((end) => (
                <Field key={end} label={end === "in" ? t("track.hookIn") : t("track.hookOut")}>
                  <div className="row" style={{ flexWrap: "nowrap" }}>
                    <CueInput
                      value={hook[end]}
                      disabled={disabled}
                      onChange={(ms) => setHook((h) => ({ ...h, [end]: ms }))}
                    />
                    {canEdit && (
                      <button
                        type="button"
                        className="btn small"
                        disabled={playhead === null}
                        title={t("track.atPlayheadHelp")}
                        onClick={() =>
                          playhead !== null && setHook((h) => ({ ...h, [end]: Math.round(playhead / 100) * 100 }))
                        }
                      >
                        {t("track.introAtPlayhead")}
                      </button>
                    )}
                  </div>
                </Field>
              ))}
            </div>
            {!hookValid && (
              <p className="small" style={{ margin: 0, color: "var(--bad)" }}>
                {t("track.hookInvalid")}
              </p>
            )}
          </div>
        </fieldset>

        <fieldset>
          <legend>{t("track.intoNext")}</legend>
          <div className="stack">
            {shortTrack && (
              <p className="muted small" style={{ margin: 0 }}>
                {t("track.shortTrack", { duration: duration(station?.min_track_ms ?? 0) })}
              </p>
            )}
            <div className="form-grid">
              <Field label={t("track.crossfade")}>
                <select
                  className="input"
                  value={cf.crossfade === false ? "off" : "default"}
                  disabled={disabled}
                  onChange={(event) =>
                    setCrossfade({ crossfade: event.target.value === "off" ? false : null })
                  }
                >
                  <option value="default">{t("track.crossfade")}</option>
                  <option value="off">{t("track.backToBack")}</option>
                </select>
              </Field>
              <Field label={t("track.nextTrackStarts")}>
                <select
                  className="input"
                  value={cf.mode ?? "default"}
                  disabled={disabled || cf.crossfade === false}
                  onChange={(event) =>
                    setCrossfade({
                      mode: event.target.value === "default" ? null : (event.target.value as "auto" | "fixed"),
                    })
                  }
                >
                  <option value="default">
                    {station?.mode === "fixed" ? t("track.stationDefaultFixed") : t("track.stationDefaultAuto")}
                  </option>
                  <option value="auto">{t("track.modeAuto")}</option>
                  <option value="fixed">{t("track.modeFixed")}</option>
                </select>
              </Field>
              {(cf.mode ?? station?.mode) === "fixed" && (
                <Field label={t("track.beforeCueOut")}>
                  <NumberInput
                    value={(cf.fixed_ms ?? station?.fixed_ms ?? 2000) / 1000}
                    min={0}
                    max={30}
                    step={0.1}
                    suffix="s"
                    disabled={disabled || cf.crossfade === false}
                    onChange={(seconds) => setCrossfade({ fixed_ms: Math.round(seconds * 1000) })}
                  />
                </Field>
              )}
            </div>
            <OverrideFade
              label={t("track.fadeOutOfTrack")}
              kind="out"
              value={cf.fade_out}
              station={station?.fade_out}
              disabled={disabled || cf.crossfade === false}
              onChange={(fade) => setCrossfade({ fade_out: fade })}
            />
          </div>
        </fieldset>
        <fieldset>
          <legend>{t("track.outOfPrevious")}</legend>
          <OverrideFade
            label={t("track.fadeInOfTrack")}
            kind="in"
            value={cf.fade_in}
            station={station?.fade_in}
            disabled={disabled}
            onChange={(fade) => setCrossfade({ fade_in: fade })}
          />
        </fieldset>
      </div>
    </Card>
  );
}

function OverrideFade({
  label,
  kind,
  value,
  station,
  disabled,
  onChange,
}: Readonly<{
  label: string;
  kind: "in" | "out";
  value: Fade | null;
  station: Fade | undefined;
  disabled: boolean;
  onChange: (fade: Fade | null) => void;
}>) {
  return (
    <div className="stack">
      <label className="check">
        <input
          type="checkbox"
          checked={value !== null}
          disabled={disabled || !station}
          onChange={(event) => onChange(event.target.checked && station ? { ...station } : null)}
        />
        {value === null ? t("track.fadeStation", { fade: label }) : t("track.fadeOwn", { fade: label })}
      </label>
      {value !== null && <FadeEditor value={value} onChange={onChange} kind={kind} disabled={disabled} />}
    </div>
  );
}

function CategoriesCard({ track, canEdit }: Readonly<{ track: TrackDetail; canEdit: boolean }>) {
  const categories = useQuery({
    queryKey: ["categories"],
    queryFn: () => unwrap(api.GET("/api/v1/categories")),
  });
  const save = useAction(
    (assigned: { category_id: number; weight: number }[]) =>
      unwrap(api.PUT("/api/v1/tracks/{id}/categories", { params: { path: { id: track.id } }, body: assigned })),
    { invalidate: [["track", track.id], ["categories"]] },
  );
  const current = track.categories.map((c) => ({ category_id: c.category_id, weight: c.weight }));
  const available = (categories.data ?? []).filter(
    (c) => !track.categories.some((assigned) => assigned.category_id === c.id),
  );
  return (
    <Card title={t("nav.categories")} actions={<Link to="/categories" className="btn small">{t("track.manage")}</Link>}>
      <div className="stack">
        {track.categories.length === 0 && (
          <p className="muted" style={{ margin: 0 }}>
            {t("track.noCategory")}
          </p>
        )}
        <ul className="list">
          {track.categories.map((category) => (
            <li key={category.category_id} className="row between" style={{ padding: "0.35rem 0" }}>
              <span className="row">
                <span className="swatch" style={{ background: category.color ?? undefined }} />
                {category.name}
              </span>
              <span className="row">
                <label className="row small muted" title={t("track.weightHelp")}>
                  {t("track.weight")}
                  <span style={{ width: "5rem" }}>
                    <NumberInput
                      value={category.weight}
                      min={0.01}
                      step={0.1}
                      disabled={!canEdit}
                      onChange={(weight) =>
                        save.mutate(
                          current.map((c) =>
                            c.category_id === category.category_id ? { ...c, weight } : c,
                          ),
                        )
                      }
                    />
                  </span>
                </label>
                {canEdit && (
                  <button
                    type="button"
                    className="btn ghost small icon danger"
                    aria-label={t("track.removeFrom", { category: category.name })}
                    onClick={() =>
                      save.mutate(current.filter((c) => c.category_id !== category.category_id))
                    }
                  >
                    <Icon name="close" />
                  </button>
                )}
              </span>
            </li>
          ))}
        </ul>
        {track.categories.length > 0 && (
          <p className="small" style={{ margin: 0 }}>
            {rich("track.weightExplained", { strong: <strong>{t("track.weightExplainedStrong")}</strong> })}
          </p>
        )}
        {canEdit && available.length > 0 && (
          <label>
            <span className="visually-hidden">{t("track.addCategory")}</span>
            <select
              className="input"
              value=""
              onChange={(event) =>
                save.mutate([...current, { category_id: Number(event.target.value), weight: 1 }])
              }
            >
              <option value="">{t("track.addCategoryOption")}</option>
              {available.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </label>
        )}
        {canEdit && (
          <NewCategory
            onCreated={(created) => save.mutate([...current, { category_id: created.id, weight: 1 }])}
          />
        )}
      </div>
    </Card>
  );
}

function DetailsCard({ track }: Readonly<{ track: TrackDetail }>) {
  const analysis = track.analysis;
  return (
    <Card title={t("track.details")}>
      <dl className="facts small">
        <dt>{t("track.loudness")}</dt>
        <dd>{analysis ? db(analysis.integrated_lufs, "LUFS") : t("track.notAnalyzed")}</dd>
        <dt>{t("track.truePeak")}</dt>
        <dd>{analysis ? db(analysis.true_peak_db, "dBTP") : "–"}</dd>
        <dt>{t("track.levels")}</dt>
        <dd title={t("track.levelsHelp")}>
          {track.level_min_db === null || track.level_min_db === undefined
            ? "–"
            : t("track.levelsRange", { min: levelText(track.level_min_db), max: levelText(track.level_max_db) })}
        </dd>
        <dt>{t("track.normalization")}</dt>
        <dd>{db(track.playout.gain_db)}</dd>
        {analysis?.has_internal_silence && (
          <>
            <dt>{t("track.silence")}</dt>
            <dd className="warn">{t("track.internalSilence")}</dd>
          </>
        )}
        <dt>{t("track.analyzed")}</dt>
        <dd>{analysis ? dateTime(analysis.analyzed_at_unix_ms) : "–"}</dd>
        <dt>{t("library.length")}</dt>
        <dd className="num">{duration(track.duration_ms, true)}</dd>
        <dt>{t("track.format")}</dt>
        <dd>
          {bitrate(track)}
          {track.file.sample_rate && ` · ${t("track.kilohertz", { rate: track.file.sample_rate / 1000 })}`}
          {track.file.channels &&
            ` · ${channelsLabel(track.file.channels)}`}
        </dd>
        <dt>{t("track.size")}</dt>
        <dd>{bytes(track.file.size)}</dd>
        <dt>{t("track.added")}</dt>
        <dd>{dateTime(track.added_at_unix_ms)}</dd>
        <dt>{t("track.identification")}</dt>
        <dd>
          <Identification identification={track.identification} />
        </dd>
      </dl>
    </Card>
  );
}

function PlaysCard({ track }: Readonly<{ track: TrackDetail }>) {
  const trackId = track.id;
  const plays = useQuery({
    queryKey: ["history", "track", trackId],
    queryFn: () =>
      unwrap(api.GET("/api/v1/stations/{station_id}/history", { params: { path: here(), query: { track_id: trackId, limit: 10 } } })),
  });
  return (
    <Card
      title={t("track.recentPlays")}
      flush
      actions={
        <span className="muted small">
          {track.last_played_at_unix_ms
            ? t("track.playCountLast", { count: track.play_count, ago: ago(track.last_played_at_unix_ms) })
            : t("track.playCount", { count: track.play_count })}
        </span>
      }
    >
      <div style={{ padding: "0.5rem 1rem 0" }}>
        <PlaysByStation plays={track.plays} />
      </div>
      {plays.isError && <ErrorView error={plays.error} />}
      {plays.data?.length === 0 && <Empty>{t("track.neverPlayed")}</Empty>}
      <ul className="list">
        {plays.data?.map((play) => (
          <li key={play.id} className="queue-item">
            <span className="meta">{dateTime(play.started_at_unix_ms)}</span>
            <span className="muted small">
              {play.ended_at_unix_ms ? endingLabel(play.end_reason) : t("track.playing")}
              {play.played_ms ? ` · ${duration(play.played_ms)}` : ""} · {ago(play.started_at_unix_ms)}
            </span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function channelsLabel(channels: number): string {
  if (channels === 1) return t("track.mono");
  return channels === 2 ? t("track.stereo") : t("track.channels", { count: channels });
}

function Identification({ identification }: Readonly<{ identification: TrackDetail["identification"] }>) {
  if (identification?.status === "identified" && identification.release_mbid) {
    return (
      <a href={`https://musicbrainz.org/release/${identification.release_mbid}`} target="_blank" rel="noreferrer">
        {t("track.musicbrainzRelease")}
      </a>
    );
  }
  if (identification?.status === "needs_review") return <span className="warn">{t("library.filter.needsReview")}</span>;
  return <>{identification?.status === "kept" ? t("track.reviewedOwnTags") : t("track.ownTags")}</>;
}
