// SPDX-License-Identifier: AGPL-3.0-or-later

//! Replacing a track's file with a better one from the buffer zone
//! (`docs/library.md#replacing-a-tracks-file`): the track keeps its ID,
//! and so everything attached to it.
//!
//! - [`compare`]: how the buffer file's audio compares with the track's,
//!   and the offset between them ([`heron_analysis::offset`]).
//! - [`replace`]: one `replace` batch. For each file, holding the library
//!   lock: the old file's tags are written into the buffer file; a
//!   `track_replacements` row records the paths and the points as they
//!   were; the old file goes to the trash; the buffer file is filed beside
//!   it, the track pointing at it ([`journal::execute`]); then the points
//!   move by the offset and the track is analyzed again.
//! - [`undo`]: the new file goes back to the buffer zone, the old one
//!   back where it was, with the points as they were.
//! - [`recover`]: a replacement or an undo a crash interrupted is finished
//!   or rolled back, so a track never stays without its file.

use std::io::ErrorKind;
use std::path::Path;

use heron_core::LibraryPath;
use heron_core::library::{BatchReport, SkippedFile, StagedReplacement, TRASH_DIR, TagField};
use heron_library::LibraryLock;
use heron_library::tags::{self, Cover};
use serde::{Deserialize, Serialize};
use sqlx::{MySqlPool, Row};

use crate::fsops;
use crate::journal::{self, BatchKind, OpError, Operation, Origin, Roots, Subject};
use crate::organize::Error;

/// Files replaced per library lock, so scans can run in between.
const LOCK_CHUNK: usize = 20;
/// Buffer files compared per pass of the buffer zone.
const COMPARED_PER_PASS: u32 = 10;
/// The tags copied besides those of [`heron_library::Tags`].
const FIELDS: [TagField; 5] = [
    TagField::Genre,
    TagField::Isrc,
    TagField::RecordLabel,
    TagField::Bpm,
    TagField::Mood,
];

/// A track's hand-set points: its cue overrides and its markers.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq, Serialize, Deserialize)]
pub struct Points {
    pub cue_in_ms: Option<u32>,
    pub cue_out_ms: Option<u32>,
    pub intro_ms: Option<u32>,
    pub intro2_ms: Option<u32>,
    pub hook_in_ms: Option<u32>,
    pub hook_out_ms: Option<u32>,
    pub next_soft_ms: Option<u32>,
    pub next_hard_ms: Option<u32>,
}

impl Points {
    fn all_mut(&mut self) -> [&mut Option<u32>; 8] {
        [
            &mut self.cue_in_ms,
            &mut self.cue_out_ms,
            &mut self.intro_ms,
            &mut self.intro2_ms,
            &mut self.hook_in_ms,
            &mut self.hook_out_ms,
            &mut self.next_soft_ms,
            &mut self.next_hard_ms,
        ]
    }

    fn any(mut self) -> bool {
        self.all_mut().iter().any(|point| point.is_some())
    }

    /// The points moved by `offset_ms` in a file of `duration_ms`, and
    /// whether one fell outside it and was dropped. A hook keeps both its
    /// ends or neither.
    pub fn shifted(mut self, offset_ms: i32, duration_ms: Option<u32>) -> (Self, bool) {
        let mut dropped = false;
        for point in self.all_mut() {
            if let Some(ms) = *point {
                let moved = i64::from(ms) + i64::from(offset_ms);
                let inside = moved >= 0 && duration_ms.is_none_or(|end| moved <= i64::from(end));
                *point = if inside {
                    u32::try_from(moved).ok()
                } else {
                    None
                };
                dropped |= point.is_none();
            }
        }
        if self.hook_in_ms.is_none() != self.hook_out_ms.is_none() {
            (self.hook_in_ms, self.hook_out_ms) = (None, None);
        }
        (self, dropped)
    }
}

async fn load_points(pool: &MySqlPool, track_id: u64) -> Result<Points, sqlx::Error> {
    let row = sqlx::query(
        "SELECT o.cue_in_ms, o.cue_out_ms, m.intro_ms, m.intro2_ms, m.hook_in_ms,
                m.hook_out_ms, m.next_soft_ms, m.next_hard_ms
         FROM tracks t
         LEFT JOIN track_overrides o ON o.track_id = t.id
         LEFT JOIN track_markers m ON m.track_id = t.id
         WHERE t.id = ?",
    )
    .bind(track_id)
    .fetch_optional(pool)
    .await?;
    let Some(row) = row else {
        return Ok(Points::default());
    };
    Ok(Points {
        cue_in_ms: row.try_get("cue_in_ms")?,
        cue_out_ms: row.try_get("cue_out_ms")?,
        intro_ms: row.try_get("intro_ms")?,
        intro2_ms: row.try_get("intro2_ms")?,
        hook_in_ms: row.try_get("hook_in_ms")?,
        hook_out_ms: row.try_get("hook_out_ms")?,
        next_soft_ms: row.try_get("next_soft_ms")?,
        next_hard_ms: row.try_get("next_hard_ms")?,
    })
}

