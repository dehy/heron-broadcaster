// SPDX-License-Identifier: AGPL-3.0-or-later

//! The HLS output: segments and rolling playlists in one or more bitrates,
//! in a folder a web server serves. See `docs/hls.md`.
//!
//! Every bitrate is cut at the same positions of the master bus, so players
//! can go from one to another between two segments. The encoders share a
//! frame grid ([`GRID`]): each ADTS frame is known by its position there.

use std::collections::VecDeque;
use std::fmt::Write as _;
use std::path::{Path, PathBuf};
use std::sync::Arc;
use std::sync::atomic::Ordering;
use std::time::{Duration, SystemTime};

use bytes::Bytes;
use heron_core::{EncoderKind, EncoderProfile};
use serde::{Deserialize, Serialize};
use tokio::sync::{broadcast, mpsc, watch};

use crate::ConfigError;
use crate::encoder::{Encoded, INPUT_RATE};
use crate::pipeline::GRID;
use crate::sink::{NowPlaying, OutputState, OutputStatus, ReleaseRequest, SinkError, backoff};

/// What an output has written, to go on after a restart. Hidden: the web
/// server serves playlists and segments only.
const STATE_FILE: &str = ".state.json";
/// Shortest segment a title change makes, in frames (about 1 s).
const MIN_SEGMENT: u64 = 47 * GRID;
/// How far behind the first bitrate the others may be: they encode the same
/// audio at the same time.
const LATE: Duration = Duration::from_secs(2);

/// Settings of an HLS output (`outputs.config`).
#[derive(Clone, Debug, PartialEq, Eq, Deserialize)]
#[serde(deny_unknown_fields)]
pub struct HlsConfig {
    /// Its folder under `HERON_HLS_DIR`.
    pub folder: String,
    /// Longest segment, in seconds.
    #[serde(default = "default_segment_s")]
    pub segment_s: u32,
    /// Segments in the playlists.
    #[serde(default = "default_playlist_segments")]
    pub playlist_segments: usize,
}

fn default_segment_s() -> u32 {
    6
}

fn default_playlist_segments() -> usize {
    10
}

impl HlsConfig {
    pub fn parse(output: &str, config: &serde_json::Value) -> Result<Self, ConfigError> {
        let invalid = |reason: String| ConfigError::Output {
            output: output.to_owned(),
            reason,
        };
        let config: Self = serde_json::from_value(config.clone())
            .map_err(|error| invalid(format!("invalid HLS settings: {error}")))?;
        // It becomes a path, and its files are deleted.
        if !(1..=64).contains(&config.folder.len())
            || !config
                .folder
                .bytes()
                .all(|c| c.is_ascii_lowercase() || c.is_ascii_digit() || c == b'-')
        {
            return Err(invalid(format!(
                "the folder must be 1 to 64 lowercase letters, digits or - (got {:?})",
                config.folder
            )));
        }
        if !(2..=10).contains(&config.segment_s) {
            return Err(invalid("segments last 2 to 10 seconds".to_owned()));
        }
        if !(3..=60).contains(&config.playlist_segments) {
            return Err(invalid("a playlist has 3 to 60 segments".to_owned()));
        }
        Ok(config)
    }

    /// Frames in a full segment.
    fn segment_frames(&self) -> u64 {
        u64::from(self.segment_s) * u64::from(INPUT_RATE) / GRID * GRID
    }
}

/// Checks the encoder profiles of an HLS output: players change bitrate
/// between them, so all but the bitrate must be the same.
pub fn check_profiles(output: &str, profiles: &[&EncoderProfile]) -> Result<(), ConfigError> {
    let invalid = |reason: String| {
        Err(ConfigError::Output {
            output: output.to_owned(),
            reason,
        })
    };
    let mut bitrates = std::collections::HashSet::new();
    for profile in profiles {
        if profile.encoder != EncoderKind::Aac || profile.sample_rate != INPUT_RATE {
            return invalid(format!(
                "HLS needs built-in AAC-LC profiles at 48 kHz ({:?} is not one)",
                profile.name
            ));
        }
        if profile.channels != profiles[0].channels {
            return invalid("the profiles of an HLS output need the same channels".to_owned());
        }
        if !bitrates.insert(profile.bitrate_kbps) {
            return invalid("two profiles of an HLS output have the same bitrate".to_owned());
        }
    }
    Ok(())
}

/// One bitrate of the output.
pub struct Source {
    pub kbps: u16,
    pub audio: broadcast::Sender<Encoded>,
}

/// A title, from when it is heard.
#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
struct Title {
    since_ms: i64,
    artist: Option<String>,
    title: Option<String>,
}

#[derive(Clone, Debug, PartialEq, Eq, Serialize, Deserialize)]
struct Segment {
    number: u64,
    /// Master bus frames it lasts.
    frames: u64,
    /// When it starts (Unix time).
    start_ms: i64,
    /// Whether it does not follow the segment before.
    discontinuity: bool,
    title: Option<Title>,
}

