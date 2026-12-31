# Library management

How Heron files, identifies and reorganizes music. Delivered in [M1b](roadmap/m1b-library-management.md) by `heron-librarian`, the only service with write access to the library.

```
uploads (heron-api) ──┐
                      ├──► buffer zone ──── import ────► music library ──► scanner, analyzer
incoming folder ──────┘    fingerprint, AcoustID,       (read-write for     (read-only)
  (drop zone)              MusicBrainz, flags,           heron-librarian
                           planned path                  only)
                                                         └─ .heron-trash/  deleted tracks
```

Like iTunes' "Keep Music folder organized": new files, uploaded from the browser or dropped into the incoming folder, wait in a **buffer zone** where they are identified and checked; once someone imports them they are tagged and filed under Artist / Album / Track. Tracks are deleted through a **trash** they can be restored from until it is purged. Nothing else in the library is touched unless you ask, and every change is journaled and can be undone.

## Folders and permissions

| Folder | Compose variable (host) | Mounted in |
|---|---|---|
| Music library | `HERON_MUSIC_DIR` | `heron-librarian` read-write; `heron-api`, `heron-analyzer`, `heron-engine` read-only |
| Incoming folder | `HERON_INCOMING_FOLDER` | `heron-librarian` only |
| Buffer zone | `HERON_STAGING_FOLDER` | `heron-api` (writes uploads) and `heron-librarian`, read-write |
| Cover images | `HERON_COVERS_FOLDER` (`HERON_COVERS_DIR` in the containers, `/var/lib/heron/covers`) | `heron-api` and `heron-librarian`, read-write ([Cover art](#cover-art)) |

`heron-librarian` and `heron-api` run as `HERON_LIBRARIAN_USER` (`uid:gid`), which must own the buffer zone, the covers folder and the library: use the output of `id -u` and `id -g` for the owner of your music. The buffer zone is best on the library's file system, so imports are renames rather than copies.

## The incoming folder

- **When:** at startup, after file system changes (debounced 2 s; reads do not count), and every `HERON_INCOMING_INTERVAL` seconds (default 60). Set `HERON_INCOMING_WATCH=false` where watching does not work (some network shares).
- **What:** the same audio extensions as the scanner. Hidden files and other files (cover art, playlists, notes) are left in place.
- **Files still being copied:** files modified less than `HERON_IMPORT_SETTLE` seconds ago (default 5) wait. A file that changes while it is being imported is left for the next pass.
- **Siblings:** the files of one folder form a **group** in the buffer zone, so the files of an album agree on their release.
- Settled files **move into the buffer zone** (a rename, or a verified copy across file systems), recorded in `staged_files` before they are touched, and wait there with uploads until someone imports them. Nothing reaches the library before.
- Emptied folders are removed from the incoming folder.

## The buffer zone

New files wait in `HERON_STAGING_FOLDER`, one folder per group, until they are imported or discarded. The web UI's **Import music** page shows them; files never expire.

**Uploads** (web UI, or `POST /api/v1/staging/…`, see [API](api.md#buffer-zone)): the browser creates a group, announces each file (refused when it is not one of the scanner's audio extensions, when it is larger than `max_upload_mb`, or when it would leave less than `min_free_mb` free on the disk), then sends it in chunks of at most 16 MiB at the offset the server has. After a dropped connection it asks how far the server got and carries on from there. A file is written under a hidden temporary name and shows as complete only once its last byte has arrived. Uploads that make no progress for a day are given up.

**Identification and checks:** once a group's files are complete (no upload has made progress for 10 minutes, or none is left), `heron-librarian` reads each file's tags and duration, fingerprints it and identifies the group as described below. Each file then shows the tags it would be written with, its cover (from the Cover Art Archive), the path the [layout](#layout) gives it today, and its candidate releases. Files are **flagged** when:

| Flag | |
|---|---|
| In the library | The same file (content hash) or the same audio (fingerprint) is a library track |
| Twice here | The same file or audio waits in the buffer zone too |
| Same recording | A library track is identified as the same MusicBrainz recording |
| Unreadable | The file cannot be decoded |
| Too short | Too short to be fingerprinted (and identified) |
| Unsupported | An audio format Heron cannot decode |
| Seeking broken | The [file is damaged](#damaged-files): its seek table is empty or wrong |
| Damaged | Bytes that are not audio between its frames, or cut short |
| Files glued together | Its sample rate or channels change along it: files glued together |

**Review:** each file is reviewed in a window, one after another (*Review* on its row; ←/→ for the previous and next file, Space to listen, A to accept, S to search, M to give its tags by hand, D to discard). It shows what MusicBrainz found next to the file's own tags, field by field, and lets an operator:

- **accept the match**, after fixing any field in place (the fixes are [tag edits](#editing-tags-from-the-browser) on top of the release's tags);
- **pick another album** among those the file was found on;
- **search MusicBrainz** by title and artist (an album helps), see [Searching MusicBrainz](#searching-musicbrainz);
- **give its tags by hand** (not on MusicBrainz: its own tags, edited), the artists and albums of the library proposed while typing;
- put it in a category, or discard it.

The librarian then works out the tags and the path again. Confident matches and files without anything to look at are selected already, so a clean album is imported in one click.

**Import:** a library task (`staging_import`) files the selected ready files like any import: tags written, filed where the layout says, `cover.jpg` saved, as one `import` batch that can be undone, then analyzed. Files picked by hand are recorded as identified, files that kept their own tags as reviewed (`kept`), and files imported while they needed review wait on the review screen.

**Edit tags:** on a file or a selection, set or remove title, artist, album, album artist, year, track and disc. Edits (`tag_edits`) go on top of the tags the file gets otherwise (`base_tags`: from its identification, a release picked by hand or its own tags), so picking another release keeps them; the librarian works the path out again without looking the release up. They are written into the file on import, like an identified file's tags, in the same batch. While typing an artist, album artist or album, here and in the review, the names already in the library are proposed, the most used first (an album, those of the artist typed first).

**Prepare:** on a file, a selection or a group, set what its track gets once imported: categories (with a weight), labels, mood, sound code and whether it is [new](api.md#new-tracks). Files can be prepared until their import starts. Preparing changes neither the library nor the file; it is kept with the file in the database (`staged_file_categories`, `staged_file_labels`, `staged_files.mood`, `sound_code` and `is_new`). The import gives the track all of it in the transaction that creates it, so no track is ever in the library without its preparation, even after a crash. Categories or labels deleted in the meantime are left out.

**Replace a track's file:** a file flagged *In the library* or *Same recording* can replace its track's file instead of being imported, alone or in a selection: see [Replacing a track's file](#replacing-a-tracks-file).

**Discard:** the file is removed from the buffer zone, with what it was prepared with. It never reached the library.

**Finding imported tracks:** when an import ends, the Import music page links to its tracks in the library (`GET /tracks?batch_id=`). Their date added is the time of the import.

## Identification

Identification needs the station's own **AcoustID application key** (free keys are for non-commercial use: commercial stations need a commercial key from AcoustID). Without a key, incoming files are filed using their own tags, and nothing is flagged for review.

1. **Fingerprint:** Chromaprint of the first two minutes, like `fpcalc` (`rusty-chromaprint`). The analyzer also fingerprints every track during its analysis decode (`track_fingerprints`), so existing tracks can be identified later without reading them again.
2. **AcoustID** returns the recordings that match, with a score, and the releases they are on.
3. **The release is picked from the siblings:** the release matching the most files of the folder is picked first, then the next one for the files left. What counts is the album (release group), not the edition. A pick is applied only when it is unambiguous:
   - one release matches more files than any other; or
   - exactly one of the tied releases is titled like the files' album tag; or
   - the tied releases are on several albums, some of them studio albums (an album with no secondary type): only those are kept, the singles, compilations and live albums dropped; then
   - the tied releases are editions of one album: the earliest is picked, as a search does.
4. **MusicBrainz** gives the release's tags, once per release (not per file). A file AcoustID does not know is [searched on MusicBrainz](#searching-musicbrainz) by its title and artist: what is found waits for review, never applied by itself.
5. **Cover Art Archive:** the release's front cover at its full size, saved as `cover.jpg` in the album folder unless one is there already.

A match is **confident** when its AcoustID score is at least `min_score` (0.9) and it points to a single release: the file is imported with its tags. Otherwise the file keeps its own tags, unless a candidate is picked in the buffer zone, and is marked **needs review**, with the reason and the candidate releases (`track_identifications` once imported):

| Reason | |
|---|---|
| `not found on AcoustID` | Unknown recording |
| `best AcoustID score … is below …` | A doubtful match |
| `matches N albums, none clearly better` | A lone file on two studio albums, or on a single and a compilation, for example |
| `matches N editions of one album, none clearly better` | Files of one folder spread over the album's editions |
| `the audio could not be fingerprinted` | Undecodable, or too short |
| `found on MusicBrainz by its title and artist: pick its release` | Not known to AcoustID, [found by a search](#searching-musicbrainz) |
| `not found on MusicBrainz by its title and artist` | Not found by a search either |
| `identification failed: …` | AcoustID or MusicBrainz unreachable three times (the folder waits 1, then 2 minutes between tries), or refusing the request (an invalid AcoustID key, for example: not tried again) |

Tracks imported while they need review wait on *To do › To identify* (`heron-librarian review` lists them too), and are reviewed in the same window as the buffer zone's files: accept the match (with fixes), pick another album, search MusicBrainz, or give the track its tags by hand (`kept`, not on MusicBrainz). Before anything is written, the window shows the tags the album would give the track, next to the file's own (a `review_preview` task: nothing is changed). An accepted album is applied by the librarian like an import: MusicBrainz tags written into the file with the fixes on top, filed where the layout says, as a `review` batch that can be undone (the track then needs review again). The cover is saved afterwards, in the background: the review is done as soon as the file is filed, and the release's front cover follows as `cover.jpg` beside it (unless one is there already), however long the Cover Art Archive takes. A failed download is tried again 1, 2 and 4 minutes later, while the librarian runs. Only `embed_cover`, which writes the cover into the file in the same batch, still waits for it. While the librarian works, the window says what it is doing (waiting for the librarian, writing the tags and filing the file, searching MusicBrainz); once done, a message says what changed: the album whose tags were written and the file filed, the cover following in the background, the tags written or kept. A file the librarian left as it was (one it could not write or move) gets the reason, and the window stays on the track. A track already identified can be reviewed again from its page (*Review its MusicBrainz match*), to correct a wrong match.

**The library is identified too:** with `identify_library` on, the librarian identifies, in the background, a few tracks at a time (10 a minute), the tracks never identified: by their stored fingerprint with the AcoustID key, else by a search of their title and artist. Jingles are not: a track in a category whose type sends no metadata (Jingle, Ad) is neither identified nor searched again, and one already waiting is left off *To identify* (and `heron-librarian review`) while it is in such a category. Nothing is written: each waits on *To identify*, a confident match ready to be accepted. It gives way to the library's tasks: as soon as one waits (an import, a review), it stops until the next pass, so a slow MusicBrainz never holds them up. Tracks kept with their own tags as not on MusicBrainz are searched again every 3 months (`look_again_at`): one MusicBrainz has added since then waits on *To identify* with the albums found, the others wait 3 months more.

### Searching MusicBrainz

A search looks for the recordings titled like the file by its artist (edition notes such as `(Remastered 2011)` or `- Deluxe` left out) on official releases, and gives **one candidate per album** (release group), never an edition: Heron picks the edition the tags come from (the song's main recording, on its earliest edition). Searches are filtered by **kind of album**, from its MusicBrainz types: *Studio* (an album with no secondary type, the default), *Live*, *Compilation*, *Single / EP* and *Other* (soundtracks, remixes, demos…), several at once; when none of the kinds asked has the song, every kind is shown, and said so. The albums come studio first, then the earliest; an album titled like the album asked (or the file's album tag) first of all. Each shows its kind, its first year and how many editions were found. AcoustID's candidates are shown the same way, one per album.

**An album given by hand:** the album field also takes a MusicBrainz album's address (`https://musicbrainz.org/release-group/…`), an edition's (`https://musicbrainz.org/release/…`) or the ID alone. The search then looks on that album only, whatever its kind: the song titled like the file on it, on the edition given (else its earliest). When none of its tracks is titled so, its tracklist is shown, in order, to pick the song from.

**Rate limits:** one request per second to MusicBrainz (1.2 seconds apart, every part of the librarian together) and to the Cover Art Archive, three per second to AcoustID, with a User-Agent that identifies Heron (`HeronBroadcaster/<version> ( https://heronbroadcaster.org )`). Each request waits a full interval after the previous response, so requests never arrive closer than the limit, even when one was delayed on the way. A `503` or `429` answer slows down and retries, up to 6 times, waiting up to 8 seconds; any other refusal (`4xx`) is not tried again.

### Damaged files

The librarian checks the library's files for damage a decoder skips but a browser or a player that seeks does not, a few files a second in the background, and again when a file changes (its hash differs). MP3 only for now, read frame by frame: a VBR header without a frame count or with an empty or disordered seek table (seeking lands at the start or at the wrong place), bytes that are not audio between frames or a last frame cut short, a sample rate or channels that change along the file. Damaged tracks are listed on *To do › Damaged files* and flagged on their page: replace the file with a sound copy, or move the track to the trash. Files in the buffer zone are checked the same way, and flagged. *Settings › Library* shows how far the check is, and checks every file again.

## Tags

Written into identified files:

| Tag | Value |
|---|---|
| Title, artist | The track on the release (artist credit as printed) |
| Album, album artist | The release |
| Track, track total, disc, disc total | The position on the release |
| Date | The release group's first release date (the original year, not the reissue's) |
| Compilation | Set when the album artist is Various Artists |
| MusicBrainz IDs | Recording, release track, release, release group, artist, album artist (Picard's tag names; the database keeps the recording, release, release group and first artist) |

Fields MusicBrainz leaves empty keep the file's value. Other tags (genre, comments, lyrics, …) are never touched. Cover art is embedded only when `embed_cover` is on, and only in files without one.

The previous tags are kept in `track_tag_changes`, so a change can be undone. Re-tagging keeps the track's ID, and so its analysis, categories and history: the audio did not change.

### Editing tags from the browser

Title, artist, album, album artist, year, genre, track and disc numbers can be edited from the web UI, on one track or a selection: a field set on a selection takes the same value on every track, fields left alone keep each track's value. The programming details (ISRC, record label, BPM, mood) can be written into the files too, each track's own. Only those fields are written: comments, lyrics, pictures, ReplayGain and the others are kept as they are.

The librarian writes them as an `edit` batch, in place: the file is not moved (organizing files it by its new tags, after its dry run) and is not analyzed again. A file changed since the last scan is skipped until the scanner has read it.

### Keeping tags in Heron instead of the files

With the library setting `write_tags` off (*Settings › Library*, admins), the tag editor saves its fields in Heron's database (`track_tag_overrides`) and leaves the files as they are: for a library shared with other tools, synchronized, backed up by hash, or kept as masters. Only the tags of the `tracks` table are kept this way (title, artist, album, album artist, year, genre, track and disc numbers); the programming details are in Heron already.

- The values show at once everywhere Heron uses a track's tags: the library, rotation and its separation rules, history, now-playing, webhooks and the stream's metadata.
- The scanner, and the librarian when it writes a file, apply them on top of the tags they read, so they survive a rescan or a file changed on disk. Organizing the library files tracks by them too.
- A track's page does not warn about them: tags kept in Heron are a normal way to work, not a problem to fix.
- **Writing them into the files:** *Settings › Library* (admins) has **Write the tags kept in Heron into the files** while some tracks have some, with their number (`POST /api/v1/library/tag-overrides/write`). After a confirmation, the librarian writes each track's kept tags into its file as an `edit` batch, as the tag editor does: in place, the file not moved and not analyzed again, a file changed since the last scan skipped until the scanner has read it. It works whatever `write_tags` says: it is asked for once, on purpose. The tags stay kept in Heron afterwards, so the files and Heron agree, and later edits are kept in Heron as before. Follow it, and undo it, on *To organize*, with the other batches.
- Turned back on, `write_tags` writes edits into the files again; a field written by the tag editor drops its override, the file has the value now. Edits queued before the setting was turned off fail without touching the files.
- Imports from the buffer zone and the review screen still write tags into the files they file: `write_tags` is about tags edited on tracks of the library.

### Undoing byte for byte

Every tag write (imports, reviews, edits, undos) also records how to rebuild the file as it was from the file it wrote, in `track_tag_changes.restore`: the original's bytes as ranges of the new file (the audio, which a tag change does not touch, even shifted) and the bytes that differ (the old tags), found like rsync does. Undoing the change rebuilds the original from it, checked against the original's hash, so the file gets back the same bytes, not just the same tags.

When the file changed again since (another edit not undone), or for changes recorded before M5b, and for files over 256 MiB, undoing writes the previous tags back instead: the same tags, maybe not the same bytes.

## MusicBrainz details

For identified tracks (whose tags carry a MusicBrainz recording and release), the librarian looks up the release on MusicBrainz (`inc=labels recordings isrcs genres release-groups`, one request a second): album, record label and catalog number, ISRC, the year of first release (the earlier of the recording's and the release group's) and genres, most voted first. They are saved in `track_musicbrainz`, not in the files (they can be written there from the tag editor).

The whole library is looked up on request (*Settings*, or `POST /api/v1/library/musicbrainz-details`); once a lookup has finished, tracks without details (new tracks) are looked up in the background, up to 30 releases and artists a minute. A release MusicBrainz does not know is saved empty and not looked up again unless asked for every track.

**Artists:** each MusicBrainz artist the tracks carry is looked up once too (`artist/{mbid}?inc=url-rels`), with the releases and at the same rate, for its **Wikidata item** (`musicbrainz_artists`), which leads to the artist's Wikipedia articles and photo. An artist without a Wikidata link on MusicBrainz is saved without one; asking for every track looks every artist up again. Heron only keeps the item: it sends it to [other systems](api.md#webhooks) with the track's other identifiers, and shows it on the track's page.

### Another MusicBrainz server

The librarian asks musicbrainz.org. `HERON_MUSICBRAINZ_URL` points it at another server that answers MusicBrainz's web service: a MusicBrainz mirror, or a compatible server such as [Reprise](https://github.com/dehy/reprise). Give the service's root, ending with `/ws/2`:

```sh
HERON_MUSICBRAINZ_URL=http://musicbrainz-mirror:5000/ws/2
```

Identification, searches, the MusicBrainz details and the artists all go there, at the same pace. A server behind a password takes it in the address, `https://user:password@host/ws/2`: it is sent as HTTP basic authentication, not in the address. Percent-encode `@`, `:` and `/` in the user and the password.

## Cover art

Heron keeps a copy of each track's cover, sized for display, and shows it in the web UI, the API, the public endpoints and webhooks. The audio files are never changed for it (`save_cover` and `embed_cover` are about imports, [above](#identification)).

**Per album, with exceptions per track.** The tracks of an album share its cover; a track can have its own (a single, a radio edit). An album is its MusicBrainz release ID when its tracks have one, else its album artist (or artist) and album, ignoring case and spaces around. A track without an album or a release ID can only have a cover of its own.

**Where covers come from,** the first found wins, and a cover set by hand always does:

| Source | Shown as | |
|---|---|---|
| Set by hand | *set by hand* | An image uploaded, or an image address pasted, from the track's page, for its album or for the track only |
| Embedded in the file | *embedded in the file* | The front cover first, else any picture: ID3 `APIC`, FLAC `PICTURE`, MP4 `covr`, Vorbis `METADATA_BLOCK_PICTURE`. Read by the scanner with the tags |
| An image beside the file | its name, `cover.jpg` | `cover`, `folder` or `front`, `.jpg`, `.jpeg` or `.png`, in the file's folder, as imports save them |
| The Cover Art Archive | *Cover Art Archive* | Looked up by `heron-librarian` (below) |

- The scanner reads them when it reads a file's tags: for new and changed files, and once for every track after an upgrade to this version (the tags are read again, nothing is analyzed again).
- An embedded cover becomes its album's when the album has none, or one from a lower source. A track whose embedded cover differs from its album's (also embedded) keeps its own, as an exception. An image beside the file is read only while the album has no cover from the file or by hand.
- A cover set by hand for an album replaces the exceptions its tracks found in their files. Removing a cover (by hand or not) looks at the file and its folder again for the next source; a Cover Art Archive cover comes back only when it is asked for.
- **Stored:** each image once, by its hash (BLAKE3 of the image as found), re-encoded as two JPEGs: 600 px and 96 px on their longest side (never enlarged). Images are decoded and re-encoded, never served as found or uploaded. JPEG, PNG and WebP are read, up to 10 MB and 10,000 px a side. Covers nothing uses any more are deleted after each scan, their files too.

### NSFW covers

An operator can mark a cover as **NSFW** (not safe for work: a sexual or violent image) on the track's page. Heron changes nothing to the image and shows it as before: the mark goes with the cover's address in the [webhooks](api.md#webhooks) and the [public endpoints](api.md#public-endpoints) (`cover_nsfw`), so that a website or an app can blur or hide it. Nothing is detected: covers are not NSFW until marked.

The mark belongs to the **image**, by its hash: every album and track with that image has it, another image set in its place does not, and the same image found again later still does.

### Where the images are

The two JPEGs are **files**, in the covers folder (`HERON_COVERS_DIR`, `/var/lib/heron/covers` in the images; `HERON_COVERS_FOLDER` in `docker-compose.yml`), shared by `heron-api` and `heron-librarian`, which both store covers. The database keeps what is known of each image (the `covers` table: its hash, width and height), not the image.

- **Layout:** one folder per first two characters of the hash, then the hash and the size: `3f/3fa2…c9-600.jpg` and `3f/3fa2…c9-96.jpg`. At most 256 folders, so no folder holds too many files.
- **Written** to a temporary file in the same folder, then renamed: a crash never leaves half an image under a cover's name. Both files are written before the cover's row is added, so a cover in the database always had its files.
- **Served by the API**, as before: same addresses, same caching (`ETag`). An image whose file is missing (a volume lost or restored apart from the database) answers `404`, which the web interface shows as the placeholder, and is logged. Its files are written again whenever the same image is stored again: the scanner reading the file again, a Cover Art Archive lookup asked for, the same image set by hand, a restore of the configuration file.
- **Backups:** the covers set by hand and the station logos are in the configuration file with their images; the others are found again ([Backups](backups.md#what-the-configuration-file-holds)). The database dump has no images.

### The Cover Art Archive

A `fetch_covers` library task looks up albums without a cover, at one request a second to MusicBrainz and to the Cover Art Archive:

1. An album with a MusicBrainz release ID gets that release's front cover.
2. Otherwise, MusicBrainz is searched for releases by the album and its album artist (or artist). The best result is taken when its score is at least 90 out of 100 and it has a front cover (the next ones are tried, while they score 90 or more).
3. An unsure search (no result that high, or none with a cover) sets no cover: its results scoring at least 50, at most 5, wait on the **review screen** (*To do › Missing covers*) as candidates, with their cover. An operator picks one, which is then fetched, or refuses them all.

Front covers are fetched at their full size, as uploaded to the archive; a PNG becomes a JPEG. The archive's 1200 px copy is taken instead when the original is over 10 MB, is not an image Heron reads (a PDF) or cannot be fetched. Heron's own copy, for display, stays 600 px.

An album looked up is not looked up again by itself (found, unsure, not found or failed); asking for it does. Ask from the track list (*Find covers* on a selection), from *Settings › Library* (*Find missing covers now*: every album without a cover), or with `POST /api/v1/covers/fetch`. A track's page can also *search the Cover Art Archive*: the results are shown as candidates, even when one is sure.

With the library setting `fetch_covers` on, albums without a cover that were never looked up are looked up in the background, up to 30 a minute. It is off by default.

The candidates' thumbnails are loaded by the browser from the Cover Art Archive (`coverartarchive.org`) on the review screen and the track page.

### The station logo

Each station can have a logo (*Settings › Station*), stored like a cover, in the covers folder. It stands in for a missing cover on the public side: the public endpoints and webhooks. Heron's own pages show a neutral placeholder instead.

## Layout

Files are filed at `layout` under the library root. Default:

```
{album_artist}/{album}/{disc-}{track:02} {title}.{ext}
```

| Field | Value |
|---|---|
| `{album_artist}` | Album artist, else artist. `Compilations` for various-artists albums |
| `{artist}` | Artist, else album artist |
| `{album}`, `{title}`, `{year}`, `{ext}` | `{title}` defaults to the original file name |
| `{track}`, `{disc}` | Numbers; `{track:02}` pads to two digits |
| `{disc-}` | `2-` on multi-disc albums, nothing otherwise |

Missing artists and albums give `Unknown Artist` and `Unknown Album`. Names are made safe on every file system: `/ \ : * ? " < > |` and control characters become `_`, trailing dots and spaces are removed, a leading dot becomes `_` (hidden files are not imported), Windows reserved names (`CON`, `NUL`, …) get a `_`, and each component is at most 255 bytes.

**Files are never overwritten:** a name already taken (by a file, or by a track whose file is missing) gets ` (2)`, ` (3)`, … before the extension.

## Moves and the journal

Every move and tag write is recorded in `library_moves` before the file is touched, and the track is updated in the same step that marks the file in place, so the scanner never sees a track's file go missing:

| Step | Status |
|---|---|
| Record the operation (an imported file also gets its track, marked missing until the file is in place) | `pending` |
| Move the file without ever replacing another: a rename (`renameat2(RENAME_NOREPLACE)`, or a hard link and unlink where that is not supported); across file systems, or when tags change, a copy into a hidden `.heron-<id>` file next to the target, flushed and read back to verify, then renamed into place | |
| Point the track at the file, with its new stamp | `moved` (copy) or `done` (rename) |
| Remove the original of a copy | `done` |

On startup, before anything else, interrupted operations are **finished or rolled back**: a file that reached its new path (recognized by its content hash, or by being the same file) is recorded there; otherwise the operation is abandoned and the file stays where it was. The scanner skips files of an unfinished operation, and a [library lock](#coordination-with-the-scanner) keeps it from scanning in the middle of one.

The one replacement Heron makes is re-tagging a file in place: the re-tagged copy atomically replaces the original, which never leaves a half-written file.

## Reorganizing an existing library

Only on request, after a dry run: from the web UI (*To do › Organize*, admins), or on the command line:

```sh
docker compose exec heron-librarian heron-librarian organize           # dry run: lists every move, changes nothing
docker compose exec heron-librarian heron-librarian organize --apply   # moves, as one batch
docker compose exec heron-librarian heron-librarian undo <batch>       # back to the previous paths
docker compose exec heron-librarian heron-librarian batches            # recent batches
```

Organizing uses the files' current tags (it does not identify them). Files that are not tracks (cover art, playlists) stay where they are; emptied folders are removed.

**Undo** moves files back to their previous paths and gives them back their previous tags, byte for byte (see [Undoing byte for byte](#undoing-byte-for-byte)). Undoing an import restores the files' own tags; the files stay in the library. A file whose previous path has been taken since is left where it is and reported. An undo interrupted by a crash is resumed by running it again. An organization interrupted by a crash leaves a partial batch: run `organize --apply` again for the rest, and undo both batches to go back.

## Deleting tracks and the trash

Tracks are deleted from the web UI (*Tracks* and a track's page; operators and admins), as a library task (`delete`):

- `heron-librarian` moves each file to `.heron-trash/<batch>/<its path>` at the library root (a rename: same file system; hidden, so the scanner skips it), journaled as a `delete` batch. The track is marked deleted in the step that records the file in the trash, so a track is never in the trash without its file, nor out of it with its file there.
- A deleted track leaves the library, rotation and its categories (it is marked missing too). The queue manager takes it out of the queue within seconds, as it does for missing files; a track on air plays to its end, its file is already open.
- Tracks whose file is missing can be deleted too: only their record goes to the trash.
- Files that are not tracks (`cover.jpg`, playlists) go to the trash with the last track of their folder; emptied folders are removed.
- Its analysis, categories, overrides, identification and history are kept, so **restoring** it (undoing the batch, from the *Trash* page) brings it back whole, its file back where it was. A path taken since is reported and that track stays in the trash.
- After `trash_days` (30 by default), the librarian **purges** the trash (it looks once an hour): each track is deleted, then its file. Their plays keep their artist and title (`play_history.track_id` becomes NULL); restrictions on them go with them. Admins can also **empty the trash** at once (`empty_trash`). An interrupted purge leaves no track without its file: at worst a file waits in the trash for the next purge.

## Replacing a track's file

A track's file can be replaced by a better one (a lossless WAV or FLAC for an MP3, a higher-rate AAC or Opus, a sound copy of a [damaged file](#damaged-files)), in any of the scanner's formats, and the track stays the same track: same ID, so the same categories, plays, history, separation, statistics, likes, restrictions, labels, programming details, identification and covers.

**Where:**

- **On a track's page:** *Replace the file* uploads a file into the buffer zone, bound to the track (`replaces_track_id`). It is checked like any upload (damage, duplicates), then compared with the track.
- **In the buffer zone:** a file flagged *In the library* or *Same recording* offers *Replace the track's file* for the track it was found as. A selection of such files replaces each one's track: an album upgraded in one go.

**Compared by the audio:** once the file is ready, the librarian decodes the first two minutes of both files and correlates their loudness, millisecond by millisecond (the level of each millisecond, in dB, which neither the format, the sample rate nor a gain change alters): first every 10 ms, up to 15 seconds either way, then every millisecond around the best match. That gives the **offset** between the two, to the millisecond (`replacement` on the file: the track compared with, whether the audio is the same, the offset, the correlation score).

- **Same audio** (a correlation of 0.8 or more): ready to replace, with its offset.
- **Not the same audio** (another version, a wrong file, or a file that cannot be compared, with the reason): the replacement waits for an explicit confirmation. A selection never replaces it without one.

**The replacement** is a library task (`staging_replace`), one `replace` batch for the files asked:

1. **Tags:** the old file's tags are written into the new file, whatever their format (ID3, MP4, Vorbis comments, RIFF): title, artists, album, track and disc, date, compilation, MusicBrainz IDs, genre, ISRC, record label, BPM and mood, and its embedded cover when it is a JPEG. Tags [kept in Heron](#keeping-tags-in-heron-instead-of-the-files) stay kept in Heron.
2. **The old file goes to the trash** (`.heron-trash/<batch>/<its path>`), then the new file is **filed beside it**, under its name with the new file's extension (in its place with the same extension; ` (2)` when the name is taken), and the track points at it (path, hash, size, stamp). Both moves are journaled [like every move](#moves-and-the-journal) and made holding the library lock, so the scanner never sees the track's file go missing. An interrupted replacement is finished or rolled back on startup, never leaving the track without its file. The layout is not applied: [organizing](#reorganizing-an-existing-library) files it like any track.
3. **Hand-set points shifted by the offset:** the cue overrides (`cue_in_ms`, `cue_out_ms`) and the markers (intro, second intro, hook in and out, next soft and hard). A point outside the new file is dropped. Without an offset (audio confirmed as not the same) they stay as they were. A point dropped, or no offset, marks the track **points to check** (`tracks.points_to_check`), shown on its page until its points are saved again; points all moved by a measured offset need no check. Crossfade overrides are durations and times before the cue-out: they stay.
4. The new file's hash differs, so it is **analyzed again** (cue-in, cue-out, crossfade point, loudness, waveform, fingerprint) and checked for damage, like any changed file. Until then rotation passes the track over, as any track not analyzed yet.

A track on air plays on from the old file, which it has open; queued entries follow the new path like any move. Medleys made with the track keep their rendered file: render them again to use the new one.

**Undo** (*To do › Changes*) brings the old file back where it was and the points as they were, and puts the new file back in the buffer zone, bound to the track. After `trash_days` the old file is purged with the trash.

## Settings

Stored as JSON under the `library` name in the `settings` table; missing fields take the defaults. Change them through the API (`PATCH /api/v1/settings/library` with the fields to change, admins only; the AcoustID key is never sent back, see [API](api.md)), or on the command line:

```sh
docker compose exec heron-librarian heron-librarian settings
docker compose exec heron-librarian heron-librarian settings --set '{"acoustid_key": "…"}'
```

| Setting | Default |
|---|---|
| `acoustid_key` | none: identification off |
| `layout` | `{album_artist}/{album}/{disc-}{track:02} {title}.{ext}` |
| `min_score` | 0.9 |
| `save_cover` | true |
| `embed_cover` | false |
| `max_upload_mb` | 2048: largest file accepted by upload |
| `min_free_mb` | 5120: uploads that would leave less free space on the buffer zone's disk are refused |
| `trash_days` | 30: days deleted tracks stay in the trash |
| `write_tags` | true: tags edited from the browser are written into the files; false keeps them in Heron's database ([above](#keeping-tags-in-heron-instead-of-the-files)) |
| `fetch_covers` | false: albums without a cover are looked up on the Cover Art Archive in the background ([Cover art](#the-cover-art-archive)) |
| `identify_library` | true: tracks without a MusicBrainz match are identified in the background, and those not on MusicBrainz searched again every 3 months; what is found waits on *To identify* ([above](#identification)) |

## Work asked through the API

The web UI's review, organize, undo, tag edits, MusicBrainz lookups, imports from the buffer zone, file replacements, deletions, emptying the trash and the rendering of [medleys](medleys.md) go through the API, which cannot write to the library: it queues **library tasks** (`library_tasks`) that the librarian runs one at a time, in order, next to the buffer zone's identification (both take the library lock for each group of file operations). Results (the dry run's moves, the batch report) are stored with the task for the web UI to show. A task running when the librarian stops is marked failed: ask again (an undo resumes where it stopped; an organization is applied once more for the rest; files of an interrupted import are ready again, or imported if they made it). See [API – Library management](api.md#library-management).

## Coordination with the scanner

The scanner (in `heron-api`, read-only) and the librarian share a MariaDB named lock (`GET_LOCK`): the scanner holds it for a scan, the librarian for each group of file operations. A process that dies releases it with its connection. Since the librarian records the stamp of every file it writes, the scanner finds them unchanged and does not re-import them.

## Limitations

- The engine holds its upcoming tracks by path. The queue manager follows moves within 5 seconds ([API](api.md#queue-manager)), so only a track due to start in those seconds can be skipped.
- A search finds at most 100 recordings: for a song recorded hundreds of times, the kinds asked for count (several kinds at once leave less room for each).
- Only MP3 files are checked for damage.
- Duplicates are flagged, not refused: importing one gives it a ` (2)` suffix (or [replace the track's file](#replacing-a-tracks-file) with it).
- An upload resumes after a dropped connection, not after the page is reloaded: the file starts over (the abandoned one is given up after a day).
- Restoring works on a whole deletion (batch), not on one track of it.
- An image beside the files replaced later (a new `cover.jpg`) is not read again while the album has a cover from its files: remove the album's cover on a track's page to read it again.

Metrics: `heron_librarian_staged_total{source}`, `heron_librarian_imports_total{result}`, `heron_api_uploads_total`.
