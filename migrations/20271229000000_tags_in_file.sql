-- SPDX-License-Identifier: AGPL-3.0-or-later
--
-- One rule for the tags (docs/library.md#tags-set-by-hand): saved in the
-- database, then written into the file. A row stays pending until the file
-- has its value; `write_tags` is gone.

ALTER TABLE track_tag_overrides
    ADD COLUMN in_file BOOLEAN NOT NULL DEFAULT FALSE AFTER value;

UPDATE settings SET value = JSON_REMOVE(value, '$.write_tags') WHERE name = 'library';
