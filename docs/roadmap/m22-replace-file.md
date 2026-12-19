# M22 – Replacing a track's file

**Depends on:** M1b (moves, the journal and the trash), M5e (the buffer zone), M21 (the damage check)

## Why

A station upgrades its music: a 128 kbps MP3 bought years ago, now found as a lossless WAV or FLAC, an AAC or Opus file at a higher rate, or a sound copy of a [damaged file](../library.md#damaged-files). Today the better file can only come in as a new track:

- **The track's history is lost.** The new file is another track, with no categories, plays, separation history, listener opinion, play ratio or programming details; the old one is deleted or left as a duplicate.
- **The hand-set points are lost.** Intros, hooks and cue overrides were set by ear on the old file, and must be set again on the new one, whose timing may differ (encoder delay, another master with more or less silence).
- **A file under the same name and extension can be copied over the old one by hand, but nothing else:** an MP3 becomes an M4A, an Opus or a WAV under another name, which the scanner sees as a track gone missing and a new one.

## Scope

### Where a file is replaced

- **On a track's page:** *Replace the file* uploads a file into the buffer zone, bound to the track. Once checked, the page shows how it compares with the track's audio, then *Replace*.
- **In the buffer zone:** a file flagged *In the library* or *Same recording* offers *Replace the track's file* instead of an import, for the track it was found as (the operator picks one when several are). A selection of such files replaces their tracks' files at once, so a whole album can be upgraded in one go.
- Any of the scanner's audio formats replaces any other.

### The audio compared

- The new file is compared with the track by its audio: Heron finds where the same sound is in both (Chromaprint fingerprints, first two minutes), then measures the **offset** between them to the millisecond by correlating their decoded audio there.
- **Same audio:** the replacement can go ahead, with its offset.
- **Not the same audio** (no common sound, another version or a wrong file): the replacement needs an explicit confirmation, with the reason shown. It is never made in a selection without one.

### What the track keeps

- **Its ID**, and so its categories, plays, history, separation, statistics, likes, restrictions, labels, programming details, identification and covers.
- **Its tags:** the old file's own tags are written into the new one, whatever their format (ID3, MP4, Vorbis comments, RIFF), MusicBrainz IDs and embedded picture included. Tags kept in Heron instead of the files (`write_tags` off) stay kept in Heron.
- **Its hand-set points, shifted by the offset:** the cue overrides (`cue_in_ms`, `cue_out_ms`) and the markers (intro, second intro, hook in and out, next soft and hard). A point that falls outside the new file is dropped. Without an offset (audio confirmed as not the same) the points are kept as they were. Only then, a point dropped or no offset, is the track marked **points to check**, shown on its page until its points are saved again; a replacement whose points all moved by a measured offset needs no check.
- Crossfade overrides are durations and times before the cue-out: they do not move.
- The analysis (cue-in, cue-out, crossfade point, loudness), the waveform, the fingerprint and the damage check are done again on the new file, as for any file that changed.

### Files and undo

- The new file is filed **beside the old one**, under the same name with its own extension (` (2)` when the name is taken): the library's layout is not applied, as an upload would. Organizing the library files it like the others.
- The old file goes to the trash, in a `replace` batch journaled like every move: the track points at the new file in the step that records the old one in the trash, so the scanner never sees the track's file go missing.
- **Undo** (*To do › Changes*) brings the old file back where it was, with the points as they were, and puts the new file back in the buffer zone. After `trash_days` the old file is purged with the trash.
- A track on air plays on from the old file, which it has open; queued entries follow the new path like any move.

## Out of scope

- Replacing from the incoming folder by itself: a dropped file still waits in the buffer zone for an operator.
- Converting or transcoding: the file is used as uploaded.
- Medleys made with the track keep their rendered file; render them again to use the new one.
- Replacing a track's file with another track's file already in the library.

## Deliverables

- Migration: `staged_files.replaces_track_id` and `replacement` (the comparison), `tracks.points_to_check`, the `replace` batch and the `staging_replace` task.
- Analysis: the offset between two files' audio (fingerprint match, then correlation of the decoded audio).
- Librarian: the comparison of a file bound to a track; the `staging_replace` task (tags copied across formats, the file filed, the old one trashed, the points shifted, the track updated); its undo; the purge of a replaced file.
- API: `POST /staging/uploads` with `replaces_track_id`; `POST /staging/files/replace` (`{"file_ids", "track_id", "confirm"}`); the comparison in `GET /staging`; `points_to_check` on `GET /tracks/{id}`, cleared when the points are saved.
- Web: *Replace the file* on a track's page (upload, comparison, confirmation); *Replace the track's file* in the buffer zone, on a file and a selection; the *points to check* notice. All four catalogs.
- Docs: [Library management](../library.md#replacing-a-tracks-file), [API – Buffer zone](../api.md#buffer-zone), [Data model](../data-model.md), [Web UI](../web.md).

## Acceptance criteria

- [ ] An MP3 track's file is replaced by a WAV, an M4A and an Opus file of the same audio: the track keeps its ID, categories and history, its file has the new extension beside the old name, and the old file is in the trash.
- [ ] The offset of a file with 250 ms of silence added at its start is measured to within 5 ms, and every hand-set point moves by it; a point past the new file's end is dropped and the track marked points to check until its points are saved; with every point moved, it is not marked.
- [ ] The old file's tags, MusicBrainz IDs and embedded picture are in the new file, across ID3, MP4, Vorbis comments and RIFF; with `write_tags` off, the tags kept in Heron stay.
- [ ] A file whose audio is not the track's is refused without confirmation, alone or in a selection, and replaced with one, its points kept as they were.
- [ ] The analysis, waveform, fingerprint and damage check are done again on the new file.
- [ ] Undo brings the old file and the points back and puts the new file back in the buffer zone; a crash in the middle of a replacement is finished or rolled back on startup, never leaving the track without a file.
- [ ] A selection of an album's files replaces each track's file in one batch.
- [ ] The scanner never sees the track missing, and a track on air plays on.
- [ ] All four catalogs.
