// SPDX-License-Identifier: AGPL-3.0-or-later

//! Acceptance: a buffer file replaces a track's file. The track keeps its
//! ID and tags, its hand-set points move by the measured offset, the old
//! file goes to the trash, and undoing brings everything back. A file
//! whose audio is not the track's needs a confirmation, and a replacement
//! a crash cut short is finished or rolled back at startup.

#![allow(clippy::unwrap_used, clippy::expect_used)]

mod common;

use std::path::Path;

use common::{assert_tracks_match_files, insert_track, path_buf, temp_roots};
use heron_librarian::journal::Roots;
use heron_librarian::{organize, replace};
use heron_library::Tags;
use heron_service::db::ScratchDatabase;
use sqlx::MySqlPool;

const TRACK: &str = "Band/Album/Song.wav";

/// 20 s of music-like audio (a note every 100 ms whose level and pitch
/// follow `seed`) after `lead_ms` of silence, at `rate`.
fn write_music(path: &Path, rate: u32, lead_ms: u32, seed: u64) {
    std::fs::create_dir_all(path.parent().unwrap()).unwrap();
    let spec = hound::WavSpec {
        channels: 1,
        sample_rate: rate,
        bits_per_sample: 16,
        sample_format: hound::SampleFormat::Int,
    };
    let mut writer = hound::WavWriter::create(path, spec).unwrap();
    for _ in 0..u64::from(rate) * u64::from(lead_ms) / 1000 {
        writer.write_sample(0_i16).unwrap();
    }
    for n in 0..20 * u64::from(rate) {
        let t = n as f64 / f64::from(rate);
        let mut x = ((t * 10.0) as u64) ^ (seed << 32);
        x = x.wrapping_add(0x9E37_79B9_7F4A_7C15);
        x = (x ^ (x >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
        x = (x ^ (x >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
        x ^= x >> 31;
        let level = 0.05 + 0.4 * ((x >> 33) % 1000) as f64 / 1000.0;
        let freq = 200.0 + ((x >> 13) % 800) as f64;
        let sample = level * (std::f64::consts::TAU * freq * t).sin();
        writer.write_sample((sample * 32_767.0) as i16).unwrap();
    }
    writer.finalize().unwrap();
}

/// The track, tagged, with hand-set points and an analysis.
async fn track(pool: &MySqlPool, roots: &Roots, lead_ms: u32) -> u64 {
    let path = path_buf(&roots.library, TRACK);
    write_music(&path, 22_050, lead_ms, 7);
    let tags = Tags {
        title: Some("Song".into()),
        artist: Some("Band".into()),
        album: Some("Album".into()),
        ..Tags::default()
    };
    heron_library::tags::write(&path, &tags, heron_library::tags::Cover::Keep).unwrap();
    let id = insert_track(pool, &roots.library, TRACK).await;
    for query in [
        "INSERT INTO track_overrides (track_id, cue_in_ms, cue_out_ms) VALUES (?, 1500, 15000)",
        "INSERT INTO track_markers (track_id, intro_ms, hook_in_ms, hook_out_ms)
         VALUES (?, 3000, 5000, 8000)",
        "INSERT INTO track_analysis (track_id, analysis_version, params_hash, cue_in_ms, cue_out_ms)
         VALUES (?, 1, '', 0, 20000)",
    ] {
        sqlx::query(query).bind(id).execute(pool).await.unwrap();
    }
    id
}

/// A ready buffer file uploaded to replace `track_id`'s file.
async fn staged(pool: &MySqlPool, roots: &Roots, track_id: u64, lead_ms: u32, seed: u64) -> u64 {
    let group = sqlx::query("INSERT INTO staged_groups (source, name) VALUES ('upload', 'Better')")
        .execute(pool)
        .await
        .unwrap()
        .last_insert_id();
    let relative = format!("{group}/Better.wav");
    let path = path_buf(&roots.staging, &relative);
    write_music(&path, 44_100, lead_ms, seed);
    sqlx::query(
        "INSERT INTO staged_files
             (group_id, staged_path, original_name, size, status, replaces_track_id)
         VALUES (?, ?, 'Better.wav', ?, 'ready', ?)",
    )
    .bind(group)
    .bind(&relative)
    .bind(std::fs::metadata(&path).unwrap().len())
    .bind(track_id)
    .execute(pool)
    .await
    .unwrap()
    .last_insert_id()
}

/// cue_in, cue_out, intro, hook_in, hook_out.
async fn points(pool: &MySqlPool, id: u64) -> [Option<u32>; 5] {
    type Row = (
        Option<u32>,
        Option<u32>,
        Option<u32>,
        Option<u32>,
        Option<u32>,
    );
    let row: Row = sqlx::query_as(
        "SELECT o.cue_in_ms, o.cue_out_ms, m.intro_ms, m.hook_in_ms, m.hook_out_ms
         FROM track_overrides o JOIN track_markers m USING (track_id) WHERE track_id = ?",
    )
    .bind(id)
    .fetch_one(pool)
    .await
    .unwrap();
    [row.0, row.1, row.2, row.3, row.4]
}

async fn scalar<T>(pool: &MySqlPool, query: &str, id: u64) -> T
where
    T: for<'r> sqlx::Decode<'r, sqlx::MySql> + sqlx::Type<sqlx::MySql> + Send + Unpin,
{
    sqlx::query_scalar(sqlx::AssertSqlSafe(query.to_owned()))
        .bind(id)
        .fetch_one(pool)
        .await
        .unwrap()
}

fn near(actual: Option<u32>, expected: u32) -> bool {
    actual.is_some_and(|ms| ms.abs_diff(expected) <= 5)
}

#[tokio::test]
async fn a_better_file_replaces_the_tracks_and_undo_brings_the_old_one_back() {
    let Some(db) = ScratchDatabase::create().await else {
        return;
    };
    let pool = &db.pool;
    let (_dir, roots) = temp_roots();
    let id = track(pool, &roots, 0).await;
    let old_bytes = std::fs::read(path_buf(&roots.library, TRACK)).unwrap();
    // The same audio, 250 ms later.
    let file = staged(pool, &roots, id, 250, 7).await;

    let compared = replace::compare_waiting(pool, &roots).await.unwrap();
    assert_eq!(compared, 1);
    let report = replace::replace(pool, &roots, &[file], false)
        .await
        .unwrap();
    assert_eq!((report.done, report.skipped.len()), (1, 0), "{report:?}");

    // Same path (same extension), the new file with the track's tags.
    let path: String = scalar(pool, "SELECT path FROM tracks WHERE id = ?", id).await;
    assert_eq!(path, TRACK);
    let read = heron_library::tags::read(&path_buf(&roots.library, TRACK)).unwrap();
    assert_eq!(read.tags.title.as_deref(), Some("Song"));
    assert_eq!(read.properties.sample_rate, Some(44_100));
    let in_trash = format!(".heron-trash/{}/{TRACK}", report.batch_id);
    assert_eq!(
        std::fs::read(path_buf(&roots.library, &in_trash)).unwrap(),
        old_bytes
    );

    let moved = points(pool, id).await;
    for (point, expected) in moved.iter().zip([1750, 15_250, 3250, 5250, 8250]) {
        assert!(near(*point, expected), "{moved:?}");
    }
    let check: bool = scalar(pool, "SELECT points_to_check FROM tracks WHERE id = ?", id).await;
    assert!(!check, "every point moved with the audio");
    let analyzed: i64 = scalar(
        pool,
        "SELECT COUNT(*) FROM track_analysis WHERE track_id = ?",
        id,
    )
    .await;
    assert_eq!(analyzed, 0, "analyzed again");
    let status: String = scalar(
        pool,
        "SELECT CAST(status AS CHAR) FROM staged_files WHERE id = ?",
        file,
    )
    .await;
    assert_eq!(status, "replaced");
    assert_tracks_match_files(pool, &roots.library).await;

    // Undone: the old file and the points as they were, the new file back
    // in the buffer zone.
    let undo = organize::undo(pool, &roots, report.batch_id).await.unwrap();
    assert_eq!((undo.done, undo.skipped.len()), (1, 0), "{undo:?}");
    assert_eq!(
        std::fs::read(path_buf(&roots.library, TRACK)).unwrap(),
        old_bytes
    );
    assert!(!path_buf(&roots.library, &in_trash).exists());
    assert_eq!(
        points(pool, id).await,
        [Some(1500), Some(15_000), Some(3000), Some(5000), Some(8000)]
    );
    let (status, staged_path): (String, String) =
        sqlx::query_as("SELECT CAST(status AS CHAR), staged_path FROM staged_files WHERE id = ?")
            .bind(file)
            .fetch_one(pool)
            .await
            .unwrap();
    assert_eq!(status, "ready");
    assert!(path_buf(&roots.staging, &staged_path).is_file());
    let read = heron_library::tags::read(&path_buf(&roots.library, TRACK)).unwrap();
    assert_eq!(
        read.properties.sample_rate,
        Some(22_050),
        "details read again"
    );
    assert_tracks_match_files(pool, &roots.library).await;
}

#[tokio::test]
async fn other_audio_needs_a_confirmation_and_its_points_want_a_look() {
    let Some(db) = ScratchDatabase::create().await else {
        return;
    };
    let pool = &db.pool;
    let (_dir, roots) = temp_roots();
    let id = track(pool, &roots, 0).await;
    let file = staged(pool, &roots, id, 0, 8).await;

    let report = replace::replace(pool, &roots, &[file], false)
        .await
        .unwrap();
    assert_eq!((report.done, report.skipped.len()), (0, 1), "{report:?}");
    assert!(report.skipped[0].reason.contains("confirm"), "{report:?}");
    let status: String = scalar(
        pool,
        "SELECT CAST(status AS CHAR) FROM staged_files WHERE id = ?",
        file,
    )
    .await;
    assert_eq!(status, "ready");

    let report = replace::replace(pool, &roots, &[file], true).await.unwrap();
    assert_eq!(report.done, 1, "{report:?}");
    assert_eq!(
        points(pool, id).await,
        [Some(1500), Some(15_000), Some(3000), Some(5000), Some(8000)],
        "no offset: the points stay"
    );
    let check: bool = scalar(pool, "SELECT points_to_check FROM tracks WHERE id = ?", id).await;
    assert!(check);
    assert_tracks_match_files(pool, &roots.library).await;
}

#[tokio::test]
async fn a_point_before_the_new_start_is_dropped() {
    let Some(db) = ScratchDatabase::create().await else {
        return;
    };
    let pool = &db.pool;
    let (_dir, roots) = temp_roots();
    // The old file starts with 2 s of silence, the new one does not.
    let id = track(pool, &roots, 2000).await;
    let file = staged(pool, &roots, id, 0, 7).await;
    let report = replace::replace(pool, &roots, &[file], false)
        .await
        .unwrap();
    assert_eq!(report.done, 1, "{report:?}");
    let moved = points(pool, id).await;
    assert_eq!(
        moved[0], None,
        "the cue-in fell before the start: {moved:?}"
    );
    assert!(near(moved[2], 1000), "{moved:?}");
    let check: bool = scalar(pool, "SELECT points_to_check FROM tracks WHERE id = ?", id).await;
    assert!(check);
}

#[tokio::test]
async fn an_interrupted_replacement_is_rolled_back_or_finished() {
    let Some(db) = ScratchDatabase::create().await else {
        return;
    };
    let pool = &db.pool;
    let (_dir, roots) = temp_roots();
    let id = track(pool, &roots, 0).await;
    let old_bytes = std::fs::read(path_buf(&roots.library, TRACK)).unwrap();
    let file = staged(pool, &roots, id, 250, 7).await;

    // Cut short once the old file was in the trash, before the new one
    // was filed: the old file comes back.
    let batch = sqlx::query("INSERT INTO library_batches (kind) VALUES ('replace')")
        .execute(pool)
        .await
        .unwrap()
        .last_insert_id();
    let trash = format!(".heron-trash/{batch}/{TRACK}");
    let staged_path: String = scalar(
        pool,
        "SELECT staged_path FROM staged_files WHERE id = ?",
        file,
    )
    .await;
    sqlx::query(
        "INSERT INTO track_replacements
             (batch_id, track_id, staged_file_id, staged_path, old_path, trash_path, new_path,
              offset_ms, points_before, points_to_check)
         VALUES (?, ?, ?, ?, ?, ?, ?, 250, '{}', FALSE)",
    )
    .bind(batch)
    .bind(id)
    .bind(file)
    .bind(&staged_path)
    .bind(TRACK)
    .bind(&trash)
    .bind(TRACK)
    .execute(pool)
    .await
    .unwrap();
    sqlx::query("UPDATE staged_files SET status = 'replacing' WHERE id = ?")
        .bind(file)
        .execute(pool)
        .await
        .unwrap();
    heron_librarian::journal::move_loose_file(
        pool,
        &roots,
        batch,
        &heron_core::LibraryPath::from_stored(TRACK.into()),
        &heron_core::LibraryPath::from_stored(trash.clone()),
    )
    .await
    .unwrap();
    let recovery = replace::recover(pool, &roots).await.unwrap();
    assert_eq!(recovery.rolled_back, 1, "{recovery:?}");
    assert_eq!(
        std::fs::read(path_buf(&roots.library, TRACK)).unwrap(),
        old_bytes
    );
    let status: String = scalar(
        pool,
        "SELECT CAST(status AS CHAR) FROM staged_files WHERE id = ?",
        file,
    )
    .await;
    assert_eq!(status, "ready");
    assert_tracks_match_files(pool, &roots.library).await;

    // Cut short once the new file was filed: the points still move.
    let report = replace::replace(pool, &roots, &[file], false)
        .await
        .unwrap();
    assert_eq!(report.done, 1, "{report:?}");
    sqlx::query("UPDATE track_replacements SET status = 'pending' WHERE batch_id = ?")
        .bind(report.batch_id)
        .execute(pool)
        .await
        .unwrap();
    sqlx::query("UPDATE track_overrides SET cue_in_ms = 1500 WHERE track_id = ?")
        .bind(id)
        .execute(pool)
        .await
        .unwrap();
    sqlx::query("UPDATE staged_files SET status = 'replacing' WHERE id = ?")
        .bind(file)
        .execute(pool)
        .await
        .unwrap();
    let recovery = replace::recover(pool, &roots).await.unwrap();
    assert_eq!(recovery.finished, 1, "{recovery:?}");
    assert!(near(points(pool, id).await[0], 1750));
    let status: String = scalar(
        pool,
        "SELECT CAST(status AS CHAR) FROM staged_files WHERE id = ?",
        file,
    )
    .await;
    assert_eq!(status, "replaced");
    assert_tracks_match_files(pool, &roots.library).await;
}
