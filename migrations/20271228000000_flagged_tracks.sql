-- SPDX-License-Identifier: AGPL-3.0-or-later
--
-- Tracks flagged by hand for a careful check, with what to check
-- (docs/api.md#flagged-tracks). NULL: not flagged; empty: no comment.

ALTER TABLE track_programming
    ADD COLUMN flag_comment VARCHAR(500) NULL AFTER is_new;
