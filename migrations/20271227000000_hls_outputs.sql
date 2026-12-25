-- SPDX-License-Identifier: AGPL-3.0-or-later
--
-- M24: HLS outputs (docs/hls.md). The bitrates of an output besides its
-- `encoder_profile_id`, and the profiles proposed for a new one.
CREATE TABLE output_extra_profiles (
    output_id           BIGINT UNSIGNED NOT NULL,
    encoder_profile_id  BIGINT UNSIGNED NOT NULL,
    PRIMARY KEY (output_id, encoder_profile_id),
    KEY output_extra_profiles_profile (encoder_profile_id),
    CONSTRAINT output_extra_profiles_output FOREIGN KEY (output_id) REFERENCES outputs (id) ON DELETE CASCADE,
    CONSTRAINT output_extra_profiles_profile FOREIGN KEY (encoder_profile_id) REFERENCES encoder_profiles (id)
) ENGINE = InnoDB DEFAULT CHARSET = utf8mb4;

INSERT IGNORE INTO encoder_profiles (name, encoder, bitrate_kbps, sample_rate, channels, options)
VALUES ('AAC 64k', 'aac', 64, 48000, 2, NULL),
       ('AAC 128k', 'aac', 128, 48000, 2, NULL);