#[derive(Debug, PartialEq, Eq, Serialize, Deserialize)]
struct State {
    segment_s: u32,
    bitrates: Vec<u16>,
    next: u64,
    /// Discontinuities among the segments already deleted.
    past_discontinuities: u64,
    /// The playlist's, and before them as many that left it: a slow player
    /// may still be reading those.
    segments: VecDeque<Segment>,
}

fn frames_ms(frames: u64) -> i64 {
    i64::try_from(frames * 1_000 / u64::from(INPUT_RATE)).unwrap_or(i64::MAX)
}

fn now_ms() -> i64 {
    SystemTime::now()
        .duration_since(SystemTime::UNIX_EPOCH)
        .ok()
        .and_then(|since| i64::try_from(since.as_millis()).ok())
        .unwrap_or(0)
}

/// The output's folder. Its calls block: run them off the async threads.
struct Folder {
    dir: PathBuf,
    playlist_segments: usize,
    state: State,
}

impl Folder {
    /// Opens the folder, going on with what an earlier engine or a changed
    /// output left there when it can follow it.
    fn open(dir: PathBuf, config: &HlsConfig, bitrates: &[u16]) -> std::io::Result<Self> {
        std::fs::create_dir_all(&dir)?;
        let saved = match std::fs::read(dir.join(STATE_FILE)) {
            Ok(json) => serde_json::from_slice::<State>(&json).ok(),
            Err(error) if error.kind() == std::io::ErrorKind::NotFound => None,
            Err(error) => return Err(error),
        };
        let now = now_ms();
        // The Unix time is past every number used before: there is less
        // than one segment a second.
        let mut state = saved.unwrap_or_else(|| State {
            segment_s: config.segment_s,
            bitrates: bitrates.to_vec(),
            next: u64::try_from(now / 1_000).unwrap_or(0),
            past_discontinuities: 0,
            segments: VecDeque::new(),
        });
        let window_ms = i64::from(config.segment_s) * 1_000 * config.playlist_segments as i64;
        let recent = state
            .segments
            .back()
            .is_some_and(|last| last.start_ms + frames_ms(last.frames) + window_ms >= now);
        if !recent || state.segment_s != config.segment_s || state.bitrates != bitrates {
            // Nothing a player could go on from.
            state.past_discontinuities +=
                state.segments.iter().filter(|s| s.discontinuity).count() as u64;
            state.segments.clear();
            state.segment_s = config.segment_s;
            state.bitrates = bitrates.to_vec();
        }
        let folder = Self {
            dir,
            playlist_segments: config.playlist_segments,
            state,
        };
        folder.clean()?;
        for bitrate in bitrates {
            std::fs::create_dir_all(folder.dir.join(format!("{bitrate}k")))?;
        }
        folder.write_multivariant()?;
        if !folder.state.segments.is_empty() {
            folder.write_playlists()?;
        }
        Ok(folder)
    }

    /// Deletes what the state does not know: other bitrates, and segments
    /// left by an engine that stopped at the wrong time.
    fn clean(&self) -> std::io::Result<()> {
        for entry in std::fs::read_dir(&self.dir)? {
            let path = entry?.path();
            let name = path.file_name().and_then(|n| n.to_str()).unwrap_or("");
            if name.starts_with("live-") && name.ends_with("k.m3u8") {
                std::fs::remove_file(&path)?;
                continue;
            }
            let Some(kbps) = name.strip_suffix('k').and_then(|n| n.parse::<u16>().ok()) else {
                continue;
            };
            if !self.state.bitrates.contains(&kbps) {
                std::fs::remove_dir_all(&path)?;
                continue;
            }
            for entry in std::fs::read_dir(&path)? {
                let path = entry?.path();
                let number = path
                    .file_name()
                    .and_then(|n| n.to_str())
                    .and_then(|n| n.strip_suffix(".aac"))
                    .and_then(|n| n.parse::<u64>().ok());
                if let Some(number) = number
                    && !self.state.segments.iter().any(|s| s.number == number)
                {
                    std::fs::remove_file(&path)?;
                }
            }
        }
        Ok(())
    }

    /// Written aside then renamed: a player never reads half a file.
    fn write(&self, name: &str, data: &[u8]) -> std::io::Result<()> {
        let aside = self.dir.join(format!("{name}.tmp"));
        std::fs::write(&aside, data)?;
        std::fs::rename(&aside, self.dir.join(name))
    }

    /// `live.m3u8` with every bitrate, and one limited to each lower one.
    fn write_multivariant(&self) -> std::io::Result<()> {
        // The best first: players start with the first one.
        let mut bitrates = self.state.bitrates.clone();
        bitrates.sort_unstable_by(|a, b| b.cmp(a));
        for (index, limit) in bitrates.iter().enumerate() {
            let mut playlist = "#EXTM3U\n#EXT-X-VERSION:3\n".to_owned();
            for kbps in &bitrates[index..] {
                // The frame headers and the encoder's peaks, on top.
                let peak = u32::from(*kbps) * 1_200;
                let _ = write!(
                    playlist,
                    "#EXT-X-STREAM-INF:BANDWIDTH={peak},CODECS=\"mp4a.40.2\"\n{kbps}k/live.m3u8\n"
                );
            }
            let name = if index == 0 {
                "live.m3u8".to_owned()
            } else {
                format!("live-{limit}k.m3u8")
            };
            self.write(&name, playlist.as_bytes())?;
        }
        Ok(())
    }

