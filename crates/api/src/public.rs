// SPDX-License-Identifier: AGPL-3.0-or-later

//! Public now-playing, queue and history (`/api/v1/public/…`), for station
//! websites, apps and displays: no sign-in, any origin (CORS), the music
//! only (decks A and B, not the FX player, and not tracks whose category
//! type sends no metadata, such as jingles), without IDs or paths.

use std::collections::HashSet;
use std::time::SystemTime;

use axum::Json;
use axum::extract::{Query, State};
use axum::http::{Method, header};
use serde::{Deserialize, Serialize};
use tower_http::cors::{Any, CorsLayer};
use utoipa::{IntoParams, ToSchema};
use utoipa_axum::router::OpenApiRouter;
use utoipa_axum::routes;

use crate::app::AppState;
use crate::engine::{DeckName, PlayerState, unix_ms};
use crate::error::{ApiError, ApiResult, ErrorBody};
use crate::settings::{self, StationSettings};
use crate::stations::Station;

/// What plays on air.
#[derive(Clone, Debug, PartialEq, Serialize, ToSchema)]
pub struct PublicTrack {
    pub artist: Option<String>,
    pub title: Option<String>,
    pub album: Option<String>,
    /// Its cover, else the station's logo (docs/api.md#public-endpoints).
    pub cover_url: Option<String>,
    /// Whether that cover is a sexual or violent image, to blur or hide
    /// (docs/library.md#nsfw-covers).
    pub cover_nsfw: bool,
    /// Its MusicBrainz identifiers; `null` when it has none.
    pub musicbrainz: Option<crate::musicbrainz_ids::MusicBrainzIds>,
    /// Marked as new by the station (docs/api.md#new-tracks).
    pub new: bool,
    pub started_at_unix_ms: u64,
    /// From the cue-in to the cue-out.
    pub duration_ms: u64,
    pub position_ms: u64,
    /// The accepted dedication it plays for
    /// (`docs/listener-interaction.md#dedications`).
    pub dedication: Option<crate::dedications::OnAirDedication>,
    /// The match it won (`docs/listener-interaction.md#match`).
    #[serde(rename = "match")]
    pub chosen: Option<crate::matches::OnAirMatch>,
}

#[derive(Clone, Debug, PartialEq, Serialize, ToSchema)]
pub struct NowPlaying {
    /// Missing while nothing plays or the engine is unreachable.
    pub now: Option<PublicTrack>,
    /// To tell how far the track has gone since.
    pub server_time_unix_ms: u64,
}

/// One play.
#[derive(Clone, Debug, Serialize, ToSchema, sqlx::FromRow)]
pub struct PublicPlay {
    #[serde(skip)]
    pub track_id: Option<u64>,
    pub artist: Option<String>,
    pub title: Option<String>,
    pub album: Option<String>,
    /// Its cover, else the station's logo.
    #[sqlx(skip)]
    pub cover_url: Option<String>,
    /// Whether that cover is a sexual or violent image, to blur or hide
    /// (docs/library.md#nsfw-covers).
    #[sqlx(skip)]
    pub cover_nsfw: bool,
    /// Its MusicBrainz identifiers; `null` when it has none.
    #[sqlx(skip)]
    pub musicbrainz: Option<crate::musicbrainz_ids::MusicBrainzIds>,
    /// Marked as new by the station, now.
    pub new: bool,
    pub started_at_unix_ms: i64,
    /// Missing while the track plays.
    pub ended_at_unix_ms: Option<i64>,
}

/// A track waiting in the queue.
#[derive(Clone, Debug, PartialEq, Serialize, ToSchema)]
pub struct UpcomingTrack {
    /// 0 for the next one.
    pub position: u32,
    #[serde(skip)]
    pub track_id: Option<u64>,
    pub artist: Option<String>,
    pub title: Option<String>,
    pub album: Option<String>,
    /// Its cover, else the station's logo; filled by [`fill_details`].
    pub cover_url: Option<String>,
    /// Whether that cover is a sexual or violent image, to blur or hide
    /// (docs/library.md#nsfw-covers); filled by [`fill_details`].
    pub cover_nsfw: bool,
    /// Its MusicBrainz identifiers, filled by [`fill_details`]; `null` when
    /// it has none.
    pub musicbrainz: Option<crate::musicbrainz_ids::MusicBrainzIds>,
    /// Marked as new by the station, filled by [`fill_details`].
    pub new: bool,
    /// From the cue-in to the cue-out.
    pub duration_ms: u64,
    /// When it should start, crossfades included, as the Queue page shows it.
    pub planned_start_unix_ms: u64,
}

