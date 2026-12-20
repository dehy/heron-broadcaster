# M23 – New tracks

**Depends on:** M5b (programming details and selections), M5e (the buffer zone), M7 (webhooks and the public endpoints)

## Why

A station presents some tracks as **new**: a release it has just added, that it wants listeners and its website to notice. Heron has nothing to say so:

- **The date added is not it.** A track is added when its file comes into the library: a whole back catalogue imported at once is all "added" the same day, and a new release added a year ago may still be new to the station.
- **A category is not it either.** Categories drive rotation; a new track keeps its place there (A list, B list…), and making "new" a category would take it out of the one it belongs to, or need every track in two.
- **Nothing reaches the outside.** A website showing *New* beside the song on air has nothing to read in the public endpoints or the webhooks.

## Scope

### The flag

- Each track has a **New** flag, `true` or `false` (`false` for every track at first). It is a programming detail, like the mood and sound code: set by hand, kept until someone clears it, with no date of its own and no expiry.
- It changes nothing on air: rotation, tops and the clock ignore it.
- It is configuration: in the [backups](../backups.md) with the other programming details.

### Where it is set

- **On a track's page:** with its programming details (*Programming* tab), and shown as a *New* badge beside its title.
- **On a selection of tracks:** *Programming details* on the track list sets or clears it on every selected track, as for the mood (`POST /tracks/programming` with `"new": true` or `false`).
- **In the buffer zone:** *Prepare* marks files as new before they are imported; their tracks get the flag at import, as they get their categories and mood.

### Where it shows

- **Track list:** a *New* badge on the flagged tracks, and a filter (*New*, *Not new*) beside the others, which the selection's actions also use.
- **Public endpoints:** `new` (`true` or `false`) on the track of `now-playing`, each upcoming track of `queue` and each play of `history`.
- **Webhooks:** `new` on the track (and each upcoming track) of the default body, and the `{{new}}` placeholder (`true` or `false`, empty without a track) for body templates.

### Not in this milestone

- An expiry (new for so many days) or a date set: a track stays new until it is cleared.
- Rotation by the flag (a clock slot or rule for new tracks), and tops taking their new release from it.
- A *New* badge in the listener widgets.

## Deliverables

- Migration: `track_programming.is_new` and `staged_files.is_new` (`BOOLEAN NOT NULL DEFAULT FALSE`).
- `heron-api`: `new` on `GET /tracks` and `GET /tracks/{id}`, the `new` filter, `new` in `POST /tracks/programming` and `POST /staging/files/preparation` (and on the buffer's files), `new` on the public tracks and plays and on webhook tracks, `{{new}}`; backups carry it.
- `heron-librarian`: an import gives the track its file's flag.
- `heron-web`: the badge and the filter in the track list, the toggle in the programming details (a track, a selection), *Prepare* in the buffer zone, the badge on a track's page; the four catalogs.
- Docs: this file, [API](../api.md), [Data model](../data-model.md), [Library management](../library.md), [Web interface](../web.md), [Backups](../backups.md).

## Acceptance criteria

- [ ] A track marked new on its page, then on a selection by filter, shows the badge in the list and on its page; the filter finds it; clearing it removes both.
- [ ] A file prepared as new in the buffer zone becomes a new track on import; an unprepared one does not.
- [ ] `now-playing`, `queue`, `history` and a `track.started` webhook carry `new`; `{{new}}` renders `true` or `false`.
- [ ] A configuration backup restores the flag.
- [ ] Viewers cannot set it (`403`).
