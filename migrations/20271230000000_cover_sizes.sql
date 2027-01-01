-- SPDX-License-Identifier: AGPL-3.0-or-later
--
-- The size a candidate's cover would be fetched at, to choose between them;
-- NULL when the Cover Art Archive did not give it.

ALTER TABLE cover_candidates
    ADD COLUMN width INT UNSIGNED NULL AFTER thumbnail_url,
    ADD COLUMN height INT UNSIGNED NULL AFTER width;