/// Writes the points back. Rows that do not exist had no points to move.
async fn save_points(
    tx: &mut sqlx::Transaction<'_, sqlx::MySql>,
    track_id: u64,
    points: &Points,
) -> Result<(), sqlx::Error> {
    sqlx::query("UPDATE track_overrides SET cue_in_ms = ?, cue_out_ms = ? WHERE track_id = ?")
        .bind(points.cue_in_ms)
        .bind(points.cue_out_ms)
        .bind(track_id)
        .execute(&mut **tx)
        .await?;
    sqlx::query(
        "UPDATE track_markers SET intro_ms = ?, intro2_ms = ?, hook_in_ms = ?, hook_out_ms = ?,
             next_soft_ms = ?, next_hard_ms = ?
         WHERE track_id = ?",
    )
    .bind(points.intro_ms)
    .bind(points.intro2_ms)
    .bind(points.hook_in_ms)
    .bind(points.hook_out_ms)
    .bind(points.next_soft_ms)
    .bind(points.next_hard_ms)
    .bind(track_id)
    .execute(&mut **tx)
    .await?;
    Ok(())
}

/// Compares the buffer file `file_id` with the track `track_id` and stores
/// the result on the file (`replacement`).
pub async fn compare(
    pool: &MySqlPool,
    roots: &Roots,
    file_id: u64,
    track_id: u64,
) -> Result<StagedReplacement, Error> {
    let staged: Option<String> =
        sqlx::query_scalar("SELECT staged_path FROM staged_files WHERE id = ?")
            .bind(file_id)
            .fetch_optional(pool)
            .await?;
    let track: Option<(String, bool)> =
        sqlx::query_as("SELECT path, missing_since IS NOT NULL FROM tracks WHERE id = ?")
            .bind(track_id)
            .fetch_optional(pool)
            .await?;
    let unlike = |reason: &str| StagedReplacement {
        track_id,
        same_audio: false,
        offset_ms: None,
        score: 0.0,
        reason: Some(reason.to_owned()),
    };
    let comparison = match (staged, track) {
        (None, _) => return Err(OpError::SourceMissing.into()),
        (_, None) => unlike("the track no longer exists"),
        (_, Some((_, true))) => unlike("the track's file is missing"),
        (Some(staged), Some((path, false))) => {
            let new = LibraryPath::from_stored(staged).resolve(&roots.staging);
            let old = LibraryPath::from_stored(path).resolve(&roots.library);
            let compared = tokio::task::spawn_blocking(move || {
                heron_analysis::offset::compare_files(&old, &new)
            })
            .await?;
            match compared {
                Ok(comparison) => StagedReplacement {
                    track_id,
                    same_audio: comparison.same_audio(),
                    offset_ms: comparison.offset_ms,
                    score: comparison.score,
                    reason: None,
                },
                Err(error) => unlike(&format!("cannot compare the audio: {error}")),
            }
        }
    };
    sqlx::query(
        "UPDATE staged_files SET replacement = ?
         WHERE id = ? AND COALESCE(replaces_track_id, duplicate_of_track_id) = ?",
    )
    .bind(serde_json::to_string(&comparison).unwrap_or_default())
    .bind(file_id)
    .bind(track_id)
    .execute(pool)
    .await?;
    Ok(comparison)
}

/// Compares the ready buffer files uploaded for a track, or found in the
/// library, with that track, when not done yet. Returns how many were.
pub async fn compare_waiting(pool: &MySqlPool, roots: &Roots) -> Result<u64, Error> {
    let due: Vec<(u64, u64)> = sqlx::query_as(
        "SELECT id, track FROM (
             SELECT id, COALESCE(replaces_track_id, duplicate_of_track_id) AS track,
                    JSON_EXTRACT(replacement, '$.track_id') AS compared
             FROM staged_files WHERE status = 'ready') f
         WHERE track IS NOT NULL AND (compared IS NULL OR compared <> track)
         ORDER BY id LIMIT ?",
    )
    .bind(COMPARED_PER_PASS)
    .fetch_all(pool)
    .await?;
    let mut compared = 0;
    for (file_id, track_id) in due {
        compare(pool, roots, file_id, track_id).await?;
        compared += 1;
    }
    Ok(compared)
}

/// A buffer file claimed for a replacement.
struct Claimed {
    file_id: u64,
    name: String,
    staged_path: LibraryPath,
    track_id: u64,
    offset_ms: Option<i32>,
    chromaprint: Option<Vec<u8>>,
}

