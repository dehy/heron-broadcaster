-- SPDX-License-Identifier: AGPL-3.0-or-later
--
-- Tied releases are now decided by album (docs/library.md#identification):
-- the library's tracks left to review because several releases tied are
-- identified again, in the background, with the new rule.

DELETE FROM track_identifications
WHERE status = 'needs_review' AND reason LIKE 'matches % releases, none clearly better';
