// SPDX-License-Identifier: AGPL-3.0-or-later

//! Rotation in the API: the station as `heron-rotation` sees it, loaded
//! from the database; the rotation log; simulations.
//!
//! - The library holds the tracks rotation may pick: enabled, present,
//!   analyzed, with something audible between their cue points.
//! - The history is what played on the decks (the FX player aside) as far
//!   back as separation looks, followed by the queue at its planned times.

use std::collections::{HashMap, HashSet};
use std::time::SystemTime;

use axum::Json;
use axum::extract::{Query, State};
use heron_core::{PlaySource, PlayoutSettings, TrackPlayout, next_start_ms};
use heron_rotation::names::{normalize, title_key};
use heron_rotation::{
    Category, Clock, ExactTime, Explanation, History, Library, LibraryParts, Medley, MedleyCut,
    Member, Method, Play, Position, Restriction, RotationSettings, Rule, SeparationOverrides,
    Simulation, Slot, Target, Track,
};
use serde::{Deserialize, Serialize};
use sqlx::{MySqlPool, QueryBuilder};
use utoipa::{IntoParams, ToSchema};
use utoipa_axum::router::OpenApiRouter;
use utoipa_axum::routes;

use crate::app::AppState;
use crate::auth::{CurrentUser, Role};
use crate::engine::{DeckName, PlayerState, QueueEntry, unix_ms};
use crate::error::{ApiError, ApiResult, ErrorBody};
use crate::settings::{self, StationSettings};
use crate::stations::Station;

/// Playable length under which an analyzed track counts as silent.
pub const SILENT_MS: u32 = 1_000;

/// Planned length of a queued track whose length is unknown.
const UNKNOWN_LENGTH_MS: i64 = 210_000;

/// Overrides stored as JSON; invalid ones count as none.
pub fn overrides(json: Option<&str>) -> SeparationOverrides {
    json.and_then(|json| match serde_json::from_str(json) {
        Ok(overrides) => Some(overrides),
        Err(error) => {
            tracing::warn!(%error, "ignoring invalid separation overrides");
            None
        }
    })
    .unwrap_or_default()
}

pub fn target(kind: &str, id: u64) -> Option<Target> {
    match kind {
        "track" => Some(Target::Track(id)),
        "artist" => Some(Target::Artist(id)),
        "category" => Some(Target::Category(id)),
        _ => None,
    }
}

