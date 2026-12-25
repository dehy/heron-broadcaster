# M24 – HLS

**Depends on:** M7b (listener statistics), M8 (handover), the AAC-LC encoder of M11

## Why

Phones, TVs and browsers listen best through HLS: it survives a change of network, and the player can pick a bitrate. For a station whose listeners use apps, it becomes the main way to listen, so its listeners must be counted like Icecast's. It was one line of [M11](m11-sinks-live-dj.md); several bitrates and counting make it a milestone.

## Scope

- **An HLS output** with one or more bitrates, cut together, as packed AAC-LC audio.
- **Now playing** in the playlist and the segments, changing when the listener hears it.
- **Restarts and handovers** go on with the same playlist.
- **`heron-hls`**, an optional nginx service serving the files.
- **Low data:** a playlist limited to each lower bitrate, for the players that cannot set a limit themselves.
- **Listeners counted** in the listener statistics, from the playlist requests.
- **A warning on the *Certification* page:** HLS is not supported there.

## Out of scope

- Audience certification of HLS listeners.
- The player apps (web, iOS, tvOS, Android).
- HE-AAC, Opus and MP3 in HLS, low-latency HLS, object stores, replay.

## Deliverables

- Engine: the programme position carried with the encoded audio, outputs with several encoder profiles, the segmenter and playlists, the end of an output before a handover.
- API: the HLS output's settings and profiles, the route `heron-hls` reports to, its sessions in the collector.
- Web: the HLS output's form on the *Outputs* page; the warning on *Certification*.
- Migrations: the profiles of an output, `AAC 64k`, `AAC 128k` and `AAC 192k`.
- Docker: the `hls` volume, the `heron-hls` service and its configuration.
- Docs: [HLS](../hls.md), [Encoders and outputs](../outputs.md), [Listener statistics](../statistics.md), [Data model](../data-model.md), [API](../api.md), [Upgrading](../upgrading.md), [Monitoring](../monitoring.md), README, CHANGELOG.

## Acceptance criteria

- [ ] The output plays in Safari (macOS, iOS), an AVPlayer app, hls.js and ExoPlayer, and the playlist keeps rolling for 48 h, past the wrap of the timestamps (26.5 h).
- [ ] Changing bitrate, up and down, has no gap, repeat or audible click.
- [ ] A player limited to 64 kbps reads no other bitrate, and `live-64k.m3u8` offers no other.
- [ ] An engine restart and a handover go on with the playlist: players go on without being reloaded.
- [ ] The title changes with what the listener hears, in AVPlayer and hls.js.
- [ ] A full or slow disk affects no other output.
- [ ] An output cannot write or delete outside its folder; two outputs cannot have the same one.
- [ ] A listener who changes bitrate or network is one session. Peak, hours, sessions, countries and departures count HLS listeners.
- [ ] With `heron-api` stopped, playlists are still served, and the time is a gap.
- [ ] No address is stored or logged by `heron-hls` or `heron-api`.
- [ ] A load test of 1,000 listeners shows no effect on the engine.
- [x] The *Certification* page says that HLS is not supported.
- [ ] All four catalogs, the docs, the upgrade notes and the CHANGELOG are up to date.

## References

- [HLS](../hls.md)
- [Listener statistics](../statistics.md)
- [Engine handover](../handover.md)
