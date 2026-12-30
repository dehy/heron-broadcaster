// SPDX-License-Identifier: AGPL-3.0-or-later

//! The track columns read from a file: the tags shown and edited in the
//! library, and the audio properties. Saved by the scanner for new and
//! changed files, and by the librarian for the files it writes.
//!
//! Tags set by hand are saved in `track_tag_overrides` ([`set_by_hand`])
//! before the librarian writes them into the file. Until the file has them,
//! [`save`] applies them on top of what it says, so they survive a rescan;
//! afterwards ([`in_file`]) the file is followed again. A year, an ISRC or
//! a record label set by hand also goes before MusicBrainz's.

use std::collections::HashMap;
use std::path::Path;

use heron_core::library::{FieldValues, TagField};
use sqlx::{MySqlConnection, MySqlPool, QueryBuilder, Row};

use crate::Tags;
use crate::covers;
use crate::tags::{FileTags, MusicBrainzIds};

/// What the scanner reads from files, stored in `tracks.details_version`.
/// Tracks read by an older version are read again at the next scan,
/// without being analyzed again.
///
/// - 1: M5b, album artist, genre, year, track and disc numbers, MusicBrainz
///   recording and release IDs, codec, bitrate, sample rate, channels.
/// - 2: cover art, embedded or beside the file.
/// - 3: the MusicBrainz release group ID.
pub const DETAILS_VERSION: u8 = 3;

/// Saves the tags and properties of `read` to the track `id`, with the
/// track's overrides applied on top, then its covers ([`covers::from_file`]):
/// the one embedded in it, and one beside `file` (its absolute path) when
/// given. A cover that cannot be read is logged, and left out.
pub async fn save(
    connection: &mut MySqlConnection,
    covers: &covers::Files,
    id: u64,
    read: &FileTags,
    file: Option<&Path>,
) -> Result<(), sqlx::Error> {
    let overrides = overrides(&mut *connection, id).await?;
    let mut read = read.clone();
    apply_overrides(&mut read, &overrides);
    apply_pending_ids(&mut *connection, id, &mut read.tags.musicbrainz).await?;
    let read = &read;
    let tags = &read.tags;
    let properties = &read.properties;
    let small = |number: Option<u32>| number.and_then(|number| u16::try_from(number).ok());
    let mbid = |id: &Option<String>| {
        id.as_deref()
            .map(|id| id.trim().to_ascii_lowercase())
            .filter(|id| id.len() == 36)
    };
    sqlx::query(
        "UPDATE tracks
         SET title = ?, artist = ?, album = ?, album_artist = ?, genre = ?, year = ?,
             track_number = ?, disc_number = ?, musicbrainz_artist_id = ?,
             musicbrainz_recording_id = ?, musicbrainz_release_id = ?,
             musicbrainz_release_group_id = ?, duration_ms = COALESCE(?, duration_ms), codec = ?, bitrate_kbps = ?,
             bitrate_mode = ?, sample_rate = ?, channels = ?, details_version = ?
         WHERE id = ?",
    )
    .bind(&tags.title)
    .bind(&tags.artist)
    .bind(&tags.album)
    .bind(&tags.album_artist)
    .bind(&read.genre)
    .bind(tags.year())
    .bind(small(tags.track))
    .bind(small(tags.disc))
    .bind(tags.musicbrainz.first_artist())
    .bind(mbid(&tags.musicbrainz.recording))
    .bind(mbid(&tags.musicbrainz.release))
    .bind(mbid(&tags.musicbrainz.release_group))
    .bind(read.duration_ms)
    .bind(&properties.codec)
    .bind(properties.bitrate_kbps)
    .bind(properties.bitrate_mode.map(|mode| mode.as_str()))
    .bind(properties.sample_rate)
    .bind(properties.channels)
    .bind(DETAILS_VERSION)
    .bind(id)
    .execute(&mut *connection)
    .await?;
    match covers::from_file(connection, covers, id, file, read.cover.as_deref()).await {
        Ok(()) => Ok(()),
        Err(covers::CoverError::Database(error)) => Err(error),
        Err(error) => {
            tracing::warn!(track_id = id, %error, "cannot read the track's covers");
            Ok(())
        }
    }
}

/// The tags of the track `id` set by hand that its file does not have.
pub async fn overrides(
    executor: impl sqlx::MySqlExecutor<'_>,
    id: u64,
) -> Result<FieldValues, sqlx::Error> {
    let rows = sqlx::query(
        "SELECT field, value FROM track_tag_overrides WHERE track_id = ? AND NOT in_file",
    )
    .bind(id)
    .fetch_all(executor)
    .await?;
    let mut overrides = FieldValues::new();
    for row in rows {
        if let Some((field, value)) = override_row(&row)? {
            overrides.insert(field, value);
        }
    }
    Ok(overrides)
}