/// A station's library as its rotation sees it: the tracks, its clocks,
/// schedule and rotation settings.
pub async fn load_library(pool: &MySqlPool, station_id: u64) -> ApiResult<Library> {
    // Medleys turned off: no medley track plays, and the slots calling
    // the medley category are passed over (docs/modules.md).
    let modules = crate::modules::on_for(pool, station_id).await?;
    let medleys = modules.medleys;
    let medley_category = crate::medleys::categories_of(pool, station_id)
        .await?
        .category_id;
    let modules_off = if medleys {
        Vec::new()
    } else {
        medley_category.into_iter().collect()
    };
    // ID, title, album, cue points, mix point, crossfade overrides, default
    // play ratio, own daypart separation and same daypart on the following
    // days.
    type Row = (
        u64,
        Option<String>,
        Option<String>,
        u32,
        u32,
        Option<u32>,
        Option<String>,
        u64,
        Option<u8>,
        Option<u8>,
    );
    let rows: Vec<Row> = sqlx::query_as(
        "SELECT t.id, t.title, t.album,
                CAST(COALESCE(o.cue_in_ms, a.cue_in_ms) AS UNSIGNED),
                CAST(COALESCE(o.cue_out_ms, a.cue_out_ms) AS UNSIGNED),
                a.fade_out_start_ms, CAST(o.crossfade AS CHAR),
                CAST(COALESCE(p.play_ratio, 10) AS UNSIGNED), p.dayparts, p.daypart_days
         FROM tracks t
         JOIN track_analysis a ON a.track_id = t.id
         LEFT JOIN track_overrides o ON o.track_id = t.id
         LEFT JOIN track_programming p ON p.track_id = t.id
         WHERE t.enabled AND t.missing_since IS NULL
           AND COALESCE(o.cue_out_ms, a.cue_out_ms) >= COALESCE(o.cue_in_ms, a.cue_in_ms) + ?
           AND (? OR NOT EXISTS (SELECT 1 FROM medleys md WHERE md.track_id = t.id))
         ORDER BY t.id",
    )
    .bind(SILENT_MS)
    .bind(medleys)
    .fetch_all(pool)
    .await?;
    // Where the next track starts, as the engine plans it.
    let playout: PlayoutSettings =
        settings::load_for(pool, station_id, PlayoutSettings::SETTINGS_NAME).await?;
    let mut artists: HashMap<u64, Vec<u64>> = HashMap::new();
    let links: Vec<(u64, u64)> =
        sqlx::query_as("SELECT track_id, artist_id FROM track_artists ORDER BY track_id, position")
            .fetch_all(pool)
            .await?;
    for (track, artist) in links {
        artists.entry(track).or_default().push(artist);
    }
    let tracks = rows
        .into_iter()
        .map(
            |(
                id,
                title,
                album,
                cue_in,
                cue_out,
                mix_point,
                crossfade,
                ratio,
                dayparts,
                daypart_days,
            )| {
                let length_ms = cue_out.saturating_sub(cue_in);
                // Invalid crossfade overrides count as none, as on air.
                let track = TrackPlayout {
                    cue_in_ms: cue_in,
                    mix_point_ms: mix_point,
                    crossfade: crossfade
                        .as_deref()
                        .and_then(|json| serde_json::from_str(json).ok())
                        .unwrap_or_default(),
                    ..TrackPlayout::unanalyzed(cue_out)
                };
                let next = next_start_ms(&track, None, &playout.crossfade);
                Track {
                    id,
                    title_key: title_key(title.as_deref()),
                    album_key: title_key(album.as_deref()),
                    artists: artists.remove(&id).unwrap_or_default(),
                    categories: Vec::new(),
                    length_ms,
                    mix_ms: (next < length_ms).then_some(next),
                    ratio: u8::try_from(ratio).unwrap_or(heron_rotation::ratio::FULL),
                    dayparts,
                    daypart_days,
                }
            },
        )
        .collect();

    let mut members: HashMap<u64, Vec<Member>> = HashMap::new();
    let rows: Vec<(u64, u64, f64)> = sqlx::query_as(
        "SELECT category_id, track_id, weight FROM track_categories ORDER BY category_id, track_id",
    )
    .fetch_all(pool)
    .await?;
    for (category, track, weight) in rows {
        members
            .entry(category)
            .or_default()
            .push(Member { track, weight });
    }
    let rows: Vec<(u64, String, Option<String>)> = sqlx::query_as(
        "SELECT c.id, c.name, CAST(c.separation AS CHAR) FROM categories c
             JOIN category_stations cs ON cs.category_id = c.id AND cs.station_id = ?",
    )
    .bind(station_id)
    .fetch_all(pool)
    .await?;
    let categories = rows
        .into_iter()
        .map(|(id, name, separation)| Category {
            id,
            name,
            separation: overrides(separation.as_deref()),
            members: members.remove(&id).unwrap_or_default(),
        })
        .collect();

    let mut slots: HashMap<u64, Vec<Slot>> = HashMap::new();
    type SlotRow = (u64, u64, String, bool, Option<String>, bool, Option<String>);
    let rows: Vec<SlotRow> = sqlx::query_as(
        "SELECT s.clock_id, s.category_id, CAST(s.selection_method AS CHAR), s.enforce_rules,
                CAST(s.separation AS CHAR), s.linked_to_next, CAST(s.exact_time AS CHAR)
         FROM clock_slots s JOIN clocks c ON c.id = s.clock_id
         WHERE c.station_id = ?
         ORDER BY s.clock_id, s.position",
    )
    .bind(station_id)
    .fetch_all(pool)
    .await?;
    for (clock, category, method, enforce_rules, separation, linked_to_next, exact) in rows {
        slots.entry(clock).or_default().push(Slot {
            category,
            method: Method::parse(&method).unwrap_or_default(),
            enforce_rules,
            separation: overrides(separation.as_deref()),
            linked_to_next,
            exact: exact_time(exact.as_deref()),
        });
    }
    let rows: Vec<(u64, String, bool)> =
        sqlx::query_as("SELECT id, name, looping FROM clocks WHERE station_id = ?")
            .bind(station_id)
            .fetch_all(pool)
            .await?;
    let clocks = rows
        .into_iter()
        .map(|(id, name, looping)| Clock {
            id,
            name,
            slots: slots.remove(&id).unwrap_or_default(),
            looping,
        })
        .collect();
    let (schedule, schedules) = crate::schedules::load(pool, station_id).await?;

    // Restrictions turned off: none applies on the station, and they are
    // kept (docs/modules.md).
    let rows: Vec<(u64, String, u64, String)> = sqlx::query_as(
        "SELECT r.id, CAST(r.target AS CHAR), r.target_id, CAST(r.rule AS CHAR)
         FROM restrictions r
         WHERE r.enabled AND ?
           AND (NOT EXISTS (SELECT 1 FROM restriction_stations rs WHERE rs.restriction_id = r.id)
                OR EXISTS (SELECT 1 FROM restriction_stations rs
                           WHERE rs.restriction_id = r.id AND rs.station_id = ?))
         ORDER BY r.id",
    )
    .bind(modules.restrictions)
    .bind(station_id)
    .fetch_all(pool)
    .await?;
    let mut restrictions = Vec::with_capacity(rows.len());
    for (id, kind, target_id, rule) in rows {
        let Some(target) = target(&kind, target_id) else {
            tracing::warn!(
                restriction = id,
                target = kind,
                "a restriction's target cannot be read: left out"
            );
            continue;
        };
        restrictions.push(Restriction {
            id,
            target,
            rule: stored_rule(id, &rule),
        });
    }
    let similar: Vec<(u64, u64)> =
        sqlx::query_as("SELECT artist_id, similar_id FROM artist_similar")
            .fetch_all(pool)
            .await?;
    let no_two_in_a_row: Vec<(u64, u64)> = sqlx::query_as(
        "SELECT c.id, t.id FROM categories c JOIN category_types t ON t.id = c.type_id
         WHERE t.no_two_in_a_row",
    )
    .fetch_all(pool)
    .await?;
    let settings: RotationSettings =
        settings::load_for(pool, station_id, RotationSettings::SETTINGS_NAME).await?;
    let station: StationSettings =
        settings::load_for(pool, station_id, StationSettings::SETTINGS_NAME).await?;
    let counters: Vec<(u64, u8)> =
        sqlx::query_as("SELECT track_id, counter FROM track_ratio_counters WHERE station_id = ?")
            .bind(station_id)
            .fetch_all(pool)
            .await?;
    // The station's own ratios, 0 for the tracks it disabled.
    let station_ratios: Vec<(u64, u64)> = sqlx::query_as(
        "SELECT track_id, CAST(IF(enabled, play_ratio, 0) AS UNSIGNED)
         FROM track_station_ratios
         WHERE station_id = ? AND (NOT enabled OR play_ratio IS NOT NULL)",
    )
    .bind(station_id)
    .fetch_all(pool)
    .await?;
    let mut library = Library::new(
        LibraryParts {
            tracks,
            categories,
            similar,
            restrictions,
            clocks,
            schedule,
            schedules,
            settings,
            no_two_in_a_row,
            counters: counters.into_iter().collect(),
            station_ratios: station_ratios
                .into_iter()
                .map(|(track, ratio)| (track, u8::try_from(ratio).unwrap_or(0)))
                .collect(),
            modules_off,
            medley_category,
            medleys: if medleys {
                load_medleys(pool).await?
            } else {
                Vec::new()
            },
        },
        station.time_zone(),
    );
    // The Featured artist's times. A show that fails never stops the
    // music: rotation plays as without it.
    library.show_times = match crate::featured_artist::show_times(
        pool,
        station_id,
        &library,
        now_ms(),
    )
    .await
    {
        Ok(times) => times,
        Err(error) => {
            tracing::warn!(station = station_id, %error, "cannot read the featured artist: rotation plays without it");
            Vec::new()
        }
    };
    // Only what the jingle in front of new tracks needs.
    if library.settings.new_tracks.jingle_category_id.is_some() {
        library.new_tracks =
            sqlx::query_scalar::<_, u64>("SELECT track_id FROM track_programming WHERE is_new")
                .fetch_all(pool)
                .await?
                .into_iter()
                .collect();
    }
    Ok(library)
}