/// Replaces the files of the tracks the buffer files `file_ids` are bound
/// to (`replaces_track_id`, else the track they were found as), as one
/// `replace` batch. A file whose audio is not its track's is skipped
/// unless `confirm`.
pub async fn replace(
    pool: &MySqlPool,
    roots: &Roots,
    file_ids: &[u64],
    confirm: bool,
) -> Result<BatchReport, Error> {
    let batch_id = journal::create_batch(pool, BatchKind::Replace, None).await?;
    let mut report = BatchReport {
        batch_id,
        ..BatchReport::default()
    };
    let mut claimed = Vec::new();
    for &file_id in file_ids {
        if let Some(file) = claim(pool, roots, file_id, confirm, &mut report).await? {
            claimed.push(file);
        }
    }
    for chunk in claimed.chunks(LOCK_CHUNK) {
        let lock = LibraryLock::acquire(pool, "librarian").await?;
        for file in chunk {
            let outcome = replace_one(pool, roots, batch_id, file).await;
            if let Err(error) = &outcome {
                set_ready(pool, file.file_id, Some(&error.to_string())).await?;
            }
            record(&mut report, &file.name, outcome)?;
        }
        lock.release().await?;
    }
    journal::finish_batch(pool, batch_id).await?;
    if report.done > 0 {
        let analysis = heron_analysis::jobs::load_settings(pool).await?;
        heron_analysis::jobs::enqueue_stale(pool, &analysis).await?;
    }
    tracing::info!(
        batch_id,
        done = report.done,
        skipped = report.skipped.len(),
        "tracks' files replaced"
    );
    Ok(report)
}

fn record(report: &mut BatchReport, name: &str, outcome: Result<(), OpError>) -> Result<(), Error> {
    match outcome {
        Ok(()) => report.done += 1,
        // The database is unreachable: stop, recovery finishes what started.
        Err(OpError::Database(error)) => return Err(error.into()),
        Err(error) => {
            tracing::warn!(name, %error, "file not replaced");
            report.skipped.push(SkippedFile {
                path: name.to_owned(),
                reason: error.to_string(),
            });
        }
    }
    Ok(())
}

async fn set_ready(pool: &MySqlPool, file_id: u64, error: Option<&str>) -> Result<(), sqlx::Error> {
    sqlx::query(
        "UPDATE staged_files SET status = 'ready', error = ? WHERE id = ? AND status = 'replacing'",
    )
    .bind(error.map(|error| error.chars().take(1_000).collect::<String>()))
    .bind(file_id)
    .execute(pool)
    .await?;
    Ok(())
}

/// Claims a ready file bound to a track, compared with it. `None` (and
/// the reason in `report`) when it cannot replace its track's file now.
async fn claim(
    pool: &MySqlPool,
    roots: &Roots,
    file_id: u64,
    confirm: bool,
    report: &mut BatchReport,
) -> Result<Option<Claimed>, Error> {
    let claimed = sqlx::query(
        "UPDATE staged_files
         SET status = 'replacing',
             replaces_track_id = COALESCE(replaces_track_id, duplicate_of_track_id)
         WHERE id = ? AND status = 'ready'
           AND COALESCE(replaces_track_id, duplicate_of_track_id) IS NOT NULL",
    )
    .bind(file_id)
    .execute(pool)
    .await?
    .rows_affected();
    let row = sqlx::query(
        "SELECT f.original_name, CAST(f.status AS CHAR) AS status, f.staged_path,
                f.replaces_track_id, CAST(f.replacement AS CHAR) AS replacement, f.chromaprint,
                t.deleted_at IS NOT NULL AS deleted
         FROM staged_files f LEFT JOIN tracks t ON t.id = f.replaces_track_id
         WHERE f.id = ?",
    )
    .bind(file_id)
    .fetch_optional(pool)
    .await?;
    let Some(row) = row else {
        report.skipped.push(SkippedFile {
            path: format!("file {file_id}"),
            reason: "not in the buffer zone".into(),
        });
        return Ok(None);
    };
    let name: String = row.try_get("original_name")?;
    let mut skip = |reason: String| {
        report.skipped.push(SkippedFile {
            path: name.clone(),
            reason,
        });
    };
    if claimed == 0 {
        let status: String = row.try_get("status")?;
        skip(if status == "ready" {
            "no track to replace the file of".into()
        } else {
            format!("not ready to replace a file ({status})")
        });
        return Ok(None);
    }
    let Some(track_id) = row.try_get::<Option<u64>, _>("replaces_track_id")? else {
        set_ready(pool, file_id, None).await?;
        skip("no track to replace the file of".into());
        return Ok(None);
    };
    if row.try_get::<Option<bool>, _>("deleted")? != Some(false) {
        set_ready(pool, file_id, None).await?;
        skip("the track is in the trash".into());
        return Ok(None);
    }
    let stored: Option<StagedReplacement> = row
        .try_get::<Option<String>, _>("replacement")?
        .and_then(|json| serde_json::from_str(&json).ok())
        .filter(|comparison: &StagedReplacement| comparison.track_id == track_id);
    let comparison = match stored {
        Some(comparison) => comparison,
        None => compare(pool, roots, file_id, track_id).await?,
    };
    if !comparison.same_audio && !confirm {
        set_ready(pool, file_id, None).await?;
        skip(match comparison.reason {
            Some(reason) => format!("{reason}: confirm to replace it anyway"),
            None => "its audio is not the track's: confirm to replace it anyway".into(),
        });
        return Ok(None);
    }
    Ok(Some(Claimed {
        file_id,
        name: name.clone(),
        staged_path: LibraryPath::from_stored(row.try_get("staged_path")?),
        track_id,
        offset_ms: comparison.offset_ms,
        chromaprint: row.try_get("chromaprint")?,
    }))
}