    /// The playlist, the same for every bitrate.
    fn playlist(&self) -> String {
        let segments = &self.state.segments;
        let hidden = segments.len().saturating_sub(self.playlist_segments);
        let past = self.state.past_discontinuities
            + segments
                .iter()
                .take(hidden)
                .filter(|s| s.discontinuity)
                .count() as u64;
        let first = segments.get(hidden).map_or(self.state.next, |s| s.number);
        let mut text = format!(
            "#EXTM3U\n#EXT-X-VERSION:3\n#EXT-X-TARGETDURATION:{}\n#EXT-X-MEDIA-SEQUENCE:{first}\n#EXT-X-DISCONTINUITY-SEQUENCE:{past}\n",
            self.state.segment_s
        );
        let mut last = None;
        for title in segments
            .iter()
            .skip(hidden)
            .filter_map(|s| s.title.as_ref())
        {
            if last == Some(title) {
                continue;
            }
            last = Some(title);
            let _ = write!(
                text,
                "#EXT-X-DATERANGE:ID=\"track-{}\",CLASS=\"track\",START-DATE=\"{}\",END-ON-NEXT=YES",
                title.since_ms,
                date(title.since_ms)
            );
            for (name, value) in [("X-TITLE", &title.title), ("X-ARTIST", &title.artist)] {
                if let Some(value) = value {
                    let _ = write!(text, ",{name}=\"{}\"", quoted(value));
                }
            }
            text.push('\n');
        }
        for segment in segments.iter().skip(hidden) {
            if segment.discontinuity {
                text.push_str("#EXT-X-DISCONTINUITY\n");
            }
            let _ = write!(
                text,
                "#EXT-X-PROGRAM-DATE-TIME:{}\n#EXTINF:{:.5},\n{}.aac\n",
                date(segment.start_ms),
                segment.frames as f64 / f64::from(INPUT_RATE),
                segment.number
            );
        }
        text
    }

    fn write_playlists(&self) -> std::io::Result<()> {
        let playlist = self.playlist();
        for bitrate in &self.state.bitrates {
            self.write(&format!("{bitrate}k/live.m3u8"), playlist.as_bytes())?;
        }
        Ok(())
    }

    /// Adds a segment: `audio` has each bitrate's frames, in the order of
    /// the state's.
    fn push(&mut self, cut: &Cut) -> std::io::Result<()> {
        let number = self.state.next;
        let tag = id3(cut.position, cut.title.as_ref());
        for (bitrate, audio) in self.state.bitrates.iter().zip(&cut.audio) {
            let data = [tag.as_slice(), audio].concat();
            self.write(&format!("{bitrate}k/{number}.aac"), &data)?;
        }
        self.state.next += 1;
        self.state.segments.push_back(Segment {
            number,
            frames: cut.frames,
            start_ms: cut.start_ms,
            discontinuity: cut.discontinuity,
            title: cut.title.clone(),
        });
        let mut expired = Vec::new();
        while self.state.segments.len() > 2 * self.playlist_segments {
            if let Some(segment) = self.state.segments.pop_front() {
                self.state.past_discontinuities += u64::from(segment.discontinuity);
                expired.push(segment.number);
            }
        }
        // Before the playlists: a number a player has seen is never reused.
        self.write(
            STATE_FILE,
            &serde_json::to_vec(&self.state).map_err(std::io::Error::other)?,
        )?;
        self.write_playlists()?;
        for number in expired {
            for bitrate in &self.state.bitrates {
                let path = self.dir.join(format!("{bitrate}k/{number}.aac"));
                if let Err(error) = std::fs::remove_file(&path)
                    && error.kind() != std::io::ErrorKind::NotFound
                {
                    return Err(error);
                }
            }
        }
        Ok(())
    }
}

/// Deletes an output's folder once `task` has stopped writing to it.
pub async fn remove(dir: PathBuf, task: tokio::task::JoinHandle<()>) {
    let _ = task.await;
    let removed = tokio::task::spawn_blocking(move || {
        // Only a folder an HLS output made.
        if dir.join(STATE_FILE).exists()
            && let Err(error) = std::fs::remove_dir_all(&dir)
        {
            tracing::warn!(dir = %dir.display(), %error, "cannot delete the HLS files");
        }
    });
    let _ = removed.await;
}

fn date(ms: i64) -> String {
    jiff::Timestamp::from_millisecond(ms)
        .map(|time| format!("{time:.3}"))
        .unwrap_or_default()
}

/// A quoted string of a playlist has no quote and no line break.
fn quoted(text: &str) -> String {
    text.chars()
        .map(|c| match c {
            '"' => '\'',
            c if c.is_control() => ' ',
            c => c,
        })
        .collect()
}