/// A medley whose file lasts longer or shorter than its layout by more
/// than this has a layout that is not its file's (as the web page says).
const LAYOUT_TOLERANCE_MS: u32 = 250;

/// A restriction's rule as stored. One that cannot be read (written by a
/// newer version, a restore, an import) bans its target at all times:
/// failing would stop the music, and ignoring it could play what it
/// forbids, rights included (docs/rotation.md#restrictions).
fn stored_rule(id: u64, json: &str) -> Rule {
    serde_json::from_str(json).unwrap_or_else(|error| {
        tracing::warn!(restriction = id, %error, "a restriction's rule cannot be read: its target is banned at all times");
        Rule::Daypart {
            mode: heron_rotation::Mode::Ban,
            days: (1..=7).collect(),
            start_hour: 0,
            end_hour: 24,
        }
    })
}

/// A slot's exact time as stored; invalid JSON counts as none.
pub fn exact_time(json: Option<&str>) -> Option<ExactTime> {
    let json = json?;
    serde_json::from_str(json)
        .inspect_err(|error| tracing::warn!(%error, "ignoring an invalid exact time"))
        .ok()
}

/// The rendered medleys' tracks and how each can be shortened, from the
/// layout saved at its render (`docs/medleys.md#shortened-plays`). A
/// medley whose file does not last as long as its layout plays whole.
async fn load_medleys(pool: &MySqlPool) -> ApiResult<Vec<(u64, Medley)>> {
    type Row = (
        u64,
        u64,
        String,
        Option<String>,
        Option<u32>,
        Option<u32>,
        Option<u32>,
    );
    let rows: Vec<Row> = sqlx::query_as(
        "SELECT md.id, md.track_id, CAST(md.recipe AS CHAR), CAST(md.rendered_layout AS CHAR),
                t.duration_ms, COALESCE(o.cue_in_ms, a.cue_in_ms), COALESCE(o.cue_out_ms, a.cue_out_ms)
         FROM medleys md
         JOIN tracks t ON t.id = md.track_id
         LEFT JOIN track_analysis a ON a.track_id = t.id
         LEFT JOIN track_overrides o ON o.track_id = t.id
         WHERE md.track_id IS NOT NULL",
    )
    .fetch_all(pool)
    .await?;
    Ok(rows
        .into_iter()
        .map(
            |(id, track_id, recipe, layout, duration, cue_in, cue_out)| {
                let cuts = (|| {
                    let layout: heron_core::medley::Layout =
                        serde_json::from_str(layout.as_deref()?).ok()?;
                    let recipe: heron_core::medley::Recipe = serde_json::from_str(&recipe).ok()?;
                    let duration = duration?;
                    if duration.abs_diff(layout.length_ms) > LAYOUT_TOLERANCE_MS {
                        return None;
                    }
                    let cue_out = cue_out.filter(|&out| out > 0).unwrap_or(duration);
                    Some(
                        heron_core::medley::shortened(
                            &layout,
                            recipe.crossfade_ms,
                            cue_in.unwrap_or(0),
                            cue_out,
                        )
                        .into_iter()
                        .map(|cut| MedleyCut {
                            hooks_left_out: cut.hooks_left_out,
                            parts_left_out: cut.parts_left_out,
                            length_ms: cut.length_ms,
                            first_to_ms: cut.first_to_ms,
                            second_from_ms: cut.second_from_ms,
                            crossfade_ms: cut.crossfade_ms,
                        })
                        .collect(),
                    )
                })()
                .unwrap_or_default();
                (track_id, Medley { id, cuts })
            },
        )
        .collect())
}

/// A play as recorded, or a queued track.
#[derive(sqlx::FromRow)]
struct Recorded {
    track_id: Option<u64>,
    artist: Option<String>,
    title: Option<String>,
    album: Option<String>,
    start_ms: i64,
}

