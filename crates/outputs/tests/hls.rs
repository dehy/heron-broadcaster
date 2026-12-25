// SPDX-License-Identifier: AGPL-3.0-or-later

//! An HLS output in two bitrates with the real AAC encoders, one of them
//! already running for another output when it starts.

#![cfg(feature = "aac")]
// Test helpers outside `#[test]` functions.
#![allow(clippy::unwrap_used)]

use std::path::Path;
use std::time::{Duration, Instant};

use heron_core::{EncoderKind, EncoderProfile, OutputConfig, OutputKind, OutputsConfig};
use heron_outputs::{NowPlaying, Outputs};
use tokio::sync::watch;

fn profile(id: u64, bitrate: u16) -> EncoderProfile {
    EncoderProfile {
        id,
        name: format!("AAC {bitrate}k"),
        encoder: EncoderKind::Aac,
        bitrate_kbps: Some(bitrate),
        sample_rate: 48_000,
        channels: 2,
        options: serde_json::Value::Null,
    }
}

fn hls(id: u64, folder: &str, profiles: &[u64]) -> OutputConfig {
    OutputConfig {
        id,
        name: folder.to_owned(),
        kind: OutputKind::Hls,
        encoder_profile_id: profiles[0],
        extra_encoder_profile_ids: profiles[1..].to_vec(),
        config: serde_json::json!({"folder": folder, "segment_s": 2, "playlist_segments": 5}),
        metadata_enabled: true,
        enabled: true,
    }
}

fn outputs_config(outputs: Vec<OutputConfig>) -> OutputsConfig {
    OutputsConfig {
        encoder_profiles: vec![profile(1, 64), profile(2, 128)],
        outputs,
    }
}

fn playlist(dir: &Path) -> String {
    std::fs::read_to_string(dir.join("live.m3u8")).unwrap_or_default()
}

/// The segments of a playlist: whether each starts after a discontinuity,
/// and its file name.
fn segments(playlist: &str) -> Vec<(bool, String)> {
    let mut discontinuity = false;
    let mut segments = Vec::new();
    for line in playlist.lines() {
        if line == "#EXT-X-DISCONTINUITY" {
            discontinuity = true;
        } else if line.ends_with(".aac") {
            segments.push((std::mem::take(&mut discontinuity), line.to_owned()));
        }
    }
    segments
}

/// A segment's timestamp and number of ADTS frames.
fn timestamp_and_frames(path: &Path) -> (u64, usize) {
    let data = std::fs::read(path).unwrap();
    let owner = b"com.apple.streaming.transportStreamTimestamp\0";
    let at = data.windows(owner.len()).position(|w| w == owner).unwrap() + owner.len();
    let timestamp = u64::from_be_bytes(data[at..at + 8].try_into().unwrap());
    let size = data[6..10]
        .iter()
        .fold(0, |size, byte| size << 7 | usize::from(*byte));
    let (mut at, mut frames) = (10 + size, 0);
    while at < data.len() {
        assert_eq!((data[at], data[at + 1]), (0xFF, 0xF1));
        at += usize::from(data[at + 3] & 3) << 11
            | usize::from(data[at + 4]) << 3
            | usize::from(data[at + 5] >> 5);
        frames += 1;
    }
    (timestamp, frames)
}

async fn wait_until(what: &str, mut condition: impl FnMut() -> bool) {
    let deadline = Instant::now() + Duration::from_secs(20);
    while !condition() {
        assert!(Instant::now() < deadline, "timed out waiting for {what}");
        tokio::time::sleep(Duration::from_millis(20)).await;
    }
}

/// Feeds the master bus in real time, in blocks off the encoders' grid.
fn feed(mut master: rtrb::Producer<f32>) {
    std::thread::spawn(move || {
        let start = Instant::now();
        let mut blocks = 0_u32;
        while !master.is_abandoned() {
            if let Ok(chunk) = master.write_chunk_uninit(960) {
                chunk.fill_from_iter((0..960).map(|n| (n as f32 * 0.05).sin() * 0.3));
            }
            blocks += 1;
            let due = start + Duration::from_millis(10) * blocks;
            std::thread::sleep(due.saturating_duration_since(Instant::now()));
        }
    });
}