/// Where a replaced file waits in the trash.
fn trash_path(batch_id: u64, path: &LibraryPath) -> LibraryPath {
    LibraryPath::from_stored(format!("{TRASH_DIR}/{batch_id}/{path}"))
}

/// The old file's name with the new file's extension, ` (2)`… when taken
/// by another file or track. The old path itself is free: the old file
/// goes to the trash first.
async fn target_path(
    pool: &MySqlPool,
    roots: &Roots,
    old: &LibraryPath,
    staged: &LibraryPath,
    track_id: u64,
) -> Result<LibraryPath, sqlx::Error> {
    let (_, extension) = crate::organize::stem_and_extension(Path::new(staged.as_str()));
    let desired = match old.as_str().rsplit_once('.') {
        Some((stem, _)) if !stem.ends_with('/') => format!("{stem}.{extension}"),
        _ => format!("{old}.{extension}"),
    };
    for suffix in 1.. {
        let candidate = if suffix == 1 {
            desired.clone()
        } else {
            crate::layout::with_suffix(&desired, suffix)
        };
        let path = LibraryPath::from_stored(candidate);
        if path == *old || journal::is_free_for(pool, roots, &path, Some(track_id)).await? {
            return Ok(path);
        }
    }
    unreachable!("an unbounded range always ends with a free path")
}

/// Writes the tags of `old` (identification's, the genre, ISRC, label,
/// BPM and mood, and the embedded cover when it is a JPEG) into the buffer
/// file `staged`, through a copy swapped in.
fn copy_tags(old: &Path, staged: &Path) -> Result<(), OpError> {
    let read = tags::read(old)?;
    let fields = tags::read_fields(old, FIELDS)?;
    let extension = staged
        .extension()
        .and_then(std::ffi::OsStr::to_str)
        .unwrap_or("tmp");
    let name = staged
        .file_name()
        .and_then(std::ffi::OsStr::to_str)
        .unwrap_or("file");
    let temp = staged.with_file_name(format!(".heron-replace-{:x}.{extension}", hash(name)));
    let _ = std::fs::remove_file(&temp);
    fsops::copy_verified(staged, &temp)?;
    let written = (|| {
        let jpeg = read
            .cover
            .as_deref()
            .filter(|cover| cover.starts_with(&[0xFF, 0xD8]));
        let cover = jpeg.map_or(Cover::Keep, Cover::Embed);
        tags::write(&temp, &read.tags, cover)?;
        tags::write_fields(&temp, &fields)?;
        fsops::sync_file(&temp)?;
        std::fs::rename(&temp, staged)?;
        Ok::<_, OpError>(())
    })();
    if written.is_err() {
        let _ = std::fs::remove_file(&temp);
    }
    written
}

fn hash(name: &str) -> u64 {
    use std::hash::{Hash, Hasher};
    let mut hasher = std::collections::hash_map::DefaultHasher::new();
    name.hash(&mut hasher);
    hasher.finish()
}

/// Replaces one track's file. Hold the library lock.
async fn replace_one(
    pool: &MySqlPool,
    roots: &Roots,
    batch_id: u64,
    file: &Claimed,
) -> Result<(), OpError> {
    let (path, points_to_check): (String, bool) =
        sqlx::query_as("SELECT path, points_to_check FROM tracks WHERE id = ?")
            .bind(file.track_id)
            .fetch_one(pool)
            .await?;
    let old = LibraryPath::from_stored(path);
    let old_abs = old.resolve(&roots.library);
    let present = tokio::fs::metadata(&old_abs)
        .await
        .is_ok_and(|metadata| metadata.is_file());
    let staged_abs = file.staged_path.resolve(&roots.staging);
    if !staged_abs.is_file() {
        return Err(OpError::SourceMissing);
    }
    let target = target_path(pool, roots, &old, &file.staged_path, file.track_id).await?;
    let trash = trash_path(batch_id, &old);
    if present {
        let (old_abs, staged_abs) = (old_abs.clone(), staged_abs.clone());
        tokio::task::spawn_blocking(move || copy_tags(&old_abs, &staged_abs))
            .await
            .map_err(|error| OpError::Io(std::io::Error::other(error.to_string())))??;
    }

    let points = load_points(pool, file.track_id).await?;
    let replacement_id = sqlx::query(
        "INSERT INTO track_replacements
             (batch_id, track_id, staged_file_id, staged_path, old_path, trash_path, new_path,
              offset_ms, points_before, points_to_check)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)",
    )
    .bind(batch_id)
    .bind(file.track_id)
    .bind(file.file_id)
    .bind(file.staged_path.as_str())
    .bind(old.as_str())
    .bind(trash.as_str())
    .bind(target.as_str())
    .bind(file.offset_ms)
    .bind(serde_json::to_string(&points).unwrap_or_default())
    .bind(points_to_check)
    .execute(pool)
    .await?
    .last_insert_id();
    journal::crash_point("replacement_recorded");

    if present
        && let Err(error) = journal::move_loose_file(pool, roots, batch_id, &old, &trash).await
    {
        fail(pool, replacement_id, &error.to_string()).await?;
        return Err(error);
    }
    journal::crash_point("old_file_trashed");
    let operation = Operation {
        batch_id,
        subject: Subject::Existing(file.track_id),
        from: Origin::Staging(file.staged_path.clone()),
        to: target,
        retag: None,
        expected_stamp: None,
    };
    if let Err(error) = journal::execute(pool, roots, operation).await {
        if present {
            journal::move_loose_file_for(pool, roots, batch_id, &trash, &old, Some(file.track_id))
                .await?;
        }
        fail(pool, replacement_id, &error.to_string()).await?;
        return Err(error);
    }
    journal::crash_point("new_file_filed");
    if let Some(chromaprint) = &file.chromaprint {
        sqlx::query(
            "INSERT INTO track_fingerprints (track_id, chromaprint) VALUES (?, ?)
             ON DUPLICATE KEY UPDATE chromaprint = VALUES(chromaprint)",
        )
        .bind(file.track_id)
        .bind(chromaprint)
        .execute(pool)
        .await?;
    }
    finish(pool, replacement_id).await?;
    if let Some(parent) = staged_abs.parent() {
        fsops::remove_empty_dirs(parent, &roots.staging);
    }
    Ok(())
}