/// Plays for rotation; tracks rotation cannot pick (disabled, deleted,
/// outside the library) are described from the database or their tags.
async fn plays(
    pool: &MySqlPool,
    library: &Library,
    recorded: Vec<Recorded>,
) -> ApiResult<Vec<Play>> {
    let others: Vec<u64> = recorded
        .iter()
        .filter_map(|r| r.track_id)
        .filter(|id| !library.tracks.contains_key(id))
        .collect::<HashSet<_>>()
        .into_iter()
        .collect();
    let mut known: HashMap<u64, (Vec<u64>, Vec<u64>)> = HashMap::new();
    if !others.is_empty() {
        let mut query = QueryBuilder::new(
            "SELECT track_id, artist_id, 0 FROM track_artists WHERE track_id IN (",
        );
        let mut ids = query.separated(", ");
        for id in &others {
            ids.push_bind(*id);
        }
        query.push(
            ") UNION ALL SELECT track_id, category_id, 1 FROM track_categories WHERE track_id IN (",
        );
        let mut ids = query.separated(", ");
        for id in &others {
            ids.push_bind(*id);
        }
        query.push(")");
        let rows: Vec<(u64, u64, i32)> = query.build_query_as().fetch_all(pool).await?;
        for (track, id, kind) in rows {
            let entry = known.entry(track).or_default();
            if kind == 0 {
                entry.0.push(id);
            } else {
                entry.1.push(id);
            }
        }
    }
    // Plays without a library track: their artists by name.
    let names: HashSet<String> = recorded
        .iter()
        .filter(|r| {
            r.track_id
                .is_none_or(|id| !known.contains_key(&id) && !library.tracks.contains_key(&id))
        })
        .flat_map(|r| heron_rotation::names::artist_names(r.artist.as_deref(), r.title.as_deref()))
        .map(|name| normalize(&name))
        .collect();
    let mut by_name: HashMap<String, u64> = HashMap::new();
    if !names.is_empty() {
        let mut query = QueryBuilder::new(
            "SELECT normalized, artist_id FROM artist_names WHERE normalized_hash IN (",
        );
        let mut hashes = query.separated(", ");
        for name in &names {
            hashes
                .push("UNHEX(SHA2(")
                .push_bind_unseparated(name)
                .push_unseparated(", 256))");
        }
        query.push(")");
        let rows: Vec<(String, u64)> = query.build_query_as().fetch_all(pool).await?;
        by_name.extend(rows);
    }
    Ok(recorded
        .into_iter()
        .map(|r| {
            if let Some(track) = r.track_id.and_then(|id| library.tracks.get(&id)) {
                return Play::of(track, r.start_ms);
            }
            let (artists, categories) = match r.track_id.and_then(|id| known.get(&id).cloned()) {
                Some(found) => found,
                None => (
                    heron_rotation::names::artist_names(r.artist.as_deref(), r.title.as_deref())
                        .iter()
                        .filter_map(|name| by_name.get(&normalize(name)).copied())
                        .collect(),
                    Vec::new(),
                ),
            };
            Play {
                track: r.track_id,
                artists,
                title_key: title_key(r.title.as_deref()),
                album_key: title_key(r.album.as_deref()),
                categories,
                start_ms: r.start_ms,
            }
        })
        .collect())
}

/// What played on a station up to `now_ms`, as far back as separation
/// looks, and when each track last played there. The FX player counts only
/// for what rotation picked there (jingles over an intro), not for jingles
/// fired by hand.
pub async fn load_history(
    pool: &MySqlPool,
    station_id: u64,
    library: &Library,
    now_ms: i64,
) -> ApiResult<History> {
    let since_ms = now_ms - library.horizon_ms();
    let recorded: Vec<Recorded> = sqlx::query_as(
        "SELECT h.track_id, COALESCE(h.artist, t.artist) AS artist,
                COALESCE(h.title, t.title) AS title, t.album,
                CAST(UNIX_TIMESTAMP(h.started_at) * 1000 AS SIGNED) AS start_ms
         FROM play_history h LEFT JOIN tracks t ON t.id = h.track_id
         WHERE h.station_id = ? AND (h.deck <> 'fx' OR h.source = 'rotation')
           AND h.started_at >= FROM_UNIXTIME(?)
         ORDER BY h.started_at, h.id",
    )
    .bind(station_id)
    .bind(since_ms as f64 / 1_000.0)
    .fetch_all(pool)
    .await?;
    let plays = plays(pool, library, recorded).await?;
    let last: Vec<(u64, i64)> = sqlx::query_as(
        "SELECT track_id, CAST(UNIX_TIMESTAMP(MAX(started_at)) * 1000 AS SIGNED)
         FROM play_history
         WHERE station_id = ? AND track_id IS NOT NULL AND (deck <> 'fx' OR source = 'rotation')
         GROUP BY track_id",
    )
    .bind(station_id)
    .fetch_all(pool)
    .await?;
    Ok(History::new(plays, last.into_iter().collect()))
}