/// The ID3 tag of a segment: its timestamp, as packed audio needs, and the
/// title.
fn id3(position: u64, title: Option<&Title>) -> Vec<u8> {
    // Seven bits a byte. Titles are far below the 256 MiB it can say.
    let size = |length: usize| [21, 14, 7, 0].map(|shift| ((length >> shift) & 0x7F) as u8);
    let mut frames = Vec::new();
    let mut frame = |id: &[u8], parts: &[&[u8]]| {
        frames.extend_from_slice(id);
        frames.extend_from_slice(&size(parts.iter().map(|part| part.len()).sum()));
        frames.extend_from_slice(&[0, 0]);
        for part in parts {
            frames.extend_from_slice(part);
        }
    };
    // 90 kHz on 33 bits: it wraps every 26.5 hours.
    let timestamp = (position * 90_000 / u64::from(INPUT_RATE)) & 0x1_FFFF_FFFF;
    frame(
        b"PRIV",
        &[
            b"com.apple.streaming.transportStreamTimestamp\0",
            &timestamp.to_be_bytes(),
        ],
    );
    if let Some(title) = title {
        for (id, text) in [(b"TIT2", &title.title), (b"TPE1", &title.artist)] {
            if let Some(text) = text {
                // 3: UTF-8.
                frame(id, &[&[3], text.as_bytes()]);
            }
        }
    }
    let mut tag = b"ID3\x04\0\0".to_vec();
    tag.extend_from_slice(&size(frames.len()));
    tag.append(&mut frames);
    tag
}

/// Splits ADTS audio into its frames.
fn adts_frames(data: &Bytes) -> Result<Vec<Bytes>, SinkError> {
    let mut frames = Vec::new();
    let mut at = 0;
    while at < data.len() {
        let length = match data.get(at..at + 7) {
            Some([0xFF, b, _, c, d, e, _]) if b & 0xF6 == 0xF0 => {
                usize::from(c & 3) << 11 | usize::from(*d) << 3 | usize::from(e >> 5)
            }
            _ => 0,
        };
        if length < 7 || at + length > data.len() {
            return Err(SinkError::Io(std::io::Error::other(
                "the encoder's audio is not whole ADTS frames",
            )));
        }
        frames.push(data.slice(at..at + length));
        at += length;
    }
    Ok(frames)
}

/// One bitrate's frames waiting for the end of their segment.
struct Track {
    audio: broadcast::Receiver<Encoded>,
    /// Each frame with its position on the master bus.
    frames: VecDeque<(u64, Bytes)>,
}

impl Track {
    /// Where the frames received stop.
    fn end(&self) -> Option<u64> {
        self.frames.back().map(|(position, _)| position + GRID)
    }

    fn accept(&mut self, chunk: &Encoded) -> Result<(), SinkError> {
        let frames = adts_frames(&chunk.data)?;
        let length = frames.len() as u64 * GRID;
        let end = match (chunk.end, self.end()) {
            // What is encoded is always the same few frames behind what the
            // encoder was given, in every bitrate: left out.
            (Some(end), _) => end / GRID * GRID,
            (None, Some(end)) => end + length,
            (None, None) => return Ok(()),
        };
        let Some(start) = end.checked_sub(length) else {
            return Ok(());
        };
        self.frames
            .extend((start..).step_by(GRID as usize).zip(frames));
        Ok(())
    }

    /// Waits for audio. Returns how many chunks were lost before it.
    async fn receive(&mut self) -> Result<u64, SinkError> {
        match self.audio.recv().await {
            Ok(chunk) => self.accept(&chunk).map(|()| 0),
            Err(broadcast::error::RecvError::Lagged(missed)) => Ok(missed),
            Err(broadcast::error::RecvError::Closed) => {
                Err(SinkError::Io(std::io::Error::other("the encoder stopped")))
            }
        }
    }

    /// Where the frames from `start` on stop following each other.
    fn follows_to(&self, start: u64) -> u64 {
        let mut end = start;
        for (position, _) in &self.frames {
            if *position != end {
                break;
            }
            end += GRID;
        }
        end
    }

    /// The start of the last frames that follow each other.
    fn last_run(&self) -> Option<u64> {
        let mut start = self.frames.back()?.0;
        for (position, _) in self.frames.iter().rev().skip(1) {
            if position + GRID != start {
                break;
            }
            start = *position;
        }
        Some(start)
    }

    fn take_to(&mut self, end: u64) -> Vec<u8> {
        let mut data = Vec::new();
        while let Some((_, frame)) = self.frames.pop_front_if(|(position, _)| *position < end) {
            data.extend_from_slice(&frame);
        }
        data
    }
}

/// A segment to write.
struct Cut {
    position: u64,
    frames: u64,
    start_ms: i64,
    discontinuity: bool,
    title: Option<Title>,
    /// One per bitrate.
    audio: Vec<Vec<u8>>,
}

/// Cuts the same segments in every bitrate.
struct Cutter {
    tracks: Vec<Track>,
    segment_frames: u64,
    /// The position the next segment starts at, and when that was. `None`
    /// until every bitrate has audio, and after lost audio.
    start: Option<(u64, i64)>,
    discontinuity: bool,
    title: Option<Title>,
    /// The title after `title`, and the position it starts at.
    next_title: Option<(u64, NowPlaying)>,
}

