# Data model

The schema lives in `migrations/`; this page summarizes it. Tables not used yet are sketches and will change with their milestone. Database: MariaDB through `sqlx`, with migrations in `migrations/` that run automatically on startup.

## Library

| Table | Columns |
|---|---|
| `tracks` | id, path (relative to the library root, `/` separators, unique through a hash), file_hash (content hash: size + first and last 64 KiB), file_size, file_mtime_us, title, artist, album, musicbrainz_artist_id (the first of the tag), artists_key (hash of the artist and title tags the track's artists were linked from), duration_ms, enabled, disabled_by and disabled_at (who disabled it, and when), missing_since, created_at, updated_at |
| `track_analysis` | track_id, analysis_version, params_hash (fingerprint of the analysis settings), integrated_lufs, true_peak_db, cue_in_ms, cue_out_ms, fade_out_start_ms, has_internal_silence, analyzed_at |
| `track_overrides` | track_id, cue_in_ms, cue_out_ms, crossfade settings, gap_killer_enabled (all nullable) |
| `analysis_jobs` | id, track_id, analysis_version, status (pending, running, done, failed), attempts, claimed_by, claimed_at, error, created_at, updated_at — queue between the scanner and `heron-analyzer` (see [Import and analysis](analysis.md#job-queue)) |
| `track_fingerprints` | track_id, chromaprint (compressed, first two minutes), created_at |
| `track_waveforms` | track_id, interval_ms (50), peaks (one byte per interval: the highest sample peak on a dB scale, 0 for −72 dBFS or below, 255 for full scale) — drawn by the web UI, computed with the analysis |
| `track_levels` | track_id, min_db, max_db (the lowest and highest peak between the cue points, dBFS), the cue points and analysis time they were computed from — computed by `heron-api` from the waveform ([Import and analysis](analysis.md#job-queue)) |
| `track_identifications` | track_id, status (identified, needs_review, kept: reviewed, the file keeps its own tags), reason, score, recording_mbid, release_mbid, candidates (JSON, for the review screen), look_again_at (a track kept as not on MusicBrainz is searched again then; `NULL`: 3 months after it was settled), updated_at |
| `track_integrity` | track_id, file_hash (of the file checked: checked again when it differs), damage (JSON: `broken_seek_table`, `damaged_audio`, `mixed_streams`; `NULL` for a sound file), checked_at ([Damaged files](library.md#damaged-files)) |

## Track details and labels

See [M5b](roadmap/m5b-track-details-tags.md). The date a track was added is `tracks.created_at` (the scanner creates the track when it first finds the file).

| Table | Columns |
|---|---|
| `tracks` (added) | album_artist, genre, year, track_number, disc_number (tags); musicbrainz_recording_id, musicbrainz_release_id, musicbrainz_release_group_id (tags); codec, bitrate_kbps, bitrate_mode (cbr, vbr, lossless), sample_rate, channels; details_version (what the scanner read: older tracks are read again) |
| `track_analysis` (added) | bpm (measured) |
| `track_musicbrainz` | track_id, release_id and recording_id (looked up for), album, record_label, catalog_number, isrc, first_release_year, genres (JSON), fetched_at |
| `musicbrainz_artists` | mbid, wikidata_id (NULL: no Wikidata link on MusicBrainz), fetched_at — each MusicBrainz artist the tracks carry, looked up with the [MusicBrainz details](library.md#musicbrainz-details) |
| `track_programming` | track_id, bpm (set by hand, replaces the measured one), mood, sound_code (values of the scales in the `programming` settings), is_new (a [new track](roadmap/m23-new-tracks.md), set by hand), flag_comment (a [flagged track](api.md#flagged-tracks) and what to check, up to 500 characters; NULL: not flagged), play_ratio (tenths, 1 to 10; NULL is 10: see [Rotation – Play ratio](rotation.md#play-ratio)), dayparts (0 to 10) and daypart_days (0 to 7): the track's own [daypart separation](rotation.md#daypart-separation), replacing its categories' (NULL: theirs), updated_at |
| `labels` | id, name (unique ignoring case), color |
| `track_labels` | track_id, label_id, created_at |

The era is not stored: it comes from the year of first release (`track_musicbrainz.first_release_year`, else `tracks.year`) and the eras of the `programming` settings.

## Library management

See [Library management](library.md).

| Table | Columns |
|---|---|
| `library_batches` | id, kind (import, organize, undo, review: a release picked on the review screen, edit: tags edited from the browser, delete, purge, replace: tracks' files replaced), undoes (the batch an undo reverts), created_at, finished_at |
| `library_moves` | id, batch_id, track_id, from_root (incoming, library, staging), from_path, to_path, method (rename, copy), temp_path, content_hash (copies), status (pending, moved, done, abandoned, undone), error — the journal, written before a file is touched |
| `track_markers` | track_id, intro_ms, intro2_ms, hook_in_ms, hook_out_ms, next_soft_ms, next_hard_ms (points imported from another software, shown on the track's page), updated_at |
| `track_imports` | id, created_by, created_at, summary (JSON: tracks, categories and labels created, tracks disabled), undone_at, undone_by |
| `track_import_changes` | import_id, track_id, previous (JSON: what the import changed, as it was, for undo) |
| `track_tag_overrides` | track_id, field (a tag: title, artist, album, album_artist, year, genre, track, disc, isrc, record_label; or `musicbrainz_…`, an ID of a match whose file could not be written), value (NULL removes the field), in_file, updated_by, updated_at. Tags set by hand; applied on top of the file's tags until the file has them (`in_file`). A year, an ISRC or a record label goes before MusicBrainz's either way |
| `track_tag_changes` | id, track_id, move_id, kind (tags: identification's, fields: edited from the browser), previous and applied tags (JSON), cover_embedded, restore (rebuilds the previous file byte for byte from the one written), created_at, undone_at |
| `library_tasks` | id, kind (organize_plan, organize_apply, undo, review_apply, artist_relations, edit_tags, musicbrainz_details, staging_import, staging_replace, delete, empty_trash, render_medley, preview_medley, fetch_covers, apply_cover, write_tag_overrides, review_search, review_preview), params (JSON, the request), status (pending, running, done, failed), result (JSON: the dry run's moves or the batch report), error, requested_by, created_at, started_at, finished_at — work the API asks of `heron-librarian` |

## Buffer zone and trash

See [Library management](library.md#the-buffer-zone).

| Table | Columns |
|---|---|
| `staged_groups` | id, source (upload, incoming), name, created_by, created_at — the files of one upload or one incoming folder, identified together |
| `staged_files` | id, group_id, staged_path (relative to the buffer folder), original_name, size, content_hash, status (receiving, identifying, ready, importing, imported, discarded, failed, replacing, replaced), tags (the file's own), duration_ms, has_cover, chromaprint, identification (JSON: status identified, needs_review or off, reason, score, MBIDs, candidates), choice (JSON: a release picked by hand, own tags, or a MusicBrainz search with the kinds of album asked), base_tags (before hand edits), tag_edits (JSON: fields edited by hand), applied_tags (base_tags with tag_edits), planned_path, mood, sound_code and is_new (given to its track), flags (JSON), duplicate_of_track_id, duplicate_of_staged_id, replaces_track_id (the track whose file it is to replace), replacement (JSON: track_id, same_audio, offset_ms, score, reason, from the comparison with that track, or with the track it was found as), track_id (once imported or once it replaced a file), error, uploaded_by, created_at, updated_at |
| `staged_file_categories` | staged_file_id, category_id, weight — categories its track is put in when imported |
| `staged_file_labels` | staged_file_id, label_id — labels its track gets when imported |
| `tracks` (added) | deleted_at (in the trash until purged; also marked missing); points_to_check (after its file was [replaced](library.md#replacing-a-tracks-file) with a point dropped or no offset measured, until its points are saved) |
| `track_replacements` | id, batch_id (the `replace` batch), track_id, staged_file_id, staged_path, old_path, trash_path, new_path, offset_ms (NULL: not measured), points_before (JSON: the hand-set points before), points_to_check (before), status (pending, done, failed, undoing, undone), error, created_at, updated_at — a [replaced file](library.md#replacing-a-tracks-file), with what undoing it needs; a pending or undoing one is finished or rolled back on startup |
| `track_fingerprints` (added) | chromaprint_hash (to find the same audio) |

Library batches gain the kinds `delete` and `purge`, moves the origin `staging` (the trash is in the library, `.heron-trash/`), and library tasks the kinds `staging_import`, `delete` and `empty_trash` (restoring is an `undo`).

## Cover art

See [Library management – Cover art](library.md#cover-art).

| Table | Columns |
|---|---|
| `covers` | hash (BLAKE3 of the image as found, the key: each image is stored once), width, height (of the image as found), created_at. The images (600 and 96 px JPEGs) are files in the covers folder ([Library management – Where the images are](library.md#where-the-images-are)) |
| `album_covers` | album_key, cover_hash, source (hand, embedded, file, cover_art_archive), detail (the file's name for `file`, the release ID for `cover_art_archive`), updated_by, updated_at — the cover of an album |
| `track_covers` | track_id, cover_hash, source, detail, updated_by, updated_at — a track's own cover, in place of its album's |
| `nsfw_covers` | hash (the key, as `covers`, without a foreign key: the mark outlives the image) — the images marked [NSFW](library.md#nsfw-covers) |
| `cover_lookups` | album_key, status (found, candidates, not_found, failed), error, looked_up_at — albums looked up on the Cover Art Archive, not looked up again by themselves |
| `cover_candidates` | id, album_key, release_id, title, artist, date, country, score (MusicBrainz's, 0 to 100), thumbnail_url, width and height (the size the cover would be fetched at), status (pending, accepted, refused), created_at — the results of an unsure search, for the review screen |
| `tracks` (added) | album_key (generated: MD5 of the release ID, else of the album artist or artist and the album, lowercased and trimmed; NULL without album and release ID) |
| `stations` (added) | logo_hash (a cover: the station logo) |

Library tasks gain the kinds `fetch_covers` and `apply_cover`. The scanner's `details_version` is 2: tracks read before are read again once, for their covers.

## Stations

See [Several stations](stations.md) ([M13](roadmap/m13-several-stations.md)).

| Table | Columns |
|---|---|
| `stations` | id, name, code (unique), enabled, position; its engine's address is in the environment (`HERON_ENGINE_URL`, `HERON_ENGINE_URL_<CODE>`), its time zone in its `station` settings |
| `category_stations` | category_id, station_id — the stations a category is used on |
| `medley_stations` | medley_id, station_id, position (0: the medley's first station) |
| `restriction_stations` | restriction_id, station_id — none: every station |
| `user_station_roles` | user_id, station_id, role (none, viewer, operator, admin); `users.role` is the shared role |
| `station_settings` | station_id, name, JSON value: the per-station settings groups (`station`, `playout`, `eq`, `agc`, `queue`, `engine`, `rotation`, and `medley_categories`: the medleys' category and liner categories) |

`station_id` is added to `clocks`, `clock_schedule` (replaced by `schedule_id` in [M14](roadmap/m14-schedules.md): each station's schedule became its default schedule), `rotation_picks`, `play_history`, `outputs`, `webhooks` and `listener_totals`. The first station gets every existing row.

## Categories

| Table | Columns |
|---|---|
| `category_types` | id, name (unique): Song, Jingle, Ad from the start, and the station's own; no_two_in_a_row (rotation never plays two of its tracks in a row; Jingle's is on), sends_metadata (its tracks' artist and title go to the stream servers; off for Jingle and Ad) |
| `categories` | id, name, color, type_id (none: no type), fx_player (the FX player's picker opens on it), separation (JSON: the windows it overrides and its `dayparts` and `daypart_days`, the [daypart separation](rotation.md#daypart-separation), off when left out, and `draw_start_pct` and `draw_max_pct`, its [draw depth](rotation.md#draw-depth), the station's when left out; `NULL` for none) |
| `track_categories` | track_id, category_id, weight |

## Artists

See [Rotation – Artists with several names](rotation.md#artists-with-several-names).

| Table | Columns |
|---|---|
| `artists` | id, name (shown), musicbrainz_id (unique) |
| `artist_names` | id, artist_id, name (as first seen), normalized (lowercase, no accents, spaces collapsed; unique through a hash), by_hand (moved to its artist by hand) |
| `artist_similar` | artist_id, similar_id (one row per pair, the smaller ID first) — separation treats them as one artist |
| `artist_suggestions` | id, artist_id, other_id (the smaller ID first), source (names, musicbrainz), reason, status (pending, accepted, dismissed) |
| `track_artists` | track_id, artist_id, position — linked from the tags by `heron-api` |

The artist groups sketched before M6 became similar links.

## Restrictions

See [Rotation – Restrictions](rotation.md#restrictions).

| Table | Columns |
|---|---|
| `restrictions` | id, target (track, artist, category), target_id, rule (JSON, tagged by `kind`: `daypart` with mode, days, start_hour, end_hour; `date_range` with mode, start, end, every_year; `not_after` with category_id), enabled, note, created_at, updated_at |

Targets are not foreign keys: restrictions on a deleted category go with it, merged artists hand theirs over, others are ignored.

## Clockwheels

| Table | Columns |
|---|---|
| `clocks` | id, name, looping (carries on across hours instead of starting over at each hour) |
| `clock_slots` | clock_id, position, category_id, selection_method (least_recently_played, random, weighted), enforce_rules, separation (JSON: the windows it overrides and its `draw_start_pct` and `draw_max_pct`; never `dayparts` or `daypart_days`), linked_to_next (plays only with the next slot's track, see [Linked slots](rotation.md#linked-slots)), exact_time (JSON, null for none: `at_s`, `mode`, `before_s`, `after_s`, `medley_fill`, `cut_live`, see [Exact times](rotation.md#exact-times)) |
| `schedules` | id, station_id, name (unique for the station), is_default (one per station) — see [Rotation – Scheduling](rotation.md#scheduling) |
| `schedule_periods` | id, schedule_id (not the default one), starts_at, ends_at (station time, on the hour, the end excluded), every_year (the years are ignored; the range may run over the new year) |
| `clock_schedule` | schedule_id, day_of_week (ISO: 1 = Monday), hour (station time), clock_id |
| `rotation_picks` | id, track_id, planned_at, clock_id, slot, hour_start, category_id, step (0 to 12; picks logged before daypart separation were renumbered), explanation (JSON, see [Rotation](rotation.md#rotation-model)), engine_started_at and entry_id (the engine's queue entry), play_id — the rotation log |
| `track_station_ratios` | track_id, station_id, play_ratio (tenths, 1 to 10; NULL: the track's default), enabled (off: disabled on that station only, keeping its ratio there), disabled_by, disabled_at — a station's own [play ratio](rotation.md#play-ratio) for a track; no row: the default |
| `track_ratio_counters` | station_id, track_id, counter (10 down to 1; no row is 10) — each station's play ratio counters, state rather than configuration ([Rotation – Play ratio](rotation.md#play-ratio)) |

## History

| Table | Columns |
|---|---|
| `play_history` | id, track_id (NULL for files outside the library and deleted tracks), artist, title, started_at, ended_at, played_ms, end_reason (finished, skipped, stopped, replaced; NULL while playing or when the API missed the end), deck (a, b, fx), source (rotation, request, fallback, manual), relaxation_applied (JSON: pick_id, step, description, for relaxed rotation picks) — recorded by `heron-api` from the engine's track changes (see [API and control plane](api.md#play-history)) |

## Settings

| Table | Columns |
|---|---|
| `settings` | name, JSON value. `two_factor`: the roles that require a second factor ([Two-factor authentication](api.md#two-factor-authentication)); `analysis`: Gap Killer and crossfade point detection ([Import and analysis](analysis.md#settings)); `library`: AcoustID key, layout, covers and their lookup ([Library management](library.md#settings)); `playout`: crossfade and loudness ([Audio engine](audio-engine.md#playout-settings)); `eq`: the music and FX deck EQs ([Audio engine](audio-engine.md#deck-eq)); `agc`: the master AGC chain ([Audio engine](audio-engine.md#master-agc-chain)); `queue`: autofill and how many tracks wait ([API](api.md#queue-manager)); `engine`: whether the API manages the engine's configuration yet ([API](api.md#engine-configuration)); `rotation`: separation windows, the station's dayparts (`daypart_count`: 4 or 6; the separation is each category's, [Rotation – Daypart separation](rotation.md#daypart-separation)), fallback category, categories kept out of the station's library, weight factors, the [draw depth](rotation.md#draw-depth) (`draw`); `station`: time zone and public address ([Rotation](rotation.md#scheduling), [API – Public endpoints](api.md#public-endpoints)); `programming`: what counts as a play, eras, mood and sound code scales ([API](api.md#track-details)); `statistics`: minimum session length, retention ([Listener statistics](statistics.md#settings)); `backups`: daily time, days kept, whether a database dump goes with each backup ([Backups](backups.md#settings)); `backup_encryption`: the public key backups are encrypted with, and the earlier ones; `backup_tests`: the last backup test and the last one that passed (neither in backups, both kept by a restore, [Backups – Encryption](backups.md#encryption)) |
| `eq_presets` | id, name (unique), gains_db (JSON: ten gains in dB, from 60 Hz up). A fresh install has `Flat` and 17 starting points for styles of music (rock, pop, soft rock, dance, progressive rock and metal, jazz, classical, acoustic, hip-hop, R&B / soul, reggae, country, latin, chill), spoken programmes (`Talk`) and the FX player (`Voice (FX)`). Loading a preset copies its gains into an EQ: changing the preset later does not change the EQ ([Audio engine](audio-engine.md#deck-eq)) |
| `agc_presets` | id, name (unique), settings (JSON: the blocks of the [AGC chain](audio-engine.md#master-agc-chain), without `bypass_all`). A fresh install has starting points for a gentle, open sound (`Gentle`), pop and hits (`Pop`), a loud and dense format (`Dense`), rock (`Rock`) and spoken programmes (`Talk`). Loading a preset copies its settings into a station's chain: changing the preset later does not change the chain |

## Encoders and outputs

See [Encoders and outputs](outputs.md). The engine never reads these tables: the API pushes them over gRPC.

| Table | Columns |
|---|---|
| `encoder_profiles` | id, name, encoder (mp3, aac, opus, vorbis, external_ffmpeg), bitrate_kbps, sample_rate, channels, options (JSON: VBR/CBR, ffmpeg binary path and arguments, …). A fresh install has `MP3 128k` |
| `stream_servers` | id, station_id, name (unique on the station), kind (icecast), host, port, tls, source_username, source_password, admin_username, admin_password, public_url, relay_of (the master, for a relay), relay_mounts (JSON: the mounts a relay repeats, NULL for all), relay_subtract_one |
| `outputs` | id, station_id, name, kind (icecast, shoutcast_v1, shoutcast_v2, hls, file, pipe), server_id (the stream server; kept from being deleted while used), encoder_profile_id, config (JSON: the sink's own settings: Icecast's mount, HLS directory and segment settings, …), details (JSON: the station details it overrides), metadata_enabled, enabled |
| `output_extra_profiles` | output_id, encoder_profile_id: the bitrates of an [HLS](hls.md) output besides its `encoder_profile_id` |

## Listener statistics

See [Listener statistics](statistics.md). No IP address is ever stored.

| Table | Columns |
|---|---|
| `outputs` (added) | statistics: no longer used (the admin credentials are the stream server's), NULL; older backups restore their credentials through it |
| `listener_samples` | output_id (deleted with the output), server_id (the master or relay read), sampled_at (the minute), listeners. Kept `retention_days` |
| `listener_sessions` | id, output_id (deleted with the output), server_id, listener_key (BLAKE3 of address and player, keyed with the day's key), user_agent, country (ISO 3166-1 code from the GeoIP database when the session started; NULL: not found or no database), client_id (the server's ID for the connection), day (station time), started_at, last_seen_at, ended_at (NULL while connected), split (ended at midnight, still connected), duration_s. Kept `retention_days` |
| `listener_day_keys` | day, key (random, 32 bytes). Deleted once its day can get no more sessions |
| `listener_totals` | output_id (NULL: the whole station; deleted with the output), server_id (NULL: every server; not a foreign key, kept when a relay is deleted), day, hour (NULL: the whole day), minutes (measured), peak, average, listening_hours, sessions, session_s (their total length), distinct_listeners (NULL without sessions). Kept |

Statistics settings are in `settings` (`statistics`: `min_session_s`, `retention_days`).

## Integrations and access

| Table | Columns |
|---|---|
| `webhooks` | id, name (unique), url, enabled, events (JSON: `track.started`, `track.ended`, `track.skipped`), include_fx, secret (in clear: it signs the deliveries; never sent back), content_type, body_template (NULL: the default JSON body), created_at, updated_at |
| `webhook_deliveries` | id, webhook_id (deleted with the webhook), event (or `ping`), body (as sent), status (pending, delivered, failed), attempts, next_attempt_at (while pending), last_attempt_at, last_status_code, last_error, last_response (first 1 KiB), created_at, delivered_at. Kept 30 days |
| `users` | id, username, password_hash (Argon2id), role (viewer, operator, admin), enabled, theme (system, light, dark: the web UI's), language (system or a language tag: the web UI's), width (the web UI's: normal, wide for 80 % of the window, full), on_air_whole_queue (the web UI's On air page shows the whole queue), backup_key_checked_at, backup_key_interval_days and backup_key_later_until (the admin's [backup key checks](backups.md#checking-the-key): not in backups, kept by a restore), last_login_at, created_at, updated_at |
| `sessions` | token_hash (BLAKE3 of the cookie's token), user_id, created_at, last_seen_at, expires_at (30 days after the last use) |
| `api_tokens` | id, user_id, name, token_hash, created_at, last_used_at, expires_at, revoked_at |
| `user_totp` | user_id, secret (20 random bytes, in clear: needed to check codes), last_step (the last 30-second step accepted: a code works once), created_at, last_used_at. One authenticator app per user ([Two-factor authentication](api.md#two-factor-authentication)) |
| `user_webauthn` | id, user_id, credential_id (unique), name, passkey (the credential as JSON: public key, sign count…), created_at, last_used_at |
| `user_recovery_codes` | id, user_id, code_hash (Argon2id), used_at (NULL until it is used), created_at |

Authentication is local only for now ([Decisions](decisions.md#decisions-made-after-the-handoff), [API](api.md#authentication)).

## Relationships

```
tracks 1──1 track_analysis
tracks 1──0..1 track_overrides
tracks 1──* analysis_jobs
tracks 1──0..1 track_fingerprints, track_identifications, track_integrity, track_waveforms, track_musicbrainz, track_programming
tracks *──* labels            (through track_labels)
tracks *──0..1 album_covers   (through album_key), 1──0..1 track_covers
album_covers, track_covers, stations *──1 covers
library_batches 1──* library_moves 1──0..1 track_tag_changes *──1 tracks
staged_groups 1──* staged_files *──0..1 tracks
staged_files *──* categories, labels   (through staged_file_categories, staged_file_labels: given to its track)
tracks *──* categories        (through track_categories, with weight)
tracks *──* artists           (through track_artists)
artists 1──* artist_names
artists *──* artists          (through artist_similar, artist_suggestions)
restrictions *──1 tracks | artists | categories
clocks 1──* clock_slots *──1 categories
clock_schedule *──1 clocks
clock_schedule *──1 schedules 1──* schedule_periods
schedules *──1 stations
rotation_picks *──1 tracks, 0..1 play_history
outputs 1──* listener_samples, listener_sessions, listener_totals
play_history *──1 tracks
webhooks 1──* webhook_deliveries
users 1──* sessions, api_tokens, user_webauthn, user_recovery_codes
users 1──1 user_totp
encoder_profiles 1──* outputs
encoder_profiles *──* outputs            (output_extra_profiles: the other bitrates of an HLS output)
stream_servers 1──* outputs
stream_servers 1──* stream_servers   (relays, through relay_of)
```