/// The [`overrides`] of every track that has some, for work on the whole
/// library (organizing it).
pub async fn all_overrides(pool: &MySqlPool) -> Result<HashMap<u64, FieldValues>, sqlx::Error> {
    let rows =
        sqlx::query("SELECT track_id, field, value FROM track_tag_overrides WHERE NOT in_file")
            .fetch_all(pool)
            .await?;
    let mut all: HashMap<u64, FieldValues> = HashMap::new();
    for row in rows {
        if let Some((field, value)) = override_row(&row)? {
            all.entry(row.try_get("track_id")?)
                .or_default()
                .insert(field, value);
        }
    }
    Ok(all)
}

fn override_row(
    row: &sqlx::mysql::MySqlRow,
) -> Result<Option<(TagField, Option<String>)>, sqlx::Error> {
    let name: String = row.try_get("field")?;
    if name.starts_with(ID_PREFIX) {
        return Ok(None);
    }
    let Some(field) = TagField::from_name(&name) else {
        tracing::warn!(field = name, "unknown tag override, ignored");
        return Ok(None);
    };
    Ok(Some((field, row.try_get("value")?)))
}

/// Tracks written by one statement.
const CHUNK: usize = 1_000;

/// Saves the values of `set` for `ids`, in the form [`TagField::normalize`]
/// gives: shown at once, and pending until [`in_file`]. The tempo and the
/// mood are programming details, saved with the others.
pub async fn set_by_hand(
    connection: &mut MySqlConnection,
    ids: &[u64],
    set: &FieldValues,
    user: Option<u64>,
) -> Result<(), sqlx::Error> {
    for ids in ids.chunks(CHUNK) {
        for (&field, value) in set {
            let value = value.as_deref();
            if let TagField::Bpm | TagField::Mood = field {
                let column = field.as_str();
                let mut query = QueryBuilder::new(format!(
                    "INSERT INTO track_programming (track_id, {column}) "
                ));
                query.push_values(ids, |mut row, id| {
                    row.push_bind(*id).push_bind(value);
                });
                query.push(format!(
                    " ON DUPLICATE KEY UPDATE {column} = VALUES({column})"
                ));
                query.build().execute(&mut *connection).await?;
                continue;
            }
            let mut query = QueryBuilder::new(
                "INSERT INTO track_tag_overrides (track_id, field, value, updated_by) ",
            );
            query.push_values(ids, |mut row, id| {
                row.push_bind(*id)
                    .push_bind(field.as_str())
                    .push_bind(value)
                    .push_bind(user);
            });
            query.push(
                " ON DUPLICATE KEY UPDATE value = VALUES(value),
                      updated_by = VALUES(updated_by), in_file = FALSE",
            );
            query.build().execute(&mut *connection).await?;
            let column = match field {
                TagField::Title => "title",
                TagField::Artist => "artist",
                TagField::Album => "album",
                TagField::AlbumArtist => "album_artist",
                TagField::Genre => "genre",
                TagField::Year => "year",
                TagField::Track => "track_number",
                TagField::Disc => "disc_number",
                TagField::Isrc | TagField::RecordLabel | TagField::Bpm | TagField::Mood => {
                    continue;
                }
            };
            let mut query = QueryBuilder::new(format!("UPDATE tracks SET {column} = "));
            query.push_bind(value).push(" WHERE id IN (");
            let mut separated = query.separated(", ");
            for id in ids {
                separated.push_bind(*id);
            }
            query.push(")");
            query.build().execute(&mut *connection).await?;
        }
    }
    Ok(())
}

/// The file of the track `id` has the values of `written` now. A value set
/// again meanwhile stays pending: its own edit follows.
pub async fn in_file(
    connection: &mut MySqlConnection,
    id: u64,
    written: &FieldValues,
) -> Result<(), sqlx::Error> {
    for (field, value) in written {
        sqlx::query(
            "UPDATE track_tag_overrides SET in_file = TRUE
             WHERE track_id = ? AND field = ? AND value <=> ?",
        )
        .bind(id)
        .bind(field.as_str())
        .bind(value)
        .execute(&mut *connection)
        .await?;
    }
    Ok(())
}

/// The tags a release gives: those a match replaces, even set by hand.
const RELEASE_FIELDS: [TagField; 7] = [
    TagField::Title,
    TagField::Artist,
    TagField::Album,
    TagField::AlbumArtist,
    TagField::Year,
    TagField::Track,
    TagField::Disc,
];

/// Forgets what was set by hand for the tags a release gives.
pub async fn forget_release_tags(
    connection: &mut MySqlConnection,
    id: u64,
) -> Result<(), sqlx::Error> {
    let mut query = QueryBuilder::new("DELETE FROM track_tag_overrides WHERE track_id = ");
    query
        .push_bind(id)
        .push(format!(" AND (field LIKE '{ID_PREFIX}%' OR field IN ("));
    let mut separated = query.separated(", ");
    for field in RELEASE_FIELDS {
        separated.push_bind(field.as_str());
    }
    query.push("))");
    query.build().execute(connection).await?;
    Ok(())
}