async fn fail(pool: &MySqlPool, replacement_id: u64, error: &str) -> Result<(), sqlx::Error> {
    sqlx::query("UPDATE track_replacements SET status = 'failed', error = ? WHERE id = ?")
        .bind(error.chars().take(1_000).collect::<String>())
        .bind(replacement_id)
        .execute(pool)
        .await?;
    Ok(())
}

/// A replacement as recorded.
struct Recorded {
    id: u64,
    batch_id: u64,
    track_id: u64,
    staged_file_id: Option<u64>,
    staged_path: LibraryPath,
    old_path: LibraryPath,
    trash_path: LibraryPath,
    offset_ms: Option<i32>,
    points_before: Points,
    points_to_check: bool,
}

async fn load(pool: &MySqlPool, id: u64) -> Result<Recorded, sqlx::Error> {
    let row = sqlx::query(
        "SELECT id, batch_id, track_id, staged_file_id, staged_path, old_path, trash_path,
                offset_ms, CAST(points_before AS CHAR) AS points_before,
                points_to_check
         FROM track_replacements WHERE id = ?",
    )
    .bind(id)
    .fetch_one(pool)
    .await?;
    let points: String = row.try_get("points_before")?;
    Ok(Recorded {
        id: row.try_get("id")?,
        batch_id: row.try_get("batch_id")?,
        track_id: row.try_get("track_id")?,
        staged_file_id: row.try_get("staged_file_id")?,
        staged_path: LibraryPath::from_stored(row.try_get("staged_path")?),
        old_path: LibraryPath::from_stored(row.try_get("old_path")?),
        trash_path: LibraryPath::from_stored(row.try_get("trash_path")?),
        offset_ms: row.try_get("offset_ms")?,
        points_before: serde_json::from_str(&points).unwrap_or_default(),
        points_to_check: row.try_get("points_to_check")?,
    })
}

/// The track points at its new file: its points move, it is analyzed
/// again, and the buffer file is done.
async fn finish(pool: &MySqlPool, replacement_id: u64) -> Result<(), sqlx::Error> {
    let recorded = load(pool, replacement_id).await?;
    let duration_ms: Option<u32> =
        sqlx::query_scalar("SELECT duration_ms FROM tracks WHERE id = ?")
            .bind(recorded.track_id)
            .fetch_one(pool)
            .await?;
    let before = recorded.points_before;
    let (points, check) = match recorded.offset_ms {
        Some(offset) => before.shifted(offset, duration_ms),
        None => (before, before.any()),
    };
    let mut tx = pool.begin().await?;
    save_points(&mut tx, recorded.track_id, &points).await?;
    sqlx::query("UPDATE tracks SET points_to_check = points_to_check OR ? WHERE id = ?")
        .bind(check)
        .bind(recorded.track_id)
        .execute(&mut *tx)
        .await?;
    // Another file: its cue points are wrong until it is analyzed.
    sqlx::query("DELETE FROM track_analysis WHERE track_id = ?")
        .bind(recorded.track_id)
        .execute(&mut *tx)
        .await?;
    if let Some(file_id) = recorded.staged_file_id {
        sqlx::query(
            "UPDATE staged_files SET status = 'replaced', track_id = ?, error = NULL WHERE id = ?",
        )
        .bind(recorded.track_id)
        .bind(file_id)
        .execute(&mut *tx)
        .await?;
    }
    sqlx::query("UPDATE track_replacements SET status = 'done', error = NULL WHERE id = ?")
        .bind(replacement_id)
        .execute(&mut *tx)
        .await?;
    tx.commit().await
}