#[derive(Clone, Debug, PartialEq, Serialize, ToSchema)]
pub struct PublicQueue {
    /// In airing order; empty while the engine is unreachable.
    pub upcoming: Vec<UpcomingTrack>,
    pub server_time_unix_ms: u64,
}

/// The most upcoming tracks sent or shown.
pub const MAX_UPCOMING: usize = 10;
/// The most plays shown.
pub const MAX_HISTORY: u32 = 50;

/// The tracks waiting, in airing order: the music only (no tracks that send
/// no metadata), at most [`MAX_UPCOMING`], with their planned start. Each
/// comes with its queue entry ID, to tell a change.
pub fn upcoming(player: &PlayerState, now_ms: u64) -> Vec<(u64, UpcomingTrack)> {
    let now = i64::try_from(now_ms).unwrap_or(i64::MAX);
    let (planned, _) = crate::rotation::planned_starts(player, now, None);
    planned
        .into_iter()
        .filter(|(entry, _)| !entry.track.no_metadata)
        .take(MAX_UPCOMING)
        .enumerate()
        .map(|(position, (entry, at))| {
            let track = &entry.track;
            (
                entry.entry_id,
                UpcomingTrack {
                    position: position as u32,
                    track_id: track.track_id,
                    artist: track.artist.clone(),
                    title: track.title.clone(),
                    album: track.album.clone(),
                    cover_url: None,
                    cover_nsfw: false,
                    musicbrainz: None,
                    new: false,
                    duration_ms: u64::try_from(crate::rotation::planned_length_ms(entry))
                        .unwrap_or(0),
                    planned_start_unix_ms: u64::try_from(at).unwrap_or(0),
                },
            )
        })
        .collect()
}

/// Gives upcoming tracks their cover addresses, MusicBrainz identifiers
/// and new flags. Without them when the database cannot be read: the list
/// matters more.
pub async fn fill_details(pool: &sqlx::MySqlPool, station_id: u64, tracks: &mut [UpcomingTrack]) {
    let ids: Vec<u64> = tracks.iter().filter_map(|track| track.track_id).collect();
    match crate::covers::PublicCovers::load(pool, station_id, &ids).await {
        Ok(covers) => {
            for track in tracks.iter_mut() {
                track.cover_url = covers.url(track.track_id);
                track.cover_nsfw = covers.nsfw(track.track_id);
            }
        }
        Err(error) => tracing::warn!(%error, "cannot read the covers"),
    }
    match crate::musicbrainz_ids::load(pool, &ids).await {
        Ok(found) => {
            for track in tracks.iter_mut() {
                track.musicbrainz = track.track_id.and_then(|id| found.get(&id).cloned());
            }
        }
        Err(error) => tracing::warn!(%error, "cannot read the MusicBrainz identifiers"),
    }
    match new_tracks(pool, &ids).await {
        Ok(new) => {
            for track in tracks {
                track.new = track.track_id.is_some_and(|id| new.contains(&id));
            }
        }
        Err(error) => tracing::warn!(%error, "cannot read the new tracks"),
    }
}

/// Which of these tracks are new tracks (docs/api.md#new-tracks).
pub async fn new_tracks(
    pool: &sqlx::MySqlPool,
    track_ids: &[u64],
) -> Result<HashSet<u64>, sqlx::Error> {
    if track_ids.is_empty() {
        return Ok(HashSet::new());
    }
    let mut query = sqlx::QueryBuilder::new(
        "SELECT track_id FROM track_programming WHERE is_new AND track_id IN (",
    );
    let mut separated = query.separated(", ");
    for id in track_ids {
        separated.push_bind(*id);
    }
    query.push(")");
    Ok(query
        .build_query_scalar()
        .fetch_all(pool)
        .await?
        .into_iter()
        .collect())
}