#[tokio::test(flavor = "multi_thread", worker_threads = 2)]
async fn bitrates_line_up_and_an_engine_goes_on_from_another() {
    let root = tempfile::tempdir().unwrap();
    let dir = root.path().join("main");
    let (low, high) = (dir.join("64k"), dir.join("128k"));
    let (_title, metadata) = watch::channel(NowPlaying {
        artist: Some("Yes".to_owned()),
        title: Some("Roundabout".to_owned()),
    });
    let start = |metadata: watch::Receiver<NowPlaying>| {
        let (master, bus) = rtrb::RingBuffer::new(48_000 * 2 * 2);
        feed(master);
        let mut outputs = Outputs::new(bus, metadata, tokio::runtime::Handle::current()).unwrap();
        outputs.set_hls_dir(Some(root.path().to_path_buf()));
        outputs
    };

    let mut first = start(metadata.clone());
    // The 64k encoder runs on its own for a while.
    first
        .apply(&outputs_config(vec![hls(1, "other", &[1])]))
        .unwrap();
    tokio::time::sleep(Duration::from_millis(333)).await;
    let both = outputs_config(vec![hls(1, "other", &[1]), hls(2, "main", &[1, 2])]);
    first.apply(&both).unwrap();
    wait_until("three segments", || segments(&playlist(&high)).len() >= 3).await;

    // Handed over to another engine.
    for (_, stopped) in first.release() {
        assert!(stopped.await.unwrap().is_none());
    }
    drop(first);
    let before = segments(&playlist(&high));
    let mut second = start(metadata);
    second.apply(&both).unwrap();
    wait_until("the new engine's segments", || {
        segments(&playlist(&high)).len() > before.len()
            && segments(&playlist(&high)).last() != before.last()
    })
    .await;

    let after = segments(&playlist(&high));
    let joint = after
        .iter()
        .position(|(discontinuity, _)| *discontinuity)
        .expect("a discontinuity between the engines");
    assert_eq!(after[joint - 1].1, before.last().unwrap().1);
    // The same title: one date range, from the first engine.
    assert_eq!(playlist(&high).matches("#EXT-X-DATERANGE").count(), 1);

    let mut previous: Option<(u64, usize)> = None;
    for (discontinuity, name) in &after {
        let this = timestamp_and_frames(&high.join(name));
        assert_eq!(this, timestamp_and_frames(&low.join(name)), "{name}");
        if let Some((timestamp, frames)) = previous
            && !discontinuity
        {
            // 1,920 ticks of 90 kHz a frame.
            assert_eq!(this.0, timestamp + frames as u64 * 1_920, "{name} follows");
        }
        previous = Some(this);
    }

    // Turned off: its files go, the other output's stay.
    second
        .apply(&outputs_config(vec![hls(1, "other", &[1])]))
        .unwrap();
    wait_until("the files to go", || !dir.exists()).await;
    assert!(root.path().join("other/live.m3u8").exists());
}

#[test]
fn refuses_profiles_players_cannot_change_between() {
    let refused = |config: OutputsConfig| Outputs::validate(&config).unwrap_err().to_string();
    let mut config = outputs_config(vec![hls(1, "main", &[1, 2])]);
    Outputs::validate(&config).unwrap();
    config.encoder_profiles[1].sample_rate = 44_100;
    assert!(refused(config.clone()).contains("48 kHz"));
    config.encoder_profiles[1] = profile(2, 64);
    assert!(refused(config.clone()).contains("same bitrate"));
    let twice = outputs_config(vec![hls(1, "main", &[1]), {
        let mut other = hls(2, "main", &[2]);
        other.name = "other".to_owned();
        other
    }]);
    assert!(refused(twice).contains("this folder"));
}
