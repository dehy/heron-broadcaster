// SPDX-License-Identifier: AGPL-3.0-or-later

//! Applying a release picked on the review screen to a track whose
//! identification was not confident enough: the release's tags are written
//! into the file and it is filed where the layout says, as one batch that
//! can be undone like any other.

use std::collections::HashSet;

use heron_core::library::{BatchReport, SkippedFile};
use heron_core::{LibraryPath, LibrarySettings};
use heron_library::{LibraryLock, Tags, details, tags};

use crate::identify::{Identifier, IdentifyError};
use crate::import;
use crate::journal::{
    self, BatchKind, OpError, Operation, Origin, Retag, RetagCover, Roots, Subject, TagChange,
};
use crate::layout::{FileFacts, Layout};
use crate::organize;

#[derive(Debug, thiserror::Error)]
pub enum Error {
    #[error("database error: {0}")]
    Database(#[from] sqlx::Error),
    #[error(transparent)]
    Operation(#[from] OpError),
    #[error(transparent)]
    Identify(#[from] IdentifyError),
    #[error("{0}")]
    Refused(String),
    #[error("task failed: {0}")]
    Task(#[from] tokio::task::JoinError),
}

/// The release picked for a track, among its candidates.
#[derive(Clone, Debug)]
pub struct Choice {
    pub track_id: u64,
    pub release_id: String,
    pub recording_id: String,
    pub disc: Option<u32>,
    pub track: Option<u32>,
    /// Fields corrected by hand, written over the release's tags.
    pub fixes: heron_core::library::FieldValues,
}

/// The tags of a track's file, and those `choice` would give it.
#[derive(Debug, serde::Serialize)]
pub struct Preview {
    pub own: Tags,
    pub applied: Tags,
}

/// What [`apply`] would write, without the fixes: nothing is changed.
pub async fn preview(
    pool: &sqlx::MySqlPool,
    roots: &Roots,
    identifier: &Identifier,
    choice: &Choice,
) -> Result<Preview, Error> {
    let path: Option<String> = sqlx::query_scalar("SELECT path FROM tracks WHERE id = ?")
        .bind(choice.track_id)
        .fetch_optional(pool)
        .await?;
    let Some(path) = path else {
        return Err(Error::Refused(format!("no track {}", choice.track_id)));
    };
    let Some(identified) = identifier
        .release_tags(
            &choice.release_id,
            &choice.recording_id,
            choice.disc,
            choice.track,
        )
        .await?
    else {
        return Err(Error::Refused(
            "MusicBrainz does not list this recording on the release".into(),
        ));
    };
    let absolute = LibraryPath::from_stored(path).resolve(&roots.library);
    let mut read = tokio::task::spawn_blocking(move || tags::read(&absolute))
        .await?
        .map_err(OpError::from)?;
    details::apply_overrides(&mut read, &details::overrides(pool, choice.track_id).await?);
    let own = read.tags;
    let applied = import::merge(identified, &own);
    Ok(Preview { own, applied })
}

/// Applies `choice`. Takes the library lock for the file operation.
pub async fn apply(
    pool: &sqlx::MySqlPool,
    roots: &Roots,
    identifier: &Identifier,
    settings: &LibrarySettings,
    choice: &Choice,
) -> Result<BatchReport, Error> {
    let row: Option<(String, bool, Option<String>, Option<f64>)> = sqlx::query_as(
        "SELECT t.path, t.missing_since IS NOT NULL, CAST(i.status AS CHAR), i.score
         FROM tracks t LEFT JOIN track_identifications i ON i.track_id = t.id
         WHERE t.id = ?",
    )
    .bind(choice.track_id)
    .fetch_optional(pool)
    .await?;
    let Some((path, missing, status, score)) = row else {
        return Err(Error::Refused(format!("no track {}", choice.track_id)));
    };
    if missing {
        return Err(Error::Refused("the track's file is missing".into()));
    }
    // An identified or kept track can be pointed at a release again.
    if status.is_none() {
        return Err(Error::Refused("the track was never identified".into()));
    }

    let Some(identified) = identifier
        .release_tags(
            &choice.release_id,
            &choice.recording_id,
            choice.disc,
            choice.track,
        )
        .await?
    else {
        return Err(Error::Refused(
            "MusicBrainz does not list this recording on the release".into(),
        ));
    };
    let current = LibraryPath::from_stored(path);
    let absolute = current.resolve(&roots.library);
    let read = {
        let absolute = absolute.clone();
        tokio::task::spawn_blocking(move || tags::read(&absolute))
            .await?
            .map_err(OpError::from)?
    };
    let own: Tags = read.tags.clone();
    // The release's tags go over those set by hand, which fill its gaps.
    let mut by_hand = read.clone();
    details::apply_overrides(
        &mut by_hand,
        &details::overrides(pool, choice.track_id).await?,
    );
    let applied =
        crate::staging::apply_edits(&import::merge(identified, &by_hand.tags), &choice.fixes);
    // Embedding writes the cover into the file in this batch, so it waits
    // for it; `cover.jpg` alone follows in the background.
    let cover = if settings.embed_cover && !read.has_cover {
        identifier
            .cover(&choice.release_id)
            .await
            .unwrap_or_else(|error| {
                tracing::warn!(release = choice.release_id, %error, "cannot fetch the cover");
                None
            })
    } else {
        None
    };
    let embed = cover.as_ref();
    let retag = (applied != own || embed.is_some()).then(|| Retag {
        change: TagChange::Tags {
            previous: Box::new(own.clone()),
            applied: Box::new(applied.clone()),
        },
        restore: None,
        cover: embed.map_or(RetagCover::Keep, |jpeg| RetagCover::Embed(jpeg.clone())),
    });

    let layout = Layout::from_settings(settings);
    let (stem, extension) = organize::stem_and_extension(&absolute);
    let desired = layout.render(&FileFacts {
        tags: &applied,
        original_stem: &stem,
        extension: &extension,
    });

    let batch_id = journal::create_batch(pool, BatchKind::Review, None).await?;
    let mut report = BatchReport {
        batch_id,
        ..BatchReport::default()
    };
    // What was set by hand does not hide the release's tags.
    details::forget_release_tags(&mut *pool.acquire().await?, choice.track_id).await?;
    let lock = LibraryLock::acquire(pool, "librarian").await?;
    let outcome = file(pool, roots, choice, &current, &desired, retag, batch_id).await;
    lock.release().await?;
    let to = match outcome {
        Ok(to) => {
            report.done = 1;
            let mut tx = pool.begin().await?;
            details::set_by_hand(&mut tx, &[choice.track_id], &choice.fixes, None).await?;
            details::in_file(&mut tx, choice.track_id, &choice.fixes).await?;
            tx.commit().await?;
            to
        }
        Err(OpError::Database(error)) => return Err(error.into()),
        // The file stays as it is: Heron keeps the release's tags.
        Err(error) => {
            report.skipped.push(SkippedFile {
                path: current.to_string(),
                reason: error.to_string(),
            });
            let mut tx = pool.begin().await?;
            details::keep_release_tags(&mut tx, choice.track_id, &own, &applied).await?;
            details::save(
                &mut tx,
                &roots.covers,
                choice.track_id,
                &read,
                Some(&absolute),
            )
            .await?;
            tx.commit().await?;
            current.clone()
        }
    };

    sqlx::query(
        "UPDATE track_identifications SET status = 'identified', score = COALESCE(?, score),
             recording_mbid = ?, release_mbid = ?
         WHERE track_id = ?",
    )
    .bind(score)
    .bind(&choice.recording_id)
    .bind(&choice.release_id)
    .bind(choice.track_id)
    .execute(pool)
    .await?;
    journal::finish_batch(pool, batch_id).await?;
    tracing::info!(track_id = choice.track_id, from = %current, %to, "release applied after review");
    if settings.save_cover {
        match cover {
            Some(jpeg) => save_beside(pool, roots, choice.track_id, &jpeg).await,
            None => save_cover_later(
                pool.clone(),
                roots.clone(),
                identifier.clone(),
                choice.release_id.clone(),
                choice.track_id,
            ),
        }
    }
    Ok(report)
}

/// Downloads of a reviewed track's cover, the first one included.
const COVER_ATTEMPTS: u32 = 4;
/// Wait before the second download; it doubles before each next one.
const COVER_RETRY: std::time::Duration = std::time::Duration::from_secs(60);

/// Saves `release_id`'s front cover beside the track, in the background:
/// the Cover Art Archive can take tens of seconds, which the review does
/// not wait for. A failed download is tried again 1, 2 and 4 minutes
/// later, as long as the librarian runs.
fn save_cover_later(
    pool: sqlx::MySqlPool,
    roots: Roots,
    identifier: Identifier,
    release_id: String,
    track_id: u64,
) {
    tokio::spawn(async move {
        for attempt in 1..=COVER_ATTEMPTS {
            match identifier.cover(&release_id).await {
                Ok(Some(jpeg)) => return save_beside(&pool, &roots, track_id, &jpeg).await,
                Ok(None) => return,
                Err(error) => {
                    tracing::warn!(release = release_id, attempt, %error, "cannot fetch the cover");
                }
            }
            if attempt < COVER_ATTEMPTS {
                tokio::time::sleep(COVER_RETRY * 2_u32.pow(attempt - 1)).await;
            }
        }
    });
}

/// Saves `jpeg` as `cover.jpg` in the folder the track is in now (it may
/// have moved since the review), unless one is there already.
async fn save_beside(pool: &sqlx::MySqlPool, roots: &Roots, track_id: u64, jpeg: &[u8]) {
    let path: Result<Option<String>, sqlx::Error> =
        sqlx::query_scalar("SELECT path FROM tracks WHERE id = ? AND deleted_at IS NULL")
            .bind(track_id)
            .fetch_optional(pool)
            .await;
    match path {
        Ok(Some(path)) => {
            if let Some(dir) = LibraryPath::from_stored(path)
                .resolve(&roots.library)
                .parent()
            {
                import::save_cover(dir, jpeg);
            }
        }
        Ok(None) => {}
        Err(error) => tracing::warn!(track_id, %error, "cannot save the cover"),
    }
}

/// Moves and re-tags the file. Hold the library lock. Returns its path.
async fn file(
    pool: &sqlx::MySqlPool,
    roots: &Roots,
    choice: &Choice,
    current: &LibraryPath,
    desired: &str,
    retag: Option<Retag>,
    batch_id: u64,
) -> Result<LibraryPath, OpError> {
    let mut planned = HashSet::new();
    let to = loop {
        let candidate = organize::free_path_on_disk(
            &roots.library,
            desired,
            Some(current.as_str()),
            &mut planned,
        )
        .await?;
        let Some(candidate) = candidate.map(LibraryPath::from_stored) else {
            // Already where the layout puts it.
            break current.clone();
        };
        if journal::is_free(pool, roots, &candidate).await? {
            break candidate;
        }
    };
    if to == *current && retag.is_none() {
        return Ok(to);
    }
    let operation = Operation {
        batch_id,
        subject: Subject::Existing(choice.track_id),
        from: Origin::Library(current.clone()),
        to: to.clone(),
        retag,
        expected_stamp: None,
    };
    journal::execute(pool, roots, operation).await?;
    Ok(to)
}
