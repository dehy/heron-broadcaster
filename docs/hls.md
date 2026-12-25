# HLS

HLS (HTTP Live Streaming) is how phones, TVs and browsers listen best: the stream is cut into short files (**segments**), listed in a **playlist** the player reads again every few seconds. Nothing stays connected, so a listener keeps the stream when their network changes, and the player picks the bitrate.

Built in [M24](roadmap/m24-hls.md).

```
encoder AAC 64k  ──┐               ┌─ live.m3u8, live-64k.m3u8 (the bitrates)
                   ├─► HLS output ─┼─ 64k/live.m3u8  + segments      ──► hls volume
encoder AAC 128k ──┘               └─ 128k/live.m3u8 + segments             │
                                                                            ▼
        heron-api (listener statistics) ◄── each playlist request ── heron-hls (nginx) ◄── players
```

## The output

An HLS output has **one or more encoder profiles**, one per bitrate offered; other outputs have one. As elsewhere, a profile shared with another output is encoded once.

| Setting | Default | Meaning |
|---|---|---|
| `folder` | required | The output's folder under `HERON_HLS_DIR`: lowercase letters, digits and `-`. Unique in the installation |
| `segment_s` | 6 | Longest segment, in seconds (2 to 10) |
| `playlist_segments` | 10 | Segments in the playlist (3 to 60) |

Its encoder profiles (`encoder_profile_id`, and `extra_encoder_profile_ids` for the other bitrates) are built-in AAC-LC, all at 48 kHz with the same channels, each with its own bitrate.

With the defaults, listeners are about 20 s behind the air.

`HERON_HLS_DIR` is a deployment setting of the engine, never an API one: an output can write and delete only in its own folder there.

A migration adds the `AAC 64k` and `AAC 128k` profiles, the set proposed for a new HLS output: low data, and the normal quality. A station that wants more can add a profile of its own (192 kbps, for instance) to its output; the address given to listeners stays the same.

## The files