impl Cutter {
    /// The end of what every bitrate has.
    fn end(&self) -> Option<u64> {
        self.tracks.iter().map(Track::end).min().flatten()
    }

    fn title_changed(&mut self, now_playing: NowPlaying) {
        if now_playing.stream_title().is_none() {
            return;
        }
        let at = self.tracks.first().and_then(Track::end).unwrap_or(0);
        self.next_title = Some((at, now_playing));
    }

    fn start_title(&mut self, at_ms: i64) {
        let Some((_, new)) = self.next_title.take() else {
            return;
        };
        // The same one after a restart keeps its start.
        if self
            .title
            .as_ref()
            .is_none_or(|old| old.artist != new.artist || old.title != new.title)
        {
            self.title = Some(Title {
                since_ms: at_ms,
                artist: new.artist,
                title: new.title,
            });
        }
    }

    fn cut(&mut self, start: u64, start_ms: i64, end: u64) -> Cut {
        let cut = Cut {
            position: start,
            frames: end - start,
            start_ms,
            discontinuity: std::mem::take(&mut self.discontinuity),
            title: self.title.clone(),
            audio: self.tracks.iter_mut().map(|t| t.take_to(end)).collect(),
        };
        self.start = Some((end, start_ms + frames_ms(end - start)));
        cut
    }

    /// The next segment that is complete, if one is. `now_ms` is when the
    /// audio received last was.
    fn next(&mut self, now_ms: i64) -> Option<Cut> {
        let end = self.end()?;
        let Some((start, start_ms)) = self.start else {
            return self.line_up(end, now_ms);
        };
        let follows = self
            .tracks
            .iter()
            .map(|track| track.follows_to(start))
            .min()?;
        if follows < end {
            // Audio was lost: what came before makes a short segment, and
            // the next one starts where every bitrate has audio again.
            let cut = (follows > start).then(|| self.cut(start, start_ms, follows));
            self.start = None;
            self.discontinuity = true;
            return cut.or_else(|| self.line_up(end, now_ms));
        }
        let full = start + self.segment_frames;
        if let Some((at, _)) = self.next_title {
            let at = at.max(start + MIN_SEGMENT);
            let nothing_yet = self.next_title.as_ref().is_some_and(|(at, _)| *at <= start);
            if nothing_yet {
                self.start_title(start_ms);
            } else if at < full && at <= end {
                let cut = self.cut(start, start_ms, at);
                self.start_title(start_ms + frames_ms(at - start));
                return Some(cut);
            }
        }
        (full <= end).then(|| self.cut(start, start_ms, full))
    }

    fn line_up(&mut self, end: u64, now_ms: i64) -> Option<Cut> {
        let start = self.tracks.iter().filter_map(Track::last_run).max()?;
        if start >= end {
            return None;
        }
        for track in &mut self.tracks {
            track.take_to(start);
        }
        self.start = Some((start, now_ms - frames_ms(end - start)));
        self.next(now_ms)
    }

    /// The last segment, short, of an output that stops.
    fn finish(&mut self) -> Option<Cut> {
        let (start, start_ms) = self.start?;
        let end = self
            .tracks
            .iter()
            .map(|track| track.follows_to(start))
            .min()?;
        (end > start).then(|| self.cut(start, start_ms, end))
    }
}

/// How writing the stream ended.
enum Ended {
    Failed(SinkError),
    Released(ReleaseRequest),
}

struct Counters {
    bytes: metrics::Counter,
    dropped: metrics::Counter,
}

/// Runs an HLS output until a request on `release`: writes its files, and
/// starts again with a backoff when it cannot. `previous` is an output that
/// is still stopping in the same folder.
#[allow(clippy::too_many_arguments)] // One caller, each its own thing.
pub async fn run(
    config: HlsConfig,
    dir: Option<PathBuf>,
    name: String,
    sources: Vec<Source>,
    mut metadata: watch::Receiver<NowPlaying>,
    status: Arc<OutputStatus>,
    mut release: mpsc::Receiver<ReleaseRequest>,
    previous: Option<tokio::task::JoinHandle<()>>,
) {
    if let Some(previous) = previous {
        let _ = previous.await;
    }
    let labels = [("output", name.clone())];
    let connected = metrics::gauge!("heron_output_connected", &labels);
    let reconnects = metrics::counter!("heron_output_reconnects_total", &labels);
    let counters = Counters {
        bytes: metrics::counter!("heron_output_bytes_total", &labels),
        dropped: metrics::counter!("heron_output_dropped_chunks_total", &labels),
    };
    let mut attempt = 0_u32;
    loop {
        status.set(OutputState::Connecting);
        let error = match open(dir.as_deref(), &config, &sources).await {
            Ok(folder) => {
                tracing::info!(output = %name, folder = %config.folder, "HLS output started");
                status.set(OutputState::Connected {
                    since: SystemTime::now(),
                });
                connected.set(1.0);
                let written = status.bytes_sent.load(Ordering::Relaxed);
                let ended = write(
                    folder,
                    &config,
                    &sources,
                    &mut metadata,
                    &mut release,
                    &status,
                    &counters,
                )
                .await;
                connected.set(0.0);
                if status.bytes_sent.load(Ordering::Relaxed) > written {
                    attempt = 0;
                }
                match ended {
                    Ended::Failed(error) => error,
                    Ended::Released(request) => {
                        tracing::info!(output = %name, "HLS output stopped");
                        let _ = request.send(None);
                        return;
                    }
                }
            }
            Err(error) => error,
        };
        let delay = backoff(attempt);
        tracing::warn!(output = %name, %error, retry_in_s = delay.as_secs(), "HLS output failed");
        status.set(OutputState::Reconnecting {
            error: error.to_string(),
            attempt,
        });
        reconnects.increment(1);
        attempt = attempt.saturating_add(1);
        tokio::select! {
            () = tokio::time::sleep(delay) => {}
            Some(request) = release.recv() => {
                let _ = request.send(None);
                return;
            }
        }
    }
}