/// Whether a track is a new track; `false` when the database cannot be
/// read: what plays matters more.
pub async fn is_new(pool: &sqlx::MySqlPool, track_id: Option<u64>) -> bool {
    let Some(id) = track_id else {
        return false;
    };
    match new_tracks(pool, &[id]).await {
        Ok(new) => new.contains(&id),
        Err(error) => {
            tracing::warn!(%error, "cannot read the new tracks");
            false
        }
    }
}

#[derive(Debug, Deserialize, IntoParams)]
#[into_params(parameter_in = Query)]
pub struct PublicHistoryQuery {
    /// Plays started before this time (Unix ms), for the next page.
    pub before: Option<i64>,
    /// 1 to 50, 20 by default.
    pub limit: Option<u32>,
}

pub fn router() -> OpenApiRouter<AppState> {
    OpenApiRouter::new()
        .routes(routes!(now_playing))
        .routes(routes!(public_history))
        .routes(routes!(public_queue))
        .merge(crate::covers::public_router())
        .layer(
            CorsLayer::new()
                .allow_origin(Any)
                .allow_methods([Method::GET]),
        )
}

/// Tracks of these categories send no metadata (jingles, ads).
const NO_METADATA: &str = "(EXISTS (SELECT 1 FROM track_categories tc
        JOIN categories c ON c.id = tc.category_id
        JOIN category_types ct ON ct.id = c.type_id
        WHERE tc.track_id = h.track_id AND NOT ct.sends_metadata)
    OR EXISTS (SELECT 1 FROM medleys md WHERE md.track_id = h.track_id))";

/// The track on air; while a track that sends no metadata (a jingle) is on
/// air, the last one that does. No sign-in needed; any website may read it.
#[utoipa::path(get, path = "/public/now-playing", tag = "public", security(()),
    responses((status = 200, body = NowPlaying)))]
async fn now_playing(
    State(state): State<AppState>,
    station: Station,
) -> ([(header::HeaderName, &'static str); 1], Json<NowPlaying>) {
    (
        [(header::CACHE_CONTROL, "public, max-age=5")],
        Json(now_playing_of(&state, &station).await),
    )
}

/// What `GET /public/now-playing` answers, for the gateway's state too.
pub async fn now_playing_of(state: &AppState, station: &Station) -> NowPlaying {
    let now = unix_ms(SystemTime::now());
    let mut jingle = false;
    let mut track_id = None;
    let track = station.engine.state().borrow().as_ref().and_then(|player| {
        player
            .decks
            .iter()
            .filter(|deck| deck.deck != DeckName::Fx && deck.on_air)
            .find_map(|deck| {
                let track = &deck.entry.as_ref()?.track;
                if track.no_metadata {
                    jingle = true;
                    return None;
                }
                track_id = track.track_id;
                Some(PublicTrack {
                    artist: track.artist.clone(),
                    title: track.title.clone(),
                    album: track.album.clone(),
                    cover_url: None,
                    cover_nsfw: false,
                    musicbrainz: None,
                    new: false,
                    started_at_unix_ms: now.saturating_sub(deck.position_ms),
                    duration_ms: deck.length_ms,
                    position_ms: deck.position_ms,
                    dedication: None,
                    chosen: None,
                })
            })
    });
    let player = station.engine.state().borrow().clone();
    let track = match (track, player) {
        (Some(mut track), Some(player)) => {
            match crate::dedications::on_air(&state.pool, station.id(), &player).await {
                Ok(dedication) => track.dedication = dedication,
                Err(error) => tracing::warn!(%error, "cannot read the dedication"),
            }
            match crate::matches::on_air_winner(&state.pool, station.id(), &player).await {
                Ok(chosen) => track.chosen = chosen,
                Err(error) => tracing::warn!(%error, "cannot read the match"),
            }
            Some(track)
        }
        (track, _) => track,
    };
    let mut track = match track {
        Some(track) => Some(track),
        None if jingle => match last_song(state, station, now).await {
            Ok(Some((id, track))) => {
                track_id = id;
                Some(track)
            }
            Ok(None) => None,
            Err(error) => {
                tracing::warn!(%error, "cannot read the last song");
                None
            }
        },
        None => None,
    };
    if let Some(track) = &mut track {
        let ids: Vec<u64> = track_id.into_iter().collect();
        match crate::covers::PublicCovers::load(&state.pool, station.id(), &ids).await {
            Ok(covers) => {
                track.cover_url = covers.url(track_id);
                track.cover_nsfw = covers.nsfw(track_id);
            }
            Err(error) => tracing::warn!(%error, "cannot read the cover"),
        }
        track.musicbrainz = crate::musicbrainz_ids::of(&state.pool, track_id).await;
        track.new = is_new(&state.pool, track_id).await;
    }
    NowPlaying {
        now: track,
        server_time_unix_ms: now,
    }
}

/// What comes next, in airing order: the music only (no FX player, no
/// tracks that send no metadata), at most the station's `public_next`. No
/// sign-in needed; any website may read it.
#[utoipa::path(get, path = "/public/queue", tag = "public", security(()),
    responses((status = 200, body = PublicQueue), (status = "5XX", body = ErrorBody)))]
