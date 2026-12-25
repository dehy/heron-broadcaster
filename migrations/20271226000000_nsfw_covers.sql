-- SPDX-License-Identifier: AGPL-3.0-or-later
--
-- The images an operator marked as not safe for work
-- (docs/library.md#nsfw-covers), by hash. No foreign key: the mark outlives
-- an image nothing uses, deleted then found again.
CREATE TABLE nsfw_covers (
    hash    BINARY(32) NOT NULL,
    PRIMARY KEY (hash)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;
