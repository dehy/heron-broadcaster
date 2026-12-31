// SPDX-License-Identifier: AGPL-3.0-or-later

//! Tags edited from the browser: the fields are written into the files in
//! place, as one batch that can be undone byte for byte. Files are not
//! moved (organizing the library files them by their new tags) and keep
//! their track: ID, analysis, categories and history.
//!
//! The API saved the values in the database first (`track_tag_overrides`):
//! those the file has now are marked ([`details::in_file`]), the others stay
//! pending, and [`write_overrides`] tries them again.

use heron_core::library::{BatchReport, FieldValues, SkippedFile, TagField};
use heron_core::{FileStamp, LibraryPath};
use heron_library::{LibraryLock, details, tags};
use sqlx::{MySqlPool, Row};

use crate::journal::{
    self, BatchKind, Operation, Origin, Retag, RetagCover, Roots, Subject, TagChange,
};
use crate::organize::{self, Error, LOCK_CHUNK};

/// Writes `set`, and each track's own `from_details`, into the files of
/// `track_ids`.
pub async fn apply(
    pool: &MySqlPool,
    roots: &Roots,
    track_ids: &[u64],
    set: &FieldValues,
    from_details: &[TagField],
) -> Result<BatchReport, Error> {
    let edits: Vec<(u64, &FieldValues)> = track_ids.iter().map(|&id| (id, set)).collect();
    run(pool, roots, &edits, from_details).await
}

/// Writes the tags set by hand that the files do not have into them, as one
/// `edit` batch. Tracks in the trash are left out.
///
/// shortcut: the MusicBrainz IDs of a match whose file could not be written
/// stay in the database only; reviewing the track again writes them.
pub async fn write_overrides(pool: &MySqlPool, roots: &Roots) -> Result<BatchReport, Error> {
    let in_library: std::collections::HashSet<u64> = sqlx::query_scalar(
        "SELECT DISTINCT o.track_id FROM track_tag_overrides o
         JOIN tracks t ON t.id = o.track_id WHERE t.deleted_at IS NULL",
    )
    .fetch_all(pool)
    .await?
    .into_iter()
    .collect();
    let mut all: Vec<(u64, FieldValues)> = details::all_overrides(pool)
        .await?
        .into_iter()
        .filter(|(id, _)| in_library.contains(id))
        .collect();
    all.sort_unstable_by_key(|(id, _)| *id);
    let edits: Vec<(u64, &FieldValues)> = all.iter().map(|(id, set)| (*id, set)).collect();
    run(pool, roots, &edits, &[]).await
}

async fn run(
    pool: &MySqlPool,
    roots: &Roots,
    edits: &[(u64, &FieldValues)],
    from_details: &[TagField],
) -> Result<BatchReport, Error> {
    let batch_id = journal::create_batch(pool, BatchKind::Edit, None).await?;
    let mut report = BatchReport {
        batch_id,
        ..BatchReport::default()
    };
    for chunk in edits.chunks(LOCK_CHUNK) {
        let lock = LibraryLock::acquire(pool, "librarian").await?;
        for &(track_id, set) in chunk {
            let edit = Edit {
                track_id,
                set,
                from_details,
            };
            edit_one(pool, roots, batch_id, edit, &mut report).await?;
        }
        lock.release().await?;
    }
    journal::finish_batch(pool, batch_id).await?;
    tracing::info!(
        batch_id,
        done = report.done,
        unchanged = report.unchanged,
        skipped = report.skipped.len(),
        "tags edited"
    );
    Ok(report)
}

/// One track's edit.
struct Edit<'a> {
    track_id: u64,
    set: &'a FieldValues,
    from_details: &'a [TagField],
}

async fn edit_one(
    pool: &MySqlPool,
    roots: &Roots,
    batch_id: u64,
    edit: Edit<'_>,
    report: &mut BatchReport,
) -> Result<(), Error> {
    let Edit {
        track_id,
        set,
        from_details,
    } = edit;
    let row = sqlx::query(
        "SELECT t.path, t.missing_since IS NOT NULL AS missing, t.file_size, t.file_mtime_us,
                COALESCE(hi.value, mb.isrc) AS isrc,
                COALESCE(hl.value, mb.record_label) AS record_label, CAST(COALESCE(p.bpm, a.bpm) AS DOUBLE) AS bpm, p.mood
         FROM tracks t
         LEFT JOIN track_musicbrainz mb ON mb.track_id = t.id
         LEFT JOIN track_tag_overrides hi ON hi.track_id = t.id AND hi.field = 'isrc'
         LEFT JOIN track_tag_overrides hl ON hl.track_id = t.id AND hl.field = 'record_label'
         LEFT JOIN track_programming p ON p.track_id = t.id
         LEFT JOIN track_analysis a ON a.track_id = t.id
         WHERE t.id = ?",
    )
    .bind(track_id)
    .fetch_optional(pool)
    .await?;
    let Some(row) = row else {
        report.skipped.push(SkippedFile {
            path: format!("track {track_id}"),
            reason: "the track no longer exists".into(),
        });
        return Ok(());
    };
    let path = LibraryPath::from_stored(row.try_get("path")?);
    if row.try_get::<bool, _>("missing")? {
        report.skipped.push(SkippedFile {
            path: path.to_string(),
            reason: "the file is missing".into(),
        });
        return Ok(());
    }

    let mut applied = set.clone();
    for &field in from_details {
        let value = match field {
            TagField::Isrc => row.try_get::<Option<String>, _>("isrc")?,
            TagField::RecordLabel => row.try_get("record_label")?,
            TagField::Bpm => row
                .try_get::<Option<f64>, _>("bpm")?
                .and_then(|bpm| field.normalize(&bpm.to_string()).ok()),
            TagField::Mood => row.try_get("mood")?,
            _ => None,
        };
        // A detail Heron does not have leaves the file's value alone.
        if let Some(value) = value {
            applied.insert(field, Some(value));
        }
    }
    if applied.is_empty() {
        report.unchanged += 1;
        return Ok(());
    }

    let absolute = path.resolve(&roots.library);
    let fields: Vec<TagField> = applied.keys().copied().collect();
    let previous =
        tokio::task::spawn_blocking(move || tags::read_fields(&absolute, fields)).await?;
    let previous = match previous {
        Ok(previous) => previous,
        Err(error) => {
            report.skipped.push(SkippedFile {
                path: path.to_string(),
                reason: error.to_string(),
            });
            return Ok(());
        }
    };
    if previous == applied {
        details::in_file(&mut *pool.acquire().await?, track_id, &applied).await?;
        report.unchanged += 1;
        return Ok(());
    }
    // A file changed since the last scan is left alone: the scanner reads it first.
    let size: Option<u64> = row.try_get("file_size")?;
    let mtime_us: Option<i64> = row.try_get("file_mtime_us")?;
    let operation = Operation {
        batch_id,
        subject: Subject::Existing(track_id),
        from: Origin::Library(path.clone()),
        to: path.clone(),
        retag: Some(Retag {
            change: TagChange::Fields {
                previous,
                applied: applied.clone(),
            },
            cover: RetagCover::Keep,
            restore: None,
        }),
        expected_stamp: size
            .zip(mtime_us)
            .map(|(size, mtime_us)| FileStamp { size, mtime_us }),
    };
    let outcome = journal::execute(pool, roots, operation).await;
    if outcome.is_ok() {
        details::in_file(&mut *pool.acquire().await?, track_id, &applied).await?;
    }
    organize::record_outcome(report, path.as_str(), outcome)
}