async fn public_queue(
    State(state): State<AppState>,
    station: Station,
) -> ApiResult<([(header::HeaderName, &'static str); 1], Json<PublicQueue>)> {
    let settings: StationSettings =
        settings::load_for(&state.pool, station.id(), StationSettings::SETTINGS_NAME).await?;
    let now = unix_ms(SystemTime::now());
    let mut upcoming: Vec<UpcomingTrack> = station
        .engine
        .state()
        .borrow()
        .as_ref()
        .map(|player| {
            upcoming(player, now)
                .into_iter()
                .take(usize::from(settings.public_next))
                .map(|(_, track)| track)
                .collect()
        })
        .unwrap_or_default();
    fill_details(&state.pool, station.id(), &mut upcoming).await;
    Ok((
        [(header::CACHE_CONTROL, "public, max-age=5")],
        Json(PublicQueue {
            upcoming,
            server_time_unix_ms: now,
        }),
    ))
}

/// What was played, most recent first, the FX player and tracks that send no
/// metadata (jingles) left out: the station's `public_previous` latest plays,
/// which `before` does not go past. No sign-in needed; any website may read it.
#[utoipa::path(get, path = "/public/history", tag = "public", security(()),
    params(PublicHistoryQuery),
    responses((status = 200, body = Vec<PublicPlay>), (status = "4XX", body = ErrorBody)))]