/// Runs file work off the async threads.
async fn blocking<T: Send + 'static>(
    work: impl FnOnce() -> std::io::Result<T> + Send + 'static,
) -> Result<T, SinkError> {
    tokio::task::spawn_blocking(work)
        .await
        .map_err(std::io::Error::other)
        .flatten()
        .map_err(SinkError::Files)
}

async fn open(
    dir: Option<&Path>,
    config: &HlsConfig,
    sources: &[Source],
) -> Result<Folder, SinkError> {
    let dir = dir
        .ok_or_else(|| SinkError::Files(std::io::Error::other("HERON_HLS_DIR is not set")))?
        .join(&config.folder);
    let config = config.clone();
    let bitrates: Vec<u16> = sources.iter().map(|source| source.kbps).collect();
    blocking(move || Folder::open(dir, &config, &bitrates)).await
}

async fn write(
    mut folder: Folder,
    config: &HlsConfig,
    sources: &[Source],
    metadata: &mut watch::Receiver<NowPlaying>,
    release: &mut mpsc::Receiver<ReleaseRequest>,
    status: &OutputStatus,
    counters: &Counters,
) -> Ended {
    let last = folder.state.segments.back();
    let mut cutter = Cutter {
        tracks: sources
            .iter()
            .map(|source| Track {
                audio: source.audio.subscribe(),
                frames: VecDeque::new(),
            })
            .collect(),
        segment_frames: config.segment_frames(),
        start: None,
        discontinuity: last.is_some(),
        title: last.and_then(|segment| segment.title.clone()),
        next_title: None,
    };
    cutter.title_changed(metadata.borrow_and_update().clone());
    // An output without metadata has no sender: stop watching once it is gone.
    let mut watch_metadata = true;
    loop {
        let mut released = None;
        tokio::select! {
            received = receive(&mut cutter.tracks) => match received {
                Ok(0) => {}
                Ok(missed) => {
                    status.dropped_chunks.fetch_add(missed, Ordering::Relaxed);
                    counters.dropped.increment(missed);
                }
                Err(error) => return Ended::Failed(error),
            },
            Some(request) = release.recv() => {
                // What was encoded before the request is written first.
                for track in &mut cutter.tracks {
                    while let Ok(chunk) = track.audio.try_recv() {
                        if track.accept(&chunk).is_err() {
                            break;
                        }
                    }
                }
                released = Some(request);
            }
            changed = metadata.changed(), if watch_metadata => {
                if changed.is_ok() {
                    cutter.title_changed(metadata.borrow_and_update().clone());
                } else {
                    watch_metadata = false;
                }
            }
        }
        let now = now_ms();
        let mut cuts: Vec<Cut> = std::iter::from_fn(|| cutter.next(now)).collect();
        if released.is_some() {
            cuts.extend(cutter.finish());
        }
        if !cuts.is_empty() {
            let written = cuts
                .iter()
                .flat_map(|cut| &cut.audio)
                .map(Vec::len)
                .sum::<usize>() as u64;
            let pushed = blocking(move || {
                for cut in &cuts {
                    folder.push(cut)?;
                }
                Ok(folder)
            });
            folder = match pushed.await {
                Ok(folder) => folder,
                Err(error) => {
                    // Released all the same: the next engine waits.
                    return match released {
                        Some(request) => Ended::Released(request),
                        None => Ended::Failed(error),
                    };
                }
            };
            status.bytes_sent.fetch_add(written, Ordering::Relaxed);
            counters.bytes.increment(written);
        }
        if let Some(request) = released {
            return Ended::Released(request);
        }
    }
}

/// Waits for audio in the first bitrate, then for the same in the others.
/// Returns how many chunks were lost. Dropped while it waits, it loses
/// nothing: the next call catches the others up.
async fn receive(tracks: &mut [Track]) -> Result<u64, SinkError> {
    let Some((first, others)) = tracks.split_first_mut() else {
        return std::future::pending().await;
    };
    let mut missed = first.receive().await?;
    let end = first.end();
    for track in others {
        while track.end() < end {
            missed += tokio::time::timeout(LATE, track.receive())
                .await
                .map_err(|_| SinkError::Timeout("waiting for a bitrate's encoder"))??;
        }
    }
    Ok(missed)
}