/// Whether a batch is a `replace` batch, undone by [`undo`].
pub(crate) async fn is_replace(pool: &MySqlPool, batch: u64) -> Result<bool, sqlx::Error> {
    let kind: Option<String> =
        sqlx::query_scalar("SELECT CAST(kind AS CHAR) FROM library_batches WHERE id = ?")
            .bind(batch)
            .fetch_optional(pool)
            .await?;
    Ok(kind.as_deref() == Some("replace"))
}

/// Undoes the replacements of `batch`, as the undo batch `undo_batch`.
pub(crate) async fn undo(
    pool: &MySqlPool,
    roots: &Roots,
    batch: u64,
    undo_batch: u64,
) -> Result<BatchReport, Error> {
    let ids: Vec<u64> = sqlx::query_scalar(
        "SELECT id FROM track_replacements
         WHERE batch_id = ? AND status IN ('done', 'undoing') ORDER BY id DESC",
    )
    .bind(batch)
    .fetch_all(pool)
    .await?;
    let mut report = BatchReport {
        batch_id: undo_batch,
        ..BatchReport::default()
    };
    for chunk in ids.chunks(LOCK_CHUNK) {
        let lock = LibraryLock::acquire(pool, "librarian").await?;
        for &id in chunk {
            let recorded = load(pool, id).await?;
            let name = recorded.old_path.to_string();
            let outcome = undo_one(pool, roots, undo_batch, &recorded).await;
            record(&mut report, &name, outcome)?;
        }
        lock.release().await?;
    }
    fsops::remove_empty_dirs(
        &LibraryPath::from_stored(format!("{TRASH_DIR}/{batch}")).resolve(&roots.library),
        &roots.library,
    );
    if report.done > 0 {
        let analysis = heron_analysis::jobs::load_settings(pool).await?;
        heron_analysis::jobs::enqueue_stale(pool, &analysis).await?;
    }
    tracing::info!(
        batch,
        undo_batch,
        done = report.done,
        skipped = report.skipped.len(),
        "replacements undone"
    );
    Ok(report)
}

/// Whether the old file went to the trash (the track had one).
async fn old_trashed(pool: &MySqlPool, recorded: &Recorded) -> Result<bool, sqlx::Error> {
    let found: Option<i32> = sqlx::query_scalar(
        "SELECT 1 FROM library_moves
         WHERE batch_id = ? AND track_id IS NULL AND from_path = ? AND to_path = ?
           AND status = 'done' LIMIT 1",
    )
    .bind(recorded.batch_id)
    .bind(recorded.old_path.as_str())
    .bind(recorded.trash_path.as_str())
    .fetch_optional(pool)
    .await?;
    Ok(found.is_some())
}

async fn track_path(pool: &MySqlPool, track_id: u64) -> Result<Option<String>, sqlx::Error> {
    sqlx::query_scalar("SELECT path FROM tracks WHERE id = ?")
        .bind(track_id)
        .fetch_optional(pool)
        .await
}

/// Whether the old file is back from the trash, by an undo (perhaps one
/// interrupted before it recorded it).
async fn brought_back(pool: &MySqlPool, recorded: &Recorded) -> Result<bool, sqlx::Error> {
    let found: Option<i32> = sqlx::query_scalar(
        "SELECT 1 FROM library_moves
         WHERE track_id = ? AND from_root = 'library' AND from_path = ? AND status = 'done'
         LIMIT 1",
    )
    .bind(recorded.track_id)
    .bind(recorded.trash_path.as_str())
    .fetch_optional(pool)
    .await?;
    Ok(found.is_some())
}

/// Undoes one replacement, or finishes undoing it. Hold the library lock.
async fn undo_one(
    pool: &MySqlPool,
    roots: &Roots,
    undo_batch: u64,
    recorded: &Recorded,
) -> Result<(), OpError> {
    let trashed = old_trashed(pool, recorded).await?;
    if !(trashed && brought_back(pool, recorded).await?) {
        if trashed && !recorded.trash_path.resolve(&roots.library).is_file() {
            return Err(OpError::SourceMissing);
        }
        if recorded.staged_file_id.is_none() {
            return Err(OpError::Io(std::io::Error::other(
                "the buffer file it came from is gone",
            )));
        }
        sqlx::query("UPDATE track_replacements SET status = 'undoing' WHERE id = ?")
            .bind(recorded.id)
            .execute(pool)
            .await?;
        back_to_buffer(pool, roots, recorded).await?;
        journal::crash_point("new_file_returned");
        bring_back(pool, roots, undo_batch, recorded, trashed).await?;
    }
    finish_undo(pool, recorded).await?;
    Ok(())
}

