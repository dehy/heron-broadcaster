// SPDX-License-Identifier: AGPL-3.0-or-later

//! The listeners of HLS outputs. A player reads its playlist every few
//! seconds for as long as it plays: `heron-hls` reports each of those
//! requests, kept here in memory, and the collector reads them once a
//! minute like a stream server's listener list. See `docs/hls.md`.

use std::collections::HashMap;
use std::net::IpAddr;
use std::sync::{Mutex, PoisonError};

use axum::extract::State;
use axum::http::{HeaderMap, StatusCode, header};
use utoipa_axum::router::OpenApiRouter;
use utoipa_axum::routes;

use super::icecast::Client;
use super::sessions::RECONNECT_MS;
use crate::app::AppState;
use crate::error::{ApiError, ApiResult, ErrorBody};

/// A player that read its playlist this recently is listening: three times
/// the longest segment. `heron-hls` itself reports every 10 s.
const LISTENING_MS: i64 = 30_000;
/// Playlist requests come from anyone: they cannot fill the memory.
const MAX_PLAYERS: usize = 200_000;
const USER_AGENT_CHARS: usize = 512;

struct Player {
    folder: String,
    address: String,
    user_agent: String,
    first_ms: i64,
    last_ms: i64,
}

#[derive(Default)]
struct Reports {
    players: HashMap<u64, Player>,
    /// The last report, health checks included, and the first one since
    /// reports last stopped.
    last_ms: i64,
    since_ms: i64,
}

#[derive(Default)]
pub struct HlsListeners(Mutex<Reports>);

/// The folder and session ID of a bitrate's playlist:
/// `/<folder>/64k/live.m3u8?s=<id>`.
fn playlist(uri: &str) -> Option<(&str, Option<&str>)> {
    let (path, query) = uri.split_once('?').unwrap_or((uri, ""));
    let mut parts = path.strip_prefix('/')?.split('/');
    let (folder, bitrate, file) = (parts.next()?, parts.next()?, parts.next()?);
    let known = parts.next().is_none()
        && file == "live.m3u8"
        && bitrate
            .strip_suffix('k')
            .is_some_and(|kbps| !kbps.is_empty() && kbps.bytes().all(|b| b.is_ascii_digit()));
    let session = query
        .split('&')
        .find_map(|pair| pair.strip_prefix("s="))
        .filter(|id| id.len() == 32 && id.bytes().all(|b| b.is_ascii_hexdigit()));
    known.then_some((folder, session))
}

/// Tells players apart: by session ID, or address without one. A player
/// keeps it when it changes bitrate, and network with a session ID.
fn player_id(folder: &str, session: Option<&str>, address: &str, user_agent: &str) -> u64 {
    let hash =
        blake3::hash(format!("{folder}\n{}\n{user_agent}", session.unwrap_or(address)).as_bytes());
    let mut id = [0; 8];
    id.copy_from_slice(&hash.as_bytes()[..8]);
    u64::from_le_bytes(id)
}

impl HlsListeners {
    fn reports(&self) -> std::sync::MutexGuard<'_, Reports> {
        self.0.lock().unwrap_or_else(PoisonError::into_inner)
    }

    /// A request `heron-hls` reports: a playlist's, or its health check.
    pub fn report(&self, uri: &str, address: IpAddr, user_agent: &str, now_ms: i64) {
        let mut reports = self.reports();
        if now_ms - reports.last_ms > LISTENING_MS {
            reports.since_ms = now_ms;
        }
        reports.last_ms = now_ms;
        let Some((folder, session)) = playlist(uri) else {
            return;
        };
        let address = address.to_canonical().to_string();
        let user_agent: String = user_agent.chars().take(USER_AGENT_CHARS).collect();
        let id = player_id(folder, session, &address, &user_agent);
        if let Some(player) = reports.players.get_mut(&id) {
            player.address = address;
            player.last_ms = now_ms;
        } else if reports.players.len() < MAX_PLAYERS {
            reports.players.insert(
                id,
                Player {
                    folder: folder.to_owned(),
                    address,
                    user_agent,
                    first_ms: now_ms,
                    last_ms: now_ms,
                },
            );
        }
    }

    /// Forgets the players gone for good, their addresses with them.
    pub fn forget(&self, now_ms: i64) {
        self.reports()
            .players
            .retain(|_, player| now_ms - player.last_ms <= RECONNECT_MS);
    }

    /// The players listening to an output's folder. `None` when that is not
    /// known: `heron-hls` does not report, or not for long enough to have
    /// heard from every player.
    pub fn listening(&self, folder: &str, now_ms: i64) -> Option<Vec<Client>> {
        let reports = self.reports();
        if now_ms - reports.last_ms > LISTENING_MS || now_ms - reports.since_ms < LISTENING_MS {
            return None;
        }
        Some(
            reports
                .players
                .iter()
                .filter(|(_, p)| p.folder == folder && now_ms - p.last_ms <= LISTENING_MS)
                .map(|(id, player)| Client {
                    id: *id,
                    address: player.address.clone(),
                    user_agent: player.user_agent.clone(),
                    connected_s: u64::try_from((now_ms - player.first_ms) / 1_000).unwrap_or(0),
                })
                .collect(),
        )
    }
}

