-- SPDX-License-Identifier: AGPL-3.0-or-later
--
-- M23: new tracks (docs/api.md#new-tracks). A programming detail set by
-- hand, and a file's preparation in the buffer zone, given to its track at
-- import.

ALTER TABLE track_programming
    ADD COLUMN is_new BOOLEAN NOT NULL DEFAULT FALSE AFTER sound_code;

ALTER TABLE staged_files
    ADD COLUMN is_new BOOLEAN NOT NULL DEFAULT FALSE AFTER sound_code;