async fn public_history(
    State(state): State<AppState>,
    station: Station,
    Query(query): Query<PublicHistoryQuery>,
) -> ApiResult<(
    [(header::HeaderName, &'static str); 1],
    Json<Vec<PublicPlay>>,
)> {
    let limit = query.limit.unwrap_or(20);
    if !(1..=MAX_HISTORY).contains(&limit) {
        return Err(ApiError::BadRequest(format!("limit is 1 to {MAX_HISTORY}")));
    }
    let settings: StationSettings =
        settings::load_for(&state.pool, station.id(), StationSettings::SETTINGS_NAME).await?;
    let mut sql = sqlx::QueryBuilder::new(
        "SELECT h.track_id, COALESCE(h.artist, t.artist) AS artist,
                COALESCE(h.title, t.title) AS title, t.album,
                COALESCE(p.is_new, FALSE) AS new,
                CAST(UNIX_TIMESTAMP(h.started_at) * 1000 AS SIGNED) AS started_at_unix_ms,
                CAST(UNIX_TIMESTAMP(h.ended_at) * 1000 AS SIGNED) AS ended_at_unix_ms
         FROM play_history h LEFT JOIN tracks t ON t.id = h.track_id
              LEFT JOIN track_programming p ON p.track_id = h.track_id
         WHERE h.deck <> 'fx' AND h.station_id = ",
    );
    sql.push_bind(station.id())
        .push(" AND NOT ")
        .push(NO_METADATA);
    sql.push(" ORDER BY h.started_at DESC, h.id DESC LIMIT ")
        .push_bind(settings.public_previous);
    let mut plays: Vec<PublicPlay> = sql.build_query_as().fetch_all(&state.pool).await?;
    if let Some(before) = query.before {
        plays.retain(|play| play.started_at_unix_ms < before);
    }
    plays.truncate(limit as usize);
    let ids: Vec<u64> = plays.iter().filter_map(|play| play.track_id).collect();
    let covers = crate::covers::PublicCovers::load(&state.pool, station.id(), &ids).await?;
    let found = crate::musicbrainz_ids::load(&state.pool, &ids).await?;
    for play in &mut plays {
        play.cover_url = covers.url(play.track_id);
        play.cover_nsfw = covers.nsfw(play.track_id);
        play.musicbrainz = play.track_id.and_then(|id| found.get(&id).cloned());
    }
    Ok(([(header::CACHE_CONTROL, "public, max-age=15")], Json(plays)))
}

/// The last song (a track that sends metadata) that played on the decks,
/// shown while a jingle plays, with its track. Its position may be past
/// its end: it ended.
async fn last_song(
    state: &AppState,
    station: &Station,
    now: u64,
) -> ApiResult<Option<(Option<u64>, PublicTrack)>> {
    type Row = (
        Option<u64>,
        Option<String>,
        Option<String>,
        Option<String>,
        i64,
        Option<u32>,
    );
    let row: Option<Row> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "SELECT h.track_id, COALESCE(h.artist, t.artist), COALESCE(h.title, t.title), t.album,
                    CAST(UNIX_TIMESTAMP(h.started_at) * 1000 AS SIGNED), t.duration_ms
             FROM play_history h LEFT JOIN tracks t ON t.id = h.track_id
             WHERE h.deck <> 'fx' AND h.station_id = ? AND NOT {NO_METADATA}
             ORDER BY h.started_at DESC, h.id DESC LIMIT 1"
    )))
    .bind(station.id())
    .fetch_optional(&state.pool)
    .await?;
    Ok(
        row.map(|(track_id, artist, title, album, started, duration_ms)| {
            let started = u64::try_from(started).unwrap_or(0);
            let track = PublicTrack {
                artist,
                title,
                album,
                cover_url: None,
                cover_nsfw: false,
                musicbrainz: None,
                new: false,
                started_at_unix_ms: started,
                duration_ms: u64::from(duration_ms.unwrap_or(0)),
                position_ms: now.saturating_sub(started),
                dedication: None,
                chosen: None,
            };
            (track_id, track)
        }),
    )
}

#[cfg(test)]
mod tests {
    use heron_core::PlaySource;

    use super::*;
    use crate::engine::{DeckState, QueueEntry, QueuedTrack};

    fn entry(entry_id: u64, title: &str, no_metadata: bool) -> QueueEntry {
        QueueEntry {
            entry_id,
            track: QueuedTrack {
                track_id: Some(entry_id),
                path: format!("{title}.mp3"),
                title: Some(title.to_owned()),
                artist: Some("Artist".to_owned()),
                album: None,
                duration_ms: 200_000,
                cue_in_ms: 1_000,
                cue_out_ms: 181_000,
                source: PlaySource::Rotation,
                no_metadata,
                over_intro: false,
                intro_ms: None,
                start_at_unix_ms: None,
                continues: false,
            },
            linked_to: None,
            next_start_ms: None,
        }
    }

    #[test]
    fn the_upcoming_music_comes_in_airing_order_with_its_planned_start() {
        let mut queue: Vec<QueueEntry> = (3..20)
            .map(|id| entry(id, &format!("Song {id}"), false))
            .collect();
        queue.insert(0, entry(2, "Jingle", true));
        let player = PlayerState {
            paused: false,
            decks: vec![DeckState {
                deck: DeckName::A,
                entry: Some(entry(1, "On air", false)),
                position_ms: 100_000,
                length_ms: 180_000,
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
        };
        let upcoming = upcoming(&player, 1_000_000);
        assert_eq!(upcoming.len(), MAX_UPCOMING);
        // The jingle is left out; positions count the music only.
        let (id, first) = &upcoming[0];
        assert_eq!(
            (*id, first.position, first.title.as_deref()),
            (3, 0, Some("Song 3"))
        );
        assert_eq!(first.duration_ms, 180_000);
        // After what the deck still plays, and the jingle before it.
        assert_eq!(first.planned_start_unix_ms, 1_000_000 + 80_000 + 180_000);
        assert_eq!(
            upcoming[1].1.planned_start_unix_ms,
            first.planned_start_unix_ms + 180_000
        );
    }
}