| File | What it is |
|---|---|
| `<folder>/live.m3u8` | The address to give listeners: every bitrate |
| `<folder>/live-64k.m3u8` | The same, limited to 64 kbps; one per bitrate but the highest, with the bitrates up to it ([Low data](#low-data)) |
| `<folder>/64k/live.m3u8` | A bitrate's playlist |
| `<folder>/64k/<number>.aac` | A segment |

- **Segments are packed audio:** the encoder's ADTS frames, after an ID3 tag with the segment's timestamp. No container to write and no other library.
- **All bitrates are cut together**, at the same positions of the programme: a player changes bitrate between two segments. AAC frames overlap, so the change is only clean when both encoders cut the programme into frames at the same samples: every encoder starts on a multiple of 1,024 frames of the master bus, whenever it starts, and the encoded audio carries its position there. Off that grid, the error at the change is about 25 dB louder; on it, it is the lower bitrate's own.
- **Files are written aside, then renamed:** a player never reads half a file. A segment is deleted some time after it leaves the playlist, once the slowest player is done with it.
- **Segment numbers are never used twice**, so segments can be cached for good; playlists must not be.
- **Audio lost** by one bitrate (an encoder or a disk that does not keep up) is left out of all of them, with a discontinuity.
- **Turning off or deleting the output removes its files.** An engine that stops leaves them.

## Now playing

The artist and title are in the playlist (`EXT-X-DATERANGE`, with `X-TITLE` and `X-ARTIST`) and in each segment (ID3 `TIT2` and `TPE1`). Apple's player gives apps the first, hls.js both. A new segment starts when the title changes, so it changes when the listener hears it, not when the engine plays it.

Tracks whose category type sends no metadata send none here either ([Metadata](outputs.md#metadata)).

## Restarts and upgrades

The output is not a connection: nothing is handed over but the files.

- An engine that starts **reads what the last one wrote** (`.state.json` in the folder), goes on with its playlist and numbers, and marks a discontinuity. After a stop longer than the playlist, or with other bitrates, the playlist starts empty but the numbers go on. Without that file, it numbers from the Unix time in seconds, which is always past the numbers used before.
- On a [handover](handover.md), the old engine writes its last segment, short, before the new one starts its outputs.
- Timestamps wrap every 26.5 hours (33 bits at 90 kHz), which players expect.
- A disk that is slow or full loses this output's audio only, like a slow stream server.

## Serving the files

`heron-hls`, a stock nginx with Heron's configuration (`docker/hls/nginx.conf`), serves the `hls` volume, read-only. It is optional: start it with `docker compose --profile hls up -d`. It listens on `HERON_HLS_PORT` (8002); put it behind HTTPS like the web interface, and set `HERON_HLS_PUBLIC_URL` to the address listeners use for the **Listen** links of the web interface (`https://hls.example.org/<folder>/live.m3u8`). The engine never serves listeners, and listeners never reach `heron-web`.

With Docker Swarm, the engine and `heron-hls` run on the same node, or share the volume.

It allows any website to play the stream (CORS), keeps segments cacheable and playlists not. A CDN in front may cache the segments; **playlists must come from `heron-hls`**, or their listeners are not counted.

### From another server

Another server, nearer to the listeners or with more bandwidth, can serve them without a copy of the files: an nginx there fetches each segment once from `heron-hls`, keeps it, and passes the playlists on, so that the listeners are still counted.

```nginx
proxy_cache_path /var/cache/nginx/hls keys_zone=hls:10m max_size=2g inactive=10m;

server {
    listen 80;
    access_log off;

    # Behind a reverse proxy on that server: its address.
    # set_real_ip_from 172.18.0.0/16;
    # real_ip_header X-Forwarded-For;

    proxy_set_header Host hls.example.org;
    proxy_set_header X-Forwarded-For $remote_addr;
    proxy_ssl_server_name on;
    proxy_http_version 1.1;

    location ~ \.aac$ {
        proxy_pass https://hls.example.org;
        proxy_cache hls;
        proxy_cache_lock on;
    }

    # Never cached: they count the listeners.
    location / {
        proxy_pass https://hls.example.org;
    }
}
```

Add that server's address to `HERON_HLS_TRUSTED_PROXY` ([Counting listeners](#counting-listeners)). It stops with `heron-hls`: it is not a backup.

## Low data

The player limits the bitrate: only it knows the network, and what the listener asked for. Without a limit, players take the highest bitrate the connection carries, on mobile data too.

| Player | By itself | When the listener asks |
|---|---|---|
| iOS, tvOS (AVPlayer) | `preferredPeakBitRateForExpensiveNetworks`; Low Data Mode through the network path (`isConstrained`) | `preferredPeakBitRate` |
| Android, Android TV (ExoPlayer) | On a metered network, the maximum audio bitrate | The same |
| Web (hls.js) | Not possible: browsers do not reliably say which network they use | `autoLevelCapping`, then drop what is already buffered |
| Any other, Safari's own player included | | `live-64k.m3u8` |

The player apps are not part of Heron.

## Counting listeners

HLS has no connection to count. A player reads its playlist again every few seconds for as long as it plays, so those requests are the session:

1. `heron-hls` adds a random **session ID** to the links of `live.m3u8` each time it serves it: `64k/live.m3u8?s=<id>`. It works in any player, and the ID stays the same when the bitrate changes.
2. It **reports each playlist request** to `heron-api` (nginx's `mirror`), with the ID, the address and the player, authenticated by `HERON_HLS_TOKEN`. With the API stopped, playlists are still served (a player's next request waits up to 0.3 s), and the time is a [gap](statistics.md#gaps).
3. `heron-api` keeps the sessions **in memory** and, once a minute, gives those who read their playlist in the last 30 seconds to the [listener statistics](statistics.md), like the listener list of an Icecast server.

**To turn it on,** set `HERON_HLS_TOKEN` to a long random string (`openssl rand -hex 32`), the same for `heron-api` and `heron-hls`.

`heron-hls` also reports its own health check, every 10 seconds. Without any report for 30 seconds (it is stopped, or has another token), the output's listeners are **unknown, a gap, not zero**, and the *Outputs* page says why. So are the first 30 seconds after `heron-api` or `heron-hls` starts, until every player has been heard from; listeners who go on through the gap keep their session.

No access log is written: it would grow by gigabytes a day and hold addresses. The addresses follow the statistics' [privacy rules](statistics.md#privacy): used for the listener key and the country, never written; they stay in memory for about two minutes after the listener's last request.

- A bitrate's playlist opened directly has no session ID: its listeners are told apart by address and player.
- Many mobile listeners share an address: **distinct listeners** are undercounted there. Concurrent listeners, sessions and listening hours are not.
- Behind a reverse proxy, set `HERON_HLS_TRUSTED_PROXY` to the address or network (CIDR) it connects from, or to several separated by commas when requests go through several proxies: the listener's address is then the last one in `X-Forwarded-For` that is not theirs. Each proxy must pass on the `X-Forwarded-For` of the one before it: many replace it unless told to trust that proxy. Without it, every listener has the proxy's address: they are still counted, but distinct listeners and countries are wrong.
- Anyone can read a playlist without playing it, and so be counted, as anyone can open connections to an Icecast server. At most 200,000 players are followed at once.

**[Audience certification](certification.md) does not support HLS.**

## Limitations

- Built-in AAC-LC only. HE-AAC goes through the external FFmpeg encoder, which loses the position in the programme. Opus needs another container (fMP4).
- No low-latency HLS, no upload to an object store, no replay of past hours.
