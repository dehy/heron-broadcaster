// SPDX-License-Identifier: AGPL-3.0-or-later

//! Where the same audio is in two files: whether a file can replace a
//! track's (`docs/library.md#replacing-a-tracks-file`), and by how much its
//! hand-set points move.
//!
//! The loudness envelopes of the first [`COMPARE_SECONDS`] of both files
//! (the level of every millisecond, in dB) are correlated: first every
//! 10 ms over [`MAX_SHIFT_MS`] either way, then every millisecond around
//! the best match. The envelope does not depend on the sample rate, the
//! channels or the codec, so an MP3 compares with a WAV or an Opus file of
//! the same audio, and a gain change does not count.

use std::path::Path;

use crate::{Decoder, Error};

/// Seconds compared from the start of each file.
pub const COMPARE_SECONDS: u32 = 120;
/// The largest offset looked for, either way.
pub const MAX_SHIFT_MS: i32 = 15_000;
/// The correlation from which the audio counts as the same.
pub const SAME_AUDIO: f64 = 0.8;
/// The level given to silence, so it does not weigh more than quiet audio.
const FLOOR_DB: f32 = -80.0;
/// The coarse pass compares every this many milliseconds.
const COARSE_MS: usize = 10;

/// How a file's audio compares with another's.
#[derive(Clone, Copy, Debug, PartialEq)]
pub struct Comparison {
    /// The correlation of the envelopes at the best offset, −1 to 1.
    pub score: f64,
    /// Milliseconds to add to a time in the first file to get the same
    /// sound in the second; `None` when the audio is not the same.
    pub offset_ms: Option<i32>,
}

impl Comparison {
    pub fn same_audio(&self) -> bool {
        self.offset_ms.is_some()
    }
}

/// Compares the audio of `old` and `new`. CPU-bound: run it on a blocking
/// thread.
pub fn compare_files(old: &Path, new: &Path) -> Result<Comparison, Error> {
    Ok(compare(&envelope(old)?, &envelope(new)?))
}

/// The level of each millisecond of the first [`COMPARE_SECONDS`], in dB.
fn envelope(path: &Path) -> Result<Vec<f32>, Error> {
    let mut decoder = Decoder::open(path)?;
    let mut levels = Vec::new();
    let (mut energy, mut count) = (0.0_f64, 0_u32);
    let mut frame: u64 = 0;
    while let Some(block) = decoder.next_block()? {
        let channels = block.channels.max(1);
        let rate = u64::from(block.rate.max(1));
        for samples in block.samples.chunks_exact(channels) {
            let mono: f32 = samples.iter().sum::<f32>() / channels as f32;
            energy += f64::from(mono) * f64::from(mono);
            count += 1;
            frame += 1;
            // The frame that starts the next millisecond closes this one.
            if (frame * 1000).div_euclid(rate) > levels.len() as u64 {
                levels.push(level(energy, count));
                (energy, count) = (0.0, 0);
                if levels.len() >= COMPARE_SECONDS as usize * 1000 {
                    return Ok(levels);
                }
            }
        }
    }
    if levels.is_empty() {
        return Err(Error::Empty);
    }
    Ok(levels)
}

fn level(energy: f64, count: u32) -> f32 {
    if count == 0 {
        return FLOOR_DB;
    }
    let mean = energy / f64::from(count);
    if mean <= 0.0 {
        return FLOOR_DB;
    }
    ((10.0 * mean.log10()) as f32).max(FLOOR_DB)
}

/// Compares two envelopes (1 ms per value).
fn compare(old: &[f32], new: &[f32]) -> Comparison {
    let shorter = old.len().min(new.len());
    // At least half of the shorter file must overlap, and 5 seconds.
    let min_overlap = (shorter / 2).max(5_000.min(shorter));
    let (coarse_old, coarse_new) = (downsample(old), downsample(new));
    let max_coarse = MAX_SHIFT_MS / COARSE_MS as i32;
    let mut best = (f64::MIN, 0_i32);
    for lag in -max_coarse..=max_coarse {
        if let Some(r) = correlation(&coarse_old, &coarse_new, lag, min_overlap / COARSE_MS)
            && r > best.0
        {
            best = (r, lag);
        }
    }
    if best.0 == f64::MIN {
        return Comparison {
            score: 0.0,
            offset_ms: None,
        };
    }
    let around = best.1 * COARSE_MS as i32;
    let reach = 2 * COARSE_MS as i32;
    let mut fine = (best.0, around);
    for lag in (around - reach)..=(around + reach) {
        if let Some(r) = correlation(old, new, lag, min_overlap)
            && r > fine.0
        {
            fine = (r, lag);
        }
    }
    let score = fine.0.clamp(-1.0, 1.0);
    Comparison {
        score,
        offset_ms: (score >= SAME_AUDIO).then_some(fine.1),
    }
}

/// The envelope every [`COARSE_MS`] milliseconds: the mean of each stretch.
fn downsample(levels: &[f32]) -> Vec<f32> {
    levels
        .chunks(COARSE_MS)
        .map(|chunk| chunk.iter().sum::<f32>() / chunk.len() as f32)
        .collect()
}