/// The track's file (the new one: the old one is in the trash, or never
/// was) goes back to the buffer zone, where it came from.
async fn back_to_buffer(
    pool: &MySqlPool,
    roots: &Roots,
    recorded: &Recorded,
) -> Result<(), OpError> {
    let Some(current) = track_path(pool, recorded.track_id).await? else {
        return Ok(());
    };
    let current = LibraryPath::from_stored(current);
    let new = current.resolve(&roots.library);
    if !new.is_file() {
        return Ok(());
    }
    let mut staged = recorded.staged_path.clone();
    for suffix in 2.. {
        if !staged.resolve(&roots.staging).exists() {
            break;
        }
        staged = LibraryPath::from_stored(crate::layout::with_suffix(
            recorded.staged_path.as_str(),
            suffix,
        ));
    }
    let to = staged.resolve(&roots.staging);
    let moved = tokio::task::spawn_blocking(move || move_out(&new, &to))
        .await
        .map_err(|error| OpError::Io(std::io::Error::other(error.to_string())))?;
    moved?;
    if let Some(file_id) = recorded.staged_file_id {
        sqlx::query("UPDATE staged_files SET staged_path = ? WHERE id = ?")
            .bind(staged.as_str())
            .bind(file_id)
            .execute(pool)
            .await?;
    }
    if let Some(parent) = current.resolve(&roots.library).parent() {
        fsops::remove_empty_dirs(parent, &roots.library);
    }
    Ok(())
}

/// Moves `from` to `to` without replacing a file: a rename, or a verified
/// copy then removal across file systems.
fn move_out(from: &Path, to: &Path) -> std::io::Result<()> {
    if let Some(parent) = to.parent() {
        std::fs::create_dir_all(parent)?;
    }
    match fsops::rename_no_replace(from, to) {
        Ok(()) => {}
        Err(error)
            if matches!(
                error.kind(),
                ErrorKind::CrossesDevices | ErrorKind::Unsupported
            ) =>
        {
            fsops::copy_verified(from, to)?;
            std::fs::remove_file(from)?;
        }
        Err(error) => return Err(error),
    }
    if let Some(parent) = to.parent() {
        fsops::sync_dir(parent);
    }
    Ok(())
}

/// The track points at its old file again, back from the trash, or at its
/// old path when it had no file.
async fn bring_back(
    pool: &MySqlPool,
    roots: &Roots,
    undo_batch: u64,
    recorded: &Recorded,
    trashed: bool,
) -> Result<(), OpError> {
    if trashed {
        let operation = Operation {
            batch_id: undo_batch,
            subject: Subject::Existing(recorded.track_id),
            from: Origin::Library(recorded.trash_path.clone()),
            to: recorded.old_path.clone(),
            retag: None,
            expected_stamp: None,
        };
        journal::execute(pool, roots, operation).await?;
    } else {
        sqlx::query(
            "UPDATE tracks SET path = ?, missing_since = COALESCE(missing_since, NOW(6))
             WHERE id = ?",
        )
        .bind(recorded.old_path.as_str())
        .bind(recorded.track_id)
        .execute(pool)
        .await?;
    }
    Ok(())
}

/// The points as they were, the buffer file ready again.
async fn finish_undo(pool: &MySqlPool, recorded: &Recorded) -> Result<(), sqlx::Error> {
    let mut tx = pool.begin().await?;
    save_points(&mut tx, recorded.track_id, &recorded.points_before).await?;
    sqlx::query("UPDATE tracks SET points_to_check = ? WHERE id = ?")
        .bind(recorded.points_to_check)
        .bind(recorded.track_id)
        .execute(&mut *tx)
        .await?;
    sqlx::query("DELETE FROM track_analysis WHERE track_id = ?")
        .bind(recorded.track_id)
        .execute(&mut *tx)
        .await?;
    if let Some(file_id) = recorded.staged_file_id {
        sqlx::query(
            "UPDATE staged_files SET status = 'ready', track_id = NULL, error = NULL WHERE id = ?",
        )
        .bind(file_id)
        .execute(&mut *tx)
        .await?;
    }
    sqlx::query(
        "UPDATE library_moves SET status = 'undone'
         WHERE batch_id = ? AND status = 'done'
           AND ((track_id IS NULL AND from_path = ?) OR (from_root = 'staging' AND from_path = ?))",
    )
    .bind(recorded.batch_id)
    .bind(recorded.old_path.as_str())
    .bind(recorded.staged_path.as_str())
    .execute(&mut *tx)
    .await?;
    sqlx::query("UPDATE track_replacements SET status = 'undone' WHERE id = ?")
        .bind(recorded.id)
        .execute(&mut *tx)
        .await?;
    tx.commit().await
}

/// What [`recover`] did.
#[derive(Clone, Copy, Debug, Default, PartialEq, Eq)]
pub struct ReplaceRecovery {
    /// Replacements finished.
    pub finished: u64,
    /// Replacements rolled back: the track kept its old file.
    pub rolled_back: u64,
    /// Undos finished.
    pub undone: u64,
}