/// What the other stations played and will play (their queues at their
/// planned times) within the windows across stations of `library`, around
/// `now_ms`: those its settings name, every other one when they name none.
pub async fn load_elsewhere(
    pool: &MySqlPool,
    stations: &crate::stations::Stations,
    station_id: u64,
    library: &Library,
    now_ms: i64,
) -> ApiResult<Vec<heron_rotation::Elsewhere>> {
    let horizon = library.across_horizon_ms();
    if horizon == 0 {
        return Ok(Vec::new());
    }
    let wanted = &library.settings.across.station_ids;
    let others: Vec<std::sync::Arc<crate::stations::StationRuntime>> = stations
        .all()
        .into_iter()
        .filter(|other| other.id() != station_id)
        .filter(|other| wanted.is_empty() || wanted.contains(&other.id()))
        .collect();
    if others.is_empty() {
        return Ok(Vec::new());
    }
    let mut query = QueryBuilder::new(
        "SELECT h.station_id, h.track_id, COALESCE(h.artist, t.artist) AS artist,
                COALESCE(h.title, t.title) AS title, t.album,
                CAST(UNIX_TIMESTAMP(h.started_at) * 1000 AS SIGNED) AS start_ms
         FROM play_history h LEFT JOIN tracks t ON t.id = h.track_id
         WHERE (h.deck <> 'fx' OR h.source = 'rotation') AND h.started_at >= FROM_UNIXTIME(",
    );
    query
        .push_bind((now_ms - horizon) as f64 / 1_000.0)
        .push(") AND h.station_id IN (");
    let mut ids = query.separated(", ");
    for other in &others {
        ids.push_bind(other.id());
    }
    query.push(") ORDER BY h.started_at, h.id");
    // Station, then the play as recorded.
    type Row = (
        u64,
        Option<u64>,
        Option<String>,
        Option<String>,
        Option<String>,
        i64,
    );
    let rows: Vec<Row> = query.build_query_as().fetch_all(pool).await?;
    let mut origins: Vec<(u64, bool)> = Vec::with_capacity(rows.len());
    let mut recorded = Vec::with_capacity(rows.len());
    for (station, track_id, artist, title, album, start_ms) in rows {
        origins.push((station, false));
        recorded.push(Recorded {
            track_id,
            artist,
            title,
            album,
            start_ms,
        });
    }
    for other in &others {
        let state = other.engine.state().borrow().clone();
        let Some(state) = state else {
            continue;
        };
        for (entry, at) in planned_starts(&state, now_ms, None).0 {
            origins.push((other.id(), true));
            recorded.push(Recorded {
                track_id: entry.track.track_id,
                artist: entry.track.artist.clone(),
                title: entry.track.title.clone(),
                album: entry.track.album.clone(),
                start_ms: at,
            });
        }
    }
    Ok(plays(pool, library, recorded)
        .await?
        .into_iter()
        .zip(origins)
        .map(|(play, (station_id, planned))| heron_rotation::Elsewhere {
            station_id,
            planned,
            play,
        })
        .collect())
}

/// Where a station's clock is: the slot of its last pick made from a clock.
pub async fn last_position(pool: &MySqlPool, station_id: u64) -> ApiResult<Option<Position>> {
    let row: Option<(u64, u32, i64)> = sqlx::query_as(
        "SELECT clock_id, slot, CAST(UNIX_TIMESTAMP(hour_start) * 1000 AS SIGNED)
         FROM rotation_picks
         WHERE station_id = ? AND clock_id IS NOT NULL AND slot IS NOT NULL
           AND hour_start IS NOT NULL
         ORDER BY id DESC LIMIT 1",
    )
    .bind(station_id)
    .fetch_optional(pool)
    .await?;
    Ok(row.map(|(clock_id, slot, hour_start_unix_ms)| Position {
        hour_start_unix_ms,
        clock_id,
        slot,
    }))
}

pub fn planned_length_ms(entry: &QueueEntry) -> i64 {
    let track = &entry.track;
    let end = if track.cue_out_ms > track.cue_in_ms {
        track.cue_out_ms
    } else {
        track.duration_ms
    };
    match i64::from(end) - i64::from(track.cue_in_ms) {
        length if length > 0 => length,
        _ => UNKNOWN_LENGTH_MS,
    }
}

/// How long from an entry's start to the next one's: the engine's
/// transition into it, else the entry's length.
pub fn planned_next_ms(entry: &QueueEntry) -> i64 {
    known(
        entry
            .next_start_ms
            .map_or_else(|| planned_length_ms(entry), i64::from),
    )
}

/// A length of a day or more is not a length: the engine plays a track it
/// knows nothing of (an unanalyzed fallback file) whole, and says so with
/// `u32::MAX`. Planning takes a usual track's length instead, or the picks
/// after it would be planned weeks ahead.
const NOT_A_LENGTH_MS: i64 = 24 * 3_600_000;

fn known(length_ms: i64) -> i64 {
    if length_ms >= NOT_A_LENGTH_MS {
        UNKNOWN_LENGTH_MS
    } else {
        length_ms
    }
}

/// When each waiting track should start, and when a track added after
/// them would: what the decks still have to play up to where the next
/// track starts, then the queue in order, each up to its transition.
///
/// `alternatives`: the entries of a match's two tracks, of which only one
/// plays: both are planned at the same start, and the next track after
/// the longer one (`docs/rotation.md#exact-times`).
pub fn planned_starts(
    state: &PlayerState,
    now_ms: i64,
    alternatives: Option<(u64, u64)>,
) -> (Vec<(&QueueEntry, i64)>, i64) {
    let remaining = state
        .decks
        .iter()
        .filter(|deck| deck.deck != DeckName::Fx)
        .filter_map(|deck| {
            let entry = deck.entry.as_ref()?;
            let until = entry.next_start_ms.map_or(deck.length_ms, u64::from);
            let until = i64::try_from(until).unwrap_or(i64::MAX);
            let position = i64::try_from(deck.position_ms).unwrap_or(0);
            // A track of unknown length: a usual one's, from where it is.
            if until >= NOT_A_LENGTH_MS {
                return Some((UNKNOWN_LENGTH_MS - position).max(0));
            }
            Some((until - position).max(0))
        })
        .max()
        .unwrap_or(0);
    let mut at = now_ms + remaining;
    let mut planned = Vec::new();
    // The first of a match's two tracks met: its start and length.
    let mut first_of_two: Option<(i64, i64)> = None;
    for entry in state.waiting() {
        // A cued fallback track gives way to anything queued.
        if entry.track.source == PlaySource::Fallback {
            continue;
        }
        let alternative =
            alternatives.is_some_and(|(a, b)| entry.entry_id == a || entry.entry_id == b);
        if alternative && let Some((start, next)) = first_of_two.take() {
            // The other one plays instead: at the same time, and what
            // follows after the longer.
            planned.push((entry, start));
            at = start + next.max(planned_next_ms(entry));
            continue;
        }
        // An exact time: the engine starts it then at the latest.
        if let Some(start_at) = entry.track.start_at_unix_ms {
            at = at.min(start_at.max(now_ms));
        }
        planned.push((entry, at));
        // A jingle over the cued track's intro takes no time of its own.
        if state.cued_jingle.as_deref() != Some(entry) {
            if alternative {
                first_of_two = Some((at, planned_next_ms(entry)));
            }
            at += planned_next_ms(entry);
        }
    }
    (planned, at)
}

/// The history with the waiting tracks added at their planned times.
pub async fn with_queue(
    pool: &MySqlPool,
    library: &Library,
    mut history: History,
    planned: &[(&QueueEntry, i64)],
) -> ApiResult<History> {
    let recorded = planned
        .iter()
        .map(|(entry, at)| Recorded {
            track_id: entry.track.track_id,
            artist: entry.track.artist.clone(),
            title: entry.track.title.clone(),
            album: entry.track.album.clone(),
            start_ms: *at,
        })
        .collect();
    for play in plays(pool, library, recorded).await? {
        history.push(play);
    }
    Ok(history)
}

pub fn now_ms() -> i64 {
    i64::try_from(unix_ms(SystemTime::now())).unwrap_or(i64::MAX)
}

/// A random seed.
pub fn seed() -> u64 {
    let mut bytes = [0; 8];
    if getrandom::fill(&mut bytes).is_err() {
        return now_ms() as u64;
    }
    u64::from_le_bytes(bytes)
}

/// Saves a station's play ratio counters moved by rotation; the last value
/// of a track wins.
pub async fn save_counters(
    pool: &MySqlPool,
    station_id: u64,
    counters: &[(u64, u8)],
) -> ApiResult<()> {
    let latest: HashMap<u64, u8> = counters.iter().copied().collect();
    if latest.is_empty() {
        return Ok(());
    }
    let mut query =
        QueryBuilder::new("INSERT INTO track_ratio_counters (station_id, track_id, counter) ");
    query.push_values(&latest, |mut row, (track, counter)| {
        row.push_bind(station_id)
            .push_bind(*track)
            .push_bind(*counter);
    });
    query.push(" ON DUPLICATE KEY UPDATE counter = VALUES(counter)");
    query.build().execute(pool).await?;
    Ok(())
}

/// Records a pick in the rotation log. `entry` is the engine's queue
/// entry it became, with the engine's start time.
pub async fn record_pick(
    pool: &MySqlPool,
    station_id: u64,
    pick: &heron_rotation::Pick,
    entry: Option<(u64, u64)>,
) -> ApiResult<u64> {
    let explanation = serde_json::to_string(&pick.explanation)
        .map_err(|error| ApiError::Internal(error.to_string()))?;
    let position = pick.position;
    let id = sqlx::query(
        "INSERT INTO rotation_picks
             (station_id, track_id, planned_at, clock_id, slot, hour_start, category_id, step,
              explanation, engine_started_at, entry_id)
         VALUES (?, ?, FROM_UNIXTIME(?), ?, ?, FROM_UNIXTIME(?), ?, ?, ?, ?, ?)",
    )
    .bind(station_id)
    .bind(pick.track)
    .bind(pick.explanation.at_unix_ms as f64 / 1_000.0)
    .bind(position.map(|p| p.clock_id))
    .bind(position.map(|p| p.slot))
    .bind(position.map(|p| p.hour_start_unix_ms as f64 / 1_000.0))
    .bind(pick.explanation.category_id)
    .bind(pick.explanation.step)
    .bind(explanation)
    .bind(entry.map(|(started_at, _)| started_at))
    .bind(entry.map(|(_, entry_id)| entry_id))
    .execute(pool)
    .await?
    .last_insert_id();
    if pick.explanation.step > 0 {
        tracing::info!(
            track = pick.track,
            step = pick.explanation.step,
            relaxed = %pick.explanation.step_description,
            category = ?pick.explanation.slot_category_id,
            "rotation relaxed its rules"
        );
    }
    Ok(id)
}

pub fn router() -> OpenApiRouter<AppState> {
    OpenApiRouter::new()
        .routes(routes!(list_picks))
        .routes(routes!(simulate))
}

/// A track rotation queued, and why.
#[derive(Debug, Serialize, ToSchema)]
pub struct RotationPick {
    pub id: u64,
    /// Missing once the track is deleted.
    pub track_id: Option<u64>,
    pub artist: Option<String>,
    pub title: Option<String>,
    pub planned_at_unix_ms: i64,
    /// When it started; missing until then, or if it never played.
    pub played_at_unix_ms: Option<i64>,
    pub explanation: Explanation,
    /// The tracks its play ratio held back (`explanation.held_by_ratio`).
    pub held_tracks: Vec<TrackLabel>,
}

#[derive(Debug, Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
pub struct PicksQuery {
    /// Picks before this one, for the next page.
    pub before: Option<u64>,
    /// Only this track.
    pub track_id: Option<u64>,
    /// 1 to 200, 50 by default.
    pub limit: Option<u32>,
}

/// The rotation log, most recent first.
#[utoipa::path(get, path = "/rotation/picks", tag = "rotation",
    params(PicksQuery),
    responses((status = 200, body = Vec<RotationPick>), (status = "4XX", body = ErrorBody)))]