/// The Pearson correlation of `a[i]` with `b[i + lag]` where both exist,
/// or `None` when they overlap by less than `min_overlap` values or one
/// side is flat (nothing to align).
fn correlation(a: &[f32], b: &[f32], lag: i32, min_overlap: usize) -> Option<f64> {
    let lag = isize::try_from(lag).ok()?;
    let start = 0.max(-lag);
    let end = (a.len() as isize).min(b.len() as isize - lag);
    if end - start < min_overlap.max(2) as isize {
        return None;
    }
    let (start, end) = (start as usize, end as usize);
    let shift = |i: usize| (i as isize + lag) as usize;
    let n = (end - start) as f64;
    let (mut sum_a, mut sum_b) = (0.0_f64, 0.0_f64);
    for i in start..end {
        sum_a += f64::from(a[i]);
        sum_b += f64::from(b[shift(i)]);
    }
    let (mean_a, mean_b) = (sum_a / n, sum_b / n);
    let (mut cov, mut var_a, mut var_b) = (0.0_f64, 0.0_f64, 0.0_f64);
    for i in start..end {
        let (x, y) = (f64::from(a[i]) - mean_a, f64::from(b[shift(i)]) - mean_b);
        cov += x * y;
        var_a += x * x;
        var_b += y * y;
    }
    if var_a <= f64::EPSILON || var_b <= f64::EPSILON {
        return None;
    }
    Some(cov / (var_a * var_b).sqrt())
}

#[cfg(test)]
mod tests {
    use super::*;

    /// Music-like audio: a note every 100 ms whose level and pitch follow a
    /// sequence picked by `seed`, after `lead_ms` of silence, at `gain`.
    fn write_wav(path: &Path, rate: u32, seconds: f64, lead_ms: u32, gain: f64, seed: u64) {
        let spec = hound::WavSpec {
            channels: 2,
            sample_rate: rate,
            bits_per_sample: 16,
            sample_format: hound::SampleFormat::Int,
        };
        let mut writer = hound::WavWriter::create(path, spec).unwrap();
        let lead = u64::from(rate) * u64::from(lead_ms) / 1000;
        for _ in 0..lead {
            writer.write_sample(0_i16).unwrap();
            writer.write_sample(0_i16).unwrap();
        }
        let note = |index: u64| {
            // SplitMix64 of the note and the seed: the same notes for a seed.
            let mut x = index ^ (seed << 32);
            x = x.wrapping_add(0x9E37_79B9_7F4A_7C15);
            x = (x ^ (x >> 30)).wrapping_mul(0xBF58_476D_1CE4_E5B9);
            x = (x ^ (x >> 27)).wrapping_mul(0x94D0_49BB_1331_11EB);
            x ^= x >> 31;
            let level = 0.05 + 0.9 * ((x >> 33) % 1000) as f64 / 1000.0;
            let freq = 200.0 + ((x >> 13) % 800) as f64;
            (level, freq)
        };
        for n in 0..(seconds * f64::from(rate)) as u64 {
            let t = n as f64 / f64::from(rate);
            let (level, freq) = note((t * 10.0) as u64);
            let sample = gain * level * 0.5 * (std::f64::consts::TAU * freq * t).sin();
            let sample = (sample * 32_767.0) as i16;
            writer.write_sample(sample).unwrap();
            writer.write_sample(sample).unwrap();
        }
        writer.finalize().unwrap();
    }

    #[test]
    fn the_same_audio_later_and_quieter_at_another_rate_gives_its_offset() {
        let dir = tempfile::tempdir().unwrap();
        let (old, new) = (dir.path().join("old.wav"), dir.path().join("new.wav"));
        write_wav(&old, 22_050, 40.0, 0, 1.0, 7);
        write_wav(&new, 44_100, 40.0, 250, 0.5, 7);
        let comparison = compare_files(&old, &new).unwrap();
        assert!(comparison.score > 0.95, "{comparison:?}");
        let offset = comparison.offset_ms.unwrap();
        assert!((offset - 250).abs() <= 5, "{comparison:?}");
        // The other way round: the points move back.
        let back = compare_files(&new, &old).unwrap().offset_ms.unwrap();
        assert!((back + 250).abs() <= 5, "{back}");
    }

    #[test]
    fn other_audio_is_not_the_same() {
        let dir = tempfile::tempdir().unwrap();
        let (old, new) = (dir.path().join("old.wav"), dir.path().join("new.wav"));
        write_wav(&old, 22_050, 40.0, 0, 1.0, 7);
        write_wav(&new, 22_050, 40.0, 0, 1.0, 8);
        let comparison = compare_files(&old, &new).unwrap();
        assert_eq!(comparison.offset_ms, None, "{comparison:?}");
        assert!(!comparison.same_audio());
    }

    #[test]
    fn flat_or_short_envelopes_give_no_offset() {
        assert_eq!(compare(&[0.0; 100], &[0.0; 100]).offset_ms, None);
        assert_eq!(compare(&[], &[1.0, 2.0]).offset_ms, None);
    }
}