#[cfg(test)]
mod tests {
    use super::*;

    fn config(json: serde_json::Value) -> Result<HlsConfig, ConfigError> {
        HlsConfig::parse("test", &json)
    }

    /// An ADTS frame of 9 bytes whose payload is `tag`.
    fn frame(tag: u16) -> Vec<u8> {
        let mut frame = vec![0xFF, 0xF1, 0x4C, 0x80, 0x01, 0x3F, 0xFC];
        frame.extend_from_slice(&tag.to_be_bytes());
        frame
    }

    /// The chunk an encoder fed up to `end` publishes, of `count` frames.
    fn chunk(end: u64, count: u64) -> Encoded {
        let data: Vec<u8> = (0..count)
            .flat_map(|n| frame((end / GRID - count + n) as u16))
            .collect();
        Encoded {
            data: data.into(),
            end: Some(end),
        }
    }

    fn cutter(bitrates: usize, segment: u64) -> Cutter {
        Cutter {
            tracks: (0..bitrates)
                .map(|_| Track {
                    audio: broadcast::channel(1).1,
                    frames: VecDeque::new(),
                })
                .collect(),
            segment_frames: segment * GRID,
            start: None,
            discontinuity: false,
            title: None,
            next_title: None,
        }
    }

    /// Feeds every bitrate from frame `from` to frame `to` of the grid.
    fn feed(cutter: &mut Cutter, from: u64, to: u64) -> Vec<Cut> {
        let mut cuts = Vec::new();
        for n in from..to {
            for track in &mut cutter.tracks {
                // Some way past the grid, as the fan-out's blocks fall.
                track.accept(&chunk((n + 1) * GRID + 300, 1)).unwrap();
            }
            cuts.extend(std::iter::from_fn(|| cutter.next(1_000_000)));
        }
        cuts
    }

    fn playing(title: &str) -> NowPlaying {
        NowPlaying {
            artist: Some("Yes".to_owned()),
            title: Some(title.to_owned()),
        }
    }

    fn spans(cuts: &[Cut]) -> Vec<(u64, u64, bool)> {
        cuts.iter()
            .map(|cut| (cut.position / GRID, cut.frames / GRID, cut.discontinuity))
            .collect()
    }

    #[test]
    fn a_folder_cannot_leave_the_hls_directory() {
        for folder in ["", ".", "..", "a/b", "/a", "a.b", "Main", "a\\b"] {
            assert!(
                config(serde_json::json!({ "folder": folder })).is_err(),
                "{folder:?}"
            );
        }
        let parsed = config(serde_json::json!({"folder": "main-1"})).unwrap();
        assert_eq!((parsed.segment_s, parsed.playlist_segments), (6, 10));
        // Never longer than what the playlist announces.
        assert!(parsed.segment_frames() <= 6 * 48_000);
        assert_eq!(parsed.segment_frames() % GRID, 0);
        for bad in [
            serde_json::json!({"folder": "a", "segment_s": 0}),
            serde_json::json!({"folder": "a", "playlist_segments": 2}),
            serde_json::json!({"folder": "a", "mount": "/live"}),
        ] {
            assert!(config(bad).is_err());
        }
    }

    #[test]
    fn every_bitrate_is_cut_at_the_same_positions() {
        let mut cutter = cutter(2, 100);
        // The second encoder started later.
        for n in 0..7 {
            cutter.tracks[0].accept(&chunk((n + 1) * GRID, 1)).unwrap();
        }
        let cuts = feed(&mut cutter, 7, 210);
        assert_eq!(spans(&cuts), [(7, 100, false), (107, 100, false)]);
        for cut in &cuts {
            assert_eq!(cut.audio[0], cut.audio[1]);
            assert_eq!(cut.audio[0].len(), 900);
        }
        assert_eq!(cuts[1].start_ms - cuts[0].start_ms, frames_ms(100 * GRID));
    }

    #[test]
    fn lost_audio_makes_a_discontinuity_in_every_bitrate() {
        let mut cutter = cutter(2, 100);
        assert!(feed(&mut cutter, 0, 50).is_empty());
        // Only the second bitrate loses frames 50 to 59.
        for n in 50..60 {
            cutter.tracks[0].accept(&chunk((n + 1) * GRID, 1)).unwrap();
        }
        let cuts = feed(&mut cutter, 60, 170);
        assert_eq!(spans(&cuts), [(0, 50, false), (60, 100, true)]);
        assert_eq!(cuts[1].audio[0], cuts[1].audio[1]);
    }