async fn list_picks(
    _user: CurrentUser,
    State(state): State<AppState>,
    station: Station,
    Query(query): Query<PicksQuery>,
) -> ApiResult<Json<Vec<RotationPick>>> {
    let limit = query.limit.unwrap_or(50);
    if !(1..=200).contains(&limit) {
        return Err(ApiError::BadRequest("limit is 1 to 200".to_owned()));
    }
    let mut sql = QueryBuilder::new(
        "SELECT p.id, p.track_id, t.artist, t.title,
                CAST(UNIX_TIMESTAMP(p.planned_at) * 1000 AS SIGNED),
                CAST(UNIX_TIMESTAMP(h.started_at) * 1000 AS SIGNED),
                CAST(p.explanation AS CHAR)
         FROM rotation_picks p
         LEFT JOIN tracks t ON t.id = p.track_id
         LEFT JOIN play_history h ON h.id = p.play_id
         WHERE p.station_id = ",
    );
    sql.push_bind(station.id());
    if let Some(before) = query.before {
        sql.push(" AND p.id < ").push_bind(before);
    }
    if let Some(track_id) = query.track_id {
        sql.push(" AND p.track_id = ").push_bind(track_id);
    }
    sql.push(" ORDER BY p.id DESC LIMIT ").push_bind(limit);
    type Row = (
        u64,
        Option<u64>,
        Option<String>,
        Option<String>,
        i64,
        Option<i64>,
        String,
    );
    let rows: Vec<Row> = sql.build_query_as().fetch_all(&state.pool).await?;
    let mut picks = rows
        .into_iter()
        .map(
            |(id, track_id, artist, title, planned, played, explanation)| {
                Ok(RotationPick {
                    id,
                    track_id,
                    artist,
                    title,
                    planned_at_unix_ms: planned,
                    played_at_unix_ms: played,
                    explanation: serde_json::from_str(&explanation)
                        .map_err(|error| ApiError::Internal(format!("pick {id}: {error}")))?,
                    held_tracks: Vec::new(),
                })
            },
        )
        .collect::<ApiResult<Vec<_>>>()?;
    let held: HashSet<u64> = picks
        .iter()
        .flat_map(|pick| &pick.explanation.held_by_ratio)
        .map(|held| held.track_id)
        .collect();
    let labels = track_labels(&state.pool, &held.into_iter().collect::<Vec<_>>()).await?;
    for pick in &mut picks {
        pick.held_tracks = pick
            .explanation
            .held_by_ratio
            .iter()
            .filter_map(|held| labels.iter().find(|label| label.id == held.track_id))
            .cloned()
            .collect();
    }
    Ok(Json(picks))
}