/// Saves the tags of a release for a track whose file could not be
/// written: `applied`, where it differs from the file's `own`.
pub async fn keep_release_tags(
    connection: &mut MySqlConnection,
    id: u64,
    own: &Tags,
    applied: &Tags,
) -> Result<(), sqlx::Error> {
    let (own_values, values) = (release_values(own), release_values(applied));
    let changed: FieldValues = values
        .into_iter()
        .filter(|(field, value)| own_values.get(field) != Some(value))
        .collect();
    set_by_hand(&mut *connection, &[id], &changed, None).await?;
    for (name, value) in ids(&applied.musicbrainz) {
        sqlx::query(
            "INSERT INTO track_tag_overrides (track_id, field, value) VALUES (?, ?, ?)
             ON DUPLICATE KEY UPDATE value = VALUES(value), in_file = FALSE",
        )
        .bind(id)
        .bind(format!("{ID_PREFIX}{name}"))
        .bind(value)
        .execute(&mut *connection)
        .await?;
    }
    Ok(())
}

fn release_values(tags: &Tags) -> FieldValues {
    let number = |number: Option<u32>| number.map(|number| number.to_string());
    RELEASE_FIELDS
        .into_iter()
        .zip([
            tags.title.clone(),
            tags.artist.clone(),
            tags.album.clone(),
            tags.album_artist.clone(),
            tags.year().map(|year| year.to_string()),
            number(tags.track),
            number(tags.disc),
        ])
        .collect()
}

/// Rows of `track_tag_overrides` holding a MusicBrainz ID instead of a
/// [`TagField`].
const ID_PREFIX: &str = "musicbrainz_";

/// The MusicBrainz IDs the `tracks` table has, by name.
fn ids(ids: &MusicBrainzIds) -> [(&'static str, &Option<String>); 4] {
    [
        ("recording", &ids.recording),
        ("release", &ids.release),
        ("release_group", &ids.release_group),
        ("artist", &ids.artist),
    ]
}

/// Puts the MusicBrainz IDs the file could not be given in place of its own.
async fn apply_pending_ids(
    connection: &mut MySqlConnection,
    id: u64,
    ids: &mut MusicBrainzIds,
) -> Result<(), sqlx::Error> {
    let pending: Vec<(String, Option<String>)> = sqlx::query_as(sqlx::AssertSqlSafe(format!(
        "SELECT field, value FROM track_tag_overrides
         WHERE track_id = ? AND field LIKE '{ID_PREFIX}%'"
    )))
    .bind(id)
    .fetch_all(connection)
    .await?;
    for (field, value) in pending {
        match field.strip_prefix(ID_PREFIX) {
            Some("recording") => ids.recording = value,
            Some("release") => ids.release = value,
            Some("release_group") => ids.release_group = value,
            Some("artist") => ids.artist = value,
            _ => {}
        }
    }
    Ok(())
}

/// Puts `overrides` in place of what the file says. `None` removes the
/// field. Programming details are not tags of the `tracks` table, and are
/// left alone.
pub fn apply_overrides(read: &mut FileTags, overrides: &FieldValues) {
    for (&field, value) in overrides {
        let number = || value.as_deref().and_then(|value| value.parse().ok());
        let tags = &mut read.tags;
        match field {
            TagField::Title => tags.title.clone_from(value),
            TagField::Artist => tags.artist.clone_from(value),
            TagField::Album => tags.album.clone_from(value),
            TagField::AlbumArtist => tags.album_artist.clone_from(value),
            TagField::Year => tags.date.clone_from(value),
            TagField::Genre => read.genre.clone_from(value),
            TagField::Track => tags.track = number(),
            TagField::Disc => tags.disc = number(),
            TagField::Isrc | TagField::RecordLabel | TagField::Bpm | TagField::Mood => {}
        }
    }
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn overrides_replace_the_files_tags() {
        let mut read = FileTags {
            tags: Tags {
                title: Some("Tilte".into()),
                artist: Some("Nina Simone".into()),
                album: Some("Pastel Blues".into()),
                date: Some("1965-10-01".into()),
                track: Some(4),
                disc: Some(1),
                ..Tags::default()
            },
            genre: Some("Jazz".into()),
            ..FileTags::default()
        };
        let overrides = FieldValues::from([
            (TagField::Title, Some("Sinnerman".to_owned())),
            (TagField::Year, Some("1965".to_owned())),
            (TagField::Track, Some("9".to_owned())),
            (TagField::Disc, None),
            (TagField::Genre, None),
            (TagField::Isrc, Some("USRC17607839".to_owned())),
        ]);
        apply_overrides(&mut read, &overrides);
        assert_eq!(read.tags.title.as_deref(), Some("Sinnerman"));
        assert_eq!(read.tags.year(), Some(1965));
        assert_eq!(read.tags.track, Some(9));
        assert_eq!(read.tags.disc, None);
        assert_eq!(read.genre, None);
        // Untouched.
        assert_eq!(read.tags.artist.as_deref(), Some("Nina Simone"));
        assert_eq!(read.tags.album.as_deref(), Some("Pastel Blues"));
    }
}