pub fn router() -> OpenApiRouter<AppState> {
    OpenApiRouter::new().routes(routes!(report))
}

/// A request `heron-hls` served: a playlist's, which counts its listener, or
/// its health check. Only with `HERON_HLS_TOKEN`.
#[utoipa::path(post, path = "/hls/requests", tag = "gateway",
    params(
        ("X-Original-URI" = String, Header, description = "The path and query requested"),
        ("X-Real-IP" = String, Header, description = "The listener's address: never stored"),
    ),
    responses((status = 204), (status = "4XX", body = ErrorBody)))]
async fn report(State(state): State<AppState>, headers: HeaderMap) -> ApiResult<StatusCode> {
    crate::gateway::check_token(&state.hls_token, &headers)?;
    let text = |name| {
        headers
            .get(name)
            .map(|value| String::from_utf8_lossy(value.as_bytes()))
            .unwrap_or_default()
    };
    let address = text("x-real-ip")
        .parse()
        .map_err(|_| ApiError::BadRequest("X-Real-IP is not an address".to_owned()))?;
    state.listeners.hls.report(
        &text("x-original-uri"),
        address,
        &text(header::USER_AGENT.as_str()),
        jiff::Timestamp::now().as_millisecond(),
    );
    Ok(StatusCode::NO_CONTENT)
}

#[cfg(test)]
mod tests {
    use super::*;

    const ID: &str = "0123456789abcdef0123456789abcdef";

    #[test]
    fn playlists_are_recognized() {
        let with_id = format!("/main/64k/live.m3u8?s={ID}");
        assert_eq!(playlist(&with_id), Some(("main", Some(ID))));
        assert_eq!(playlist("/main/64k/live.m3u8?s=x"), Some(("main", None)));
        for other in [
            "/healthz",
            "/main/live.m3u8",
            "/main/k/live.m3u8",
            "/main/64k/1.aac",
            "/a/main/64k/live.m3u8",
        ] {
            assert_eq!(playlist(other), None, "{other}");
        }
    }

    #[test]
    fn players_are_told_apart() {
        let hls = HlsListeners::default();
        let (home, mobile): (IpAddr, IpAddr) = (
            "192.0.2.1".parse().unwrap(),
            "198.51.100.1".parse().unwrap(),
        );
        assert!(hls.listening("main", 0).is_none(), "no report yet");
        hls.report("/healthz", home, "Wget", 100_000);
        assert!(hls.listening("main", 110_000).is_none(), "just started");
        // One player, changing bitrate, then network.
        hls.report(&format!("/main/128k/live.m3u8?s={ID}"), home, "A", 110_000);
        hls.report(&format!("/main/64k/live.m3u8?s={ID}"), mobile, "A", 130_000);
        // No session ID: one player per address and player.
        hls.report("/main/64k/live.m3u8", home, "A", 131_000);
        hls.report("/main/64k/live.m3u8", home, "B", 131_000);
        hls.report("/main/64k/live.m3u8", home, "B", 132_000);
        hls.report("/other/64k/live.m3u8", home, "A", 132_000);
        let mut main = hls.listening("main", 135_000).unwrap();
        main.sort_by_key(|client| std::cmp::Reverse(client.connected_s));
        assert_eq!(main.len(), 3);
        assert_eq!(
            (main[0].address.as_str(), main[0].connected_s),
            ("198.51.100.1", 25)
        );
        // Gone, while heron-hls goes on; then heron-hls gone too.
        hls.report("/healthz", home, "Wget", 160_000);
        hls.report("/healthz", home, "Wget", 170_000);
        assert_eq!(hls.listening("main", 170_000), Some(Vec::new()));
        assert!(hls.listening("main", 201_000).is_none());
        hls.forget(300_000);
        assert!(hls.reports().players.is_empty());
    }
}
