-- SPDX-License-Identifier: AGPL-3.0-or-later
--
-- Replacing a track's file with a better one from the buffer zone
-- (docs/library.md#replacing-a-tracks-file).

-- The track a buffer file is to replace the file of, and how its audio
-- compares with the track's.
ALTER TABLE staged_files
    MODIFY COLUMN status ENUM('receiving', 'identifying', 'ready', 'importing', 'imported',
                              'discarded', 'failed', 'replacing', 'replaced')
        NOT NULL DEFAULT 'receiving',
    ADD COLUMN replaces_track_id BIGINT UNSIGNED NULL AFTER duplicate_of_staged_id,
    ADD COLUMN replacement JSON NULL AFTER replaces_track_id,
    ADD CONSTRAINT staged_files_replaces FOREIGN KEY (replaces_track_id)
        REFERENCES tracks (id) ON DELETE SET NULL;

-- A replacement that dropped a point or measured no offset: shown until the
-- track's points are saved again.
ALTER TABLE tracks
    ADD COLUMN points_to_check BOOLEAN NOT NULL DEFAULT FALSE AFTER deleted_at;

ALTER TABLE library_batches
    MODIFY COLUMN kind ENUM('import', 'organize', 'undo', 'review', 'edit', 'delete', 'purge',
                            'replace') NOT NULL;

ALTER TABLE library_tasks
    MODIFY COLUMN kind ENUM('organize_plan', 'organize_apply', 'undo', 'review_apply',
                            'artist_relations', 'edit_tags', 'musicbrainz_details',
                            'staging_import', 'delete', 'empty_trash', 'render_medley',
                            'preview_medley', 'fetch_covers', 'apply_cover',
                            'write_tag_overrides', 'review_search', 'review_preview',
                            'staging_replace') NOT NULL;

-- One row per file replaced: what is needed to finish it after a crash and
-- to undo it (the paths, the points as they were, the offset).
CREATE TABLE track_replacements (
    id               BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
    batch_id         BIGINT UNSIGNED NOT NULL,
    track_id         BIGINT UNSIGNED NOT NULL,
    staged_file_id   BIGINT UNSIGNED NULL,
    -- The buffer file, relative to the buffer zone.
    staged_path      TEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
    old_path         TEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
    -- Where the old file waits in the trash.
    trash_path       TEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
    new_path         TEXT CHARACTER SET utf8mb4 COLLATE utf8mb4_bin NOT NULL,
    offset_ms        INT NULL,
    -- The hand-set points before (track_overrides and track_markers) and
    -- points_to_check before.
    points_before    JSON NOT NULL,
    points_to_check  BOOLEAN NOT NULL DEFAULT FALSE,
    status           ENUM('pending', 'done', 'failed', 'undoing', 'undone') NOT NULL DEFAULT 'pending',
    error            VARCHAR(1000) NULL,
    created_at       DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6),
    updated_at       DATETIME(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6),
    KEY track_replacements_status (status),
    CONSTRAINT track_replacements_batch FOREIGN KEY (batch_id) REFERENCES library_batches (id) ON DELETE CASCADE,
    CONSTRAINT track_replacements_track FOREIGN KEY (track_id) REFERENCES tracks (id) ON DELETE CASCADE,
    CONSTRAINT track_replacements_file FOREIGN KEY (staged_file_id) REFERENCES staged_files (id) ON DELETE SET NULL
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;