/// Finishes or rolls back the replacements and undos a crash interrupted.
/// Run it at startup, after [`journal::recover`], holding the library lock.
pub async fn recover(pool: &MySqlPool, roots: &Roots) -> Result<ReplaceRecovery, Error> {
    let mut recovery = ReplaceRecovery::default();
    let pending: Vec<u64> = sqlx::query_scalar(
        "SELECT id FROM track_replacements WHERE status IN ('pending', 'undoing') ORDER BY id",
    )
    .fetch_all(pool)
    .await?;
    for id in pending {
        let recorded = load(pool, id).await?;
        let status: String =
            sqlx::query_scalar("SELECT CAST(status AS CHAR) FROM track_replacements WHERE id = ?")
                .bind(id)
                .fetch_one(pool)
                .await?;
        if status == "pending" {
            if filed(pool, &recorded).await? {
                finish(pool, id).await?;
                recovery.finished += 1;
            } else {
                let in_trash = recorded.trash_path.resolve(&roots.library);
                if in_trash.is_file() {
                    journal::move_loose_file_for(
                        pool,
                        roots,
                        recorded.batch_id,
                        &recorded.trash_path,
                        &recorded.old_path,
                        Some(recorded.track_id),
                    )
                    .await?;
                }
                fail(pool, id, "interrupted: replace it again").await?;
                if let Some(file_id) = recorded.staged_file_id {
                    let there = recorded.staged_path.resolve(&roots.staging).is_file();
                    sqlx::query("UPDATE staged_files SET status = ?, error = ? WHERE id = ?")
                        .bind(if there { "ready" } else { "failed" })
                        .bind(if there {
                            "interrupted: replace it again"
                        } else {
                            "the file is gone"
                        })
                        .bind(file_id)
                        .execute(pool)
                        .await?;
                }
                recovery.rolled_back += 1;
            }
            continue;
        }
        // An undo: this replacement's is finished, so the track has a file;
        // asking for the undo again resumes the batch's.
        let resumed: Option<u64> = sqlx::query_scalar(
            "SELECT id FROM library_batches WHERE undoes = ? AND finished_at IS NULL",
        )
        .bind(recorded.batch_id)
        .fetch_optional(pool)
        .await?;
        let undo_batch = match resumed {
            Some(id) => id,
            None => journal::create_batch(pool, BatchKind::Undo, Some(recorded.batch_id)).await?,
        };
        match undo_one(pool, roots, undo_batch, &recorded).await {
            Ok(()) => recovery.undone += 1,
            Err(OpError::Database(error)) => return Err(error.into()),
            Err(error) => {
                tracing::warn!(id, %error, "an interrupted undo of a replacement cannot finish");
                sqlx::query(
                    "UPDATE track_replacements SET status = 'done', error = ? WHERE id = ?",
                )
                .bind(error.to_string())
                .bind(id)
                .execute(pool)
                .await?;
            }
        }
    }
    // Claimed, but stopped before anything was recorded.
    sqlx::query(
        "UPDATE staged_files f SET status = 'ready'
         WHERE f.status = 'replacing' AND NOT EXISTS (
             SELECT 1 FROM track_replacements r
             WHERE r.staged_file_id = f.id AND r.status IN ('pending', 'undoing'))",
    )
    .execute(pool)
    .await?;
    if recovery != ReplaceRecovery::default() {
        tracing::info!(?recovery, "recovered interrupted replacements");
    }
    Ok(recovery)
}

/// Whether the buffer file was filed for the track ([`journal::recover`]
/// settled any move a crash cut short).
async fn filed(pool: &MySqlPool, recorded: &Recorded) -> Result<bool, sqlx::Error> {
    let found: Option<i32> = sqlx::query_scalar(
        "SELECT 1 FROM library_moves
         WHERE batch_id = ? AND track_id = ? AND from_root = 'staging' AND from_path = ?
           AND status = 'done' LIMIT 1",
    )
    .bind(recorded.batch_id)
    .bind(recorded.track_id)
    .bind(recorded.staged_path.as_str())
    .fetch_optional(pool)
    .await?;
    Ok(found.is_some())
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn points_move_by_the_offset_and_those_outside_the_file_are_dropped() {
        let points = Points {
            cue_in_ms: Some(100),
            cue_out_ms: Some(200_000),
            intro_ms: Some(12_000),
            hook_in_ms: Some(60_000),
            hook_out_ms: Some(199_900),
            ..Points::default()
        };
        let (moved, dropped) = points.shifted(250, Some(300_000));
        assert!(!dropped);
        assert_eq!(moved.cue_in_ms, Some(350));
        assert_eq!(moved.intro_ms, Some(12_250));
        assert_eq!(moved.hook_out_ms, Some(200_150));

        // Earlier: the cue-in falls before the start.
        let (moved, dropped) = points.shifted(-150, Some(300_000));
        assert!(dropped);
        assert_eq!(moved.cue_in_ms, None);
        assert_eq!(moved.intro_ms, Some(11_850));

        // A shorter file: the cue-out and the hook's end fall past it, and
        // the hook goes as a whole.
        let (moved, dropped) = points.shifted(0, Some(199_000));
        assert!(dropped);
        assert_eq!(moved.cue_out_ms, None);
        assert_eq!((moved.hook_in_ms, moved.hook_out_ms), (None, None));
        assert_eq!(moved.intro_ms, Some(12_000));

        assert!(!Points::default().any());
        assert!(points.any());
    }
}