/// The artist and title of `ids` (those that still exist), by ID.
pub(crate) async fn track_labels(pool: &MySqlPool, ids: &[u64]) -> ApiResult<Vec<TrackLabel>> {
    if ids.is_empty() {
        return Ok(Vec::new());
    }
    let mut query = QueryBuilder::new("SELECT id, artist, title FROM tracks WHERE id IN (");
    let mut separated = query.separated(", ");
    for id in ids {
        separated.push_bind(*id);
    }
    query.push(") ORDER BY id");
    let rows: Vec<(u64, Option<String>, Option<String>)> =
        query.build_query_as().fetch_all(pool).await?;
    Ok(rows
        .into_iter()
        .map(|(id, artist, title)| TrackLabel { id, artist, title })
        .collect())
}

#[derive(Debug, Deserialize, ToSchema)]
#[serde(deny_unknown_fields)]
pub struct SimulationRequest {
    /// 1 to 168 (a week, the default).
    pub hours: Option<u32>,
    /// Now by default, after the plays so far.
    pub start_unix_ms: Option<i64>,
    /// To replay a simulation; random by default.
    pub seed: Option<u64>,
    /// Runs this clock at every hour instead of the schedule.
    pub clock_id: Option<u64>,
}

#[derive(Clone, Debug, Serialize, ToSchema)]
pub struct TrackLabel {
    pub id: u64,
    pub artist: Option<String>,
    pub title: Option<String>,
}

#[derive(Debug, Serialize, ToSchema)]
pub struct SimulationReport {
    pub seed: u64,
    pub simulation: Simulation,
    /// The tracks picked.
    pub tracks: Vec<TrackLabel>,
}

/// Generates programming offline, without touching the queue, and checks
/// it: separation as relaxed at each pick's step, restrictions always.
/// Operators and admins.
#[utoipa::path(post, path = "/rotation/simulate", tag = "rotation",
    request_body = SimulationRequest,
    responses((status = 200, body = SimulationReport), (status = "4XX", body = ErrorBody)))]