    #[test]
    fn a_new_title_starts_a_segment_of_at_least_a_second() {
        let mut cutter = cutter(2, 200);
        cutter.title_changed(playing("One"));
        let mut cuts = feed(&mut cutter, 0, 120);
        cutter.title_changed(playing("Two"));
        cuts.extend(feed(&mut cutter, 120, 130));
        // Too soon after the last cut: it waits.
        cutter.title_changed(playing("Three"));
        cuts.extend(feed(&mut cutter, 130, 400));
        assert_eq!(
            spans(&cuts),
            [(0, 120, false), (120, 47, false), (167, 200, false)]
        );
        let titles: Vec<_> = cuts
            .iter()
            .map(|cut| cut.title.as_ref().unwrap().title.as_deref().unwrap())
            .collect();
        assert_eq!(titles, ["One", "Two", "Three"]);
        assert_eq!(cuts[2].title.as_ref().unwrap().since_ms, cuts[2].start_ms);
        // The end of the stream: what is left, and what the encoder held.
        cutter.tracks.iter_mut().for_each(|track| {
            let mut last = chunk(410 * GRID, 2);
            last.end = None;
            track.accept(&last).unwrap();
        });
        assert_eq!(spans(&[cutter.finish().unwrap()]), [(367, 35, false)]);
    }

    fn cut(position: u64, title: &str) -> Cut {
        Cut {
            position,
            frames: 281 * GRID,
            start_ms: now_ms(),
            discontinuity: false,
            title: Some(Title {
                since_ms: 1_798_200_000_123,
                artist: None,
                title: Some(title.to_owned()),
            }),
            audio: vec![b"low".to_vec(), b"high".to_vec()],
        }
    }

    #[test]
    fn a_restart_goes_on_with_the_playlist() {
        let root = tempfile::tempdir().unwrap();
        let dir = root.path().join("main");
        let config = config(serde_json::json!({"folder": "main", "playlist_segments": 3})).unwrap();
        let read = |name: &str| std::fs::read_to_string(dir.join(name)).unwrap();

        let mut folder = Folder::open(dir.clone(), &config, &[64, 128]).unwrap();
        let first = folder.state.next;
        assert!(first > 1_700_000_000, "from the Unix time");
        for n in 0..8 {
            folder.push(&cut(n * 281 * GRID, "Say \"no\"\n")).unwrap();
        }
        let playlist = read("64k/live.m3u8");
        assert_eq!(playlist, read("128k/live.m3u8"));
        assert!(playlist.contains(&format!("#EXT-X-MEDIA-SEQUENCE:{}\n", first + 5)));
        assert_eq!(playlist.matches("#EXTINF:5.99467,\n").count(), 3);
        assert_eq!(playlist.matches("#EXT-X-DATERANGE").count(), 1);
        assert!(playlist.contains("START-DATE=\"2026-12-25T"), "{playlist}");
        assert!(playlist.contains(",X-TITLE=\"Say 'no' \"\n"), "{playlist}");
        // Segments stay a while after they leave the playlist, not for good.
        assert!(dir.join(format!("64k/{}.aac", first + 2)).exists());
        assert!(!dir.join(format!("64k/{}.aac", first + 1)).exists());
        assert!(read("64k/live.m3u8").ends_with(&format!("{}.aac\n", first + 7)));

        let live = read("live.m3u8");
        assert!(live.find("128k/").unwrap() < live.find("64k/").unwrap());
        assert!(!read("live-64k.m3u8").contains("128k/"));

        // Another engine, after one that died writing a segment.
        std::fs::write(dir.join(format!("64k/{}.aac", first + 8)), b"half").unwrap();
        let mut folder = Folder::open(dir.clone(), &config, &[64, 128]).unwrap();
        assert!(!dir.join(format!("64k/{}.aac", first + 8)).exists());
        let mut next = cut(0, "Next");
        next.discontinuity = true;
        folder.push(&next).unwrap();
        let playlist = read("128k/live.m3u8");
        assert!(playlist.contains(&format!(
            "#EXT-X-MEDIA-SEQUENCE:{}\n#EXT-X-DISCONTINUITY-SEQUENCE:0\n",
            first + 6
        )));
        assert_eq!(playlist.matches("#EXT-X-DISCONTINUITY\n").count(), 1);
        for n in 1..8 {
            folder.push(&cut(n * 281 * GRID, "Next")).unwrap();
        }
        assert!(read("64k/live.m3u8").contains("#EXT-X-DISCONTINUITY-SEQUENCE:1\n"));

        // Other bitrates: nothing to go on from, but numbers still go up.
        let folder = Folder::open(dir.clone(), &config, &[64]).unwrap();
        assert!(folder.state.segments.is_empty());
        assert_eq!(folder.state.next, first + 16);
        assert_eq!(folder.state.past_discontinuities, 1);
        assert!(!dir.join("128k").exists());
        assert!(!dir.join("live-64k.m3u8").exists());
    }

    #[test]
    fn the_timestamp_wraps_at_33_bits() {
        let timestamp = |position: u64| {
            let tag = id3(position, None);
            u64::from_be_bytes(tag[tag.len() - 8..].try_into().unwrap())
        };
        assert_eq!(timestamp(48_000), 90_000);
        let day_and_more = 27 * 3_600 * 48_000;
        assert_eq!(timestamp(day_and_more), 27 * 3_600 * 90_000 - (1 << 33));
    }
}