async fn simulate(
    user: CurrentUser,
    State(state): State<AppState>,
    station: Station,
    Json(request): Json<SimulationRequest>,
) -> ApiResult<Json<SimulationReport>> {
    user.require(Role::Operator)?;
    let hours = request.hours.unwrap_or(168);
    if !(1..=168).contains(&hours) {
        return Err(ApiError::Invalid("hours is 1 to 168".to_owned()));
    }
    let mut library = load_library(&state.pool, station.id()).await?;
    if let Some(clock_id) = request.clock_id {
        if !library.clocks.contains_key(&clock_id) {
            return Err(ApiError::not_found("clock"));
        }
        library.schedule.hours = (1..=7)
            .flat_map(|day| (0..24).map(move |hour| ((day, hour), clock_id)))
            .collect();
        library.schedules.clear();
    }
    let now = now_ms();
    let start = request.start_unix_ms.unwrap_or(now);
    let history = load_history(&state.pool, station.id(), &library, start.min(now)).await?;
    let elsewhere =
        load_elsewhere(&state.pool, &state.stations, station.id(), &library, now).await?;
    let history = history.with_elsewhere(elsewhere);
    let last = last_position(&state.pool, station.id()).await?;
    let seed = request.seed.unwrap_or_else(seed);
    let duration = i64::from(hours) * 3_600_000;
    let simulation = tokio::task::spawn_blocking(move || {
        heron_rotation::simulate(&library, history, last, start, duration, seed)
    })
    .await
    .map_err(|error| ApiError::Internal(error.to_string()))?;
    let ids: Vec<u64> = simulation
        .picks
        .iter()
        .map(|pick| pick.track_id)
        .collect::<HashSet<_>>()
        .into_iter()
        .collect();
    let tracks = track_labels(&state.pool, &ids).await?;
    tracing::info!(
        user = %user.username,
        hours,
        picks = simulation.picks.len(),
        violations = simulation.violations.len(),
        "rotation simulated"
    );
    Ok(Json(SimulationReport {
        seed,
        simulation,
        tracks,
    }))
}

#[cfg(test)]
mod stored_tests {
    use super::*;

    #[test]
    fn an_unreadable_restriction_bans_its_target_at_all_times() {
        let readable = r#"{"kind": "not_after", "category_id": 4}"#;
        assert_eq!(stored_rule(1, readable), Rule::NotAfter { category_id: 4 });
        let never = Rule::Daypart {
            mode: heron_rotation::Mode::Ban,
            days: vec![1, 2, 3, 4, 5, 6, 7],
            start_hour: 0,
            end_hour: 24,
        };
        assert_eq!(stored_rule(2, r#"{"kind": "no_such_rule"}"#), never);
        assert_eq!(stored_rule(3, "not json"), never);
    }
}

#[cfg(test)]
mod planning_tests {
    use super::*;
    use crate::engine::{DeckName, DeckState, QueuedTrack};

    fn entry(entry_id: u64, cue_out_ms: u32, source: PlaySource) -> QueueEntry {
        QueueEntry {
            entry_id,
            track: QueuedTrack {
                track_id: None,
                path: format!("{entry_id}.mp3"),
                title: None,
                artist: None,
                album: None,
                duration_ms: 0,
                cue_in_ms: 0,
                cue_out_ms,
                source,
                no_metadata: false,
                over_intro: false,
                intro_ms: None,
                start_at_unix_ms: None,
                continues: false,
            },
            linked_to: None,
            next_start_ms: None,
        }
    }

    fn state(on_air: QueueEntry, length_ms: u64, queue: Vec<QueueEntry>) -> PlayerState {
        PlayerState {
            paused: false,
            decks: vec![DeckState {
                deck: DeckName::A,
                entry: Some(on_air),
                position_ms: 10_000,
                length_ms,
                on_air: true,
            }],
            cued: None,
            cued_jingle: None,
            pending_jingle: None,
            queue,
            outputs: Vec::new(),
            rendered_ms: 0,
            underruns: 0,
            engine_started_at_unix_ms: 0,
        }
    }

    #[test]
    fn a_fallback_track_of_unknown_length_does_not_push_the_plan_weeks_ahead() {
        // An unanalyzed fallback file on air: the engine says u32::MAX.
        let fallback = entry(1, u32::MAX, PlaySource::Fallback);
        let state = state(
            fallback,
            u64::from(u32::MAX),
            vec![entry(2, 180_000, PlaySource::Rotation)],
        );
        let (planned, at) = planned_starts(&state, 0, None);
        // A usual track's length from where it is, then the queued one.
        assert_eq!(planned[0].1, UNKNOWN_LENGTH_MS - 10_000);
        assert_eq!(at, UNKNOWN_LENGTH_MS - 10_000 + 180_000);
    }

    #[test]
    fn a_cued_fallback_track_gives_way_in_the_plan() {
        let on_air = entry(1, 200_000, PlaySource::Rotation);
        let state = state(
            on_air,
            200_000,
            vec![entry(2, u32::MAX, PlaySource::Fallback)],
        );
        let (planned, at) = planned_starts(&state, 0, None);
        assert!(planned.is_empty());
        assert_eq!(at, 190_000);
        // A track of unknown length in the queue counts as a usual one.
        assert_eq!(
            planned_next_ms(&entry(3, u32::MAX, PlaySource::Manual)),
            UNKNOWN_LENGTH_MS
        );
    }
}
