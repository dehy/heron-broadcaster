# Upgrading

How to move a station to a new version of Heron without taking it off air, with Docker Compose or Docker Swarm. Built in [M8](roadmap/m8-hot-engine-upgrade.md).


## What an upgrade touches

| Service | Upgrading it on air |
|---|---|
| `heron-web`, `heron-api`, `heron-librarian`, `heron-analyzer` | At any time: the engine plays without them (queue in memory, then the fallback directory). The web interface reconnects; `heron-api` runs the database migrations when it starts. |
| `heron-engine` | Off air for a few seconds when it is simply restarted, and Icecast disconnects the listeners when its source leaves. Without a gap with the **hot handover**: the new engine takes over from the old one ([Audio engine – Upgrades and handover](audio-engine.md#upgrades-and-handover)). |
| `heron-relay` | Holds the engine's connections to the stream servers, so they outlive the engine's container ([Engine handover](handover.md#why-the-connections-go-through-a-relay)). It only carries bytes and almost never changes: `scripts/upgrade.sh` leaves it running. Restart it (`docker compose up -d heron-relay`) when a release says so; it is a short break covered by the fallback mount. |
| `mariadb`, `icecast` | Not covered here. Restarting Icecast disconnects the listeners; the engine reconnects to it. |

Two things keep the listeners: the hot handover (no gap at all), and an Icecast **fallback mount** for the times the engine does restart (a crash, a host reboot, an upgrade done the plain way). Set up both.

Before upgrading: read the release notes, and back up the database (migrations only go forward):

```sh
docker compose exec mariadb mariadb-dump -u root -p heron > heron-$(date +%F).sql
```

## Icecast fallback mount

When the engine's source leaves a mount, Icecast moves its listeners to the mount's **fallback**; with `fallback-override`, it moves them back as soon as the source returns. Listeners hear the fallback for a few seconds instead of losing the stream.

The fallback is fed by a small `icecast-fallback` service that loops one file, with `ffmpeg -re -stream_loop -1 -c copy` (no re-encoding). The `icecast` profile of `docker-compose.yml` has both, with `docker/icecast/icecast.xml`:

```xml
<mount type="normal">
  <mount-name>/live</mount-name>
  <fallback-mount>/fallback</fallback-mount>
  <fallback-override>1</fallback-override>
</mount>
<mount type="normal">
  <mount-name>/fallback</mount-name>
  <hidden>1</hidden>
</mount>
```

The fallback file **must be in the stream's format**: the same codec, sample rate, channels and bitrate as the output's encoder profile (MP3, 44.1 kHz, stereo, 128 kbps CBR for `MP3 128k`). Players do not expect the format to change mid-stream, and some stop. Use a station ID or a short bed, encoded with the same settings:

```sh
ffmpeg -i station-id.wav -c:a libmp3lame -b:a 128k -ar 44100 -ac 2 data/fallback-stream.mp3
```

Each mount the engine streams to needs its own fallback in the same format: one `icecast-fallback` per encoder profile.

With your own Icecast server, add the two `<mount>` blocks to its configuration and run the looping source next to it. Icecast can also fall back to a file in its webroot (`<fallback-mount>/fallback.mp3</fallback-mount>`), without a source to run, but it serves the file faster than real time, and listeners have been reported to wait over a minute before hearing the station again. Prefer the mount.

## Docker Compose

Upgrade with the script, from the directory of `docker-compose.yml`:

```sh
scripts/upgrade.sh 0.2.0    # or without a version, to pull the tag already set
```

It sets `HERON_VERSION=0.2.0` in `.env`, then:

1. pulls every image;
2. upgrades every service except the engines and the relays (`docker compose up -d --no-deps --wait`);
3. then, for each station's engine in turn (`heron-engine`, then the [other stations'](#several-stations) `heron-engine-<code>`), starts a second container from the new image, next to the running one: it becomes the standby;
4. waits for the standby to be healthy, then stops the old engine: the old engine hands over to the new one (its connections to its relay) and exits;
5. removes the old container, and checks that one engine is on air, before going on to the next station's.

If a standby does not become healthy within 2 min, the script removes it, leaves that running engine alone, and fails: that station stays on air on the old version, and the engines after it are not upgraded (run the script again once fixed). An engine that is not running is started.

With images built locally (`docker compose build`), add `--no-pull`. The handover happens even when the engine's image did not change: it is harmless, and a way to try it.

A plain `docker compose pull && docker compose up -d` also works, but Compose stops the old engine before starting the new one: a cold restart of a few seconds, which the fallback mount covers.

To go back to the previous version, run the script with it. Migrations are not undone: going back across a migration needs the database backup.

### Several stations

Each station has its own engine ([Several stations](stations.md#engines)). To add a station, here with the code `hits80`:

1. Add its engine, with its own state volume and its own relay, and its address in `heron-api`'s environment, in a `docker-compose.override.yml` next to `docker-compose.yml`. The variable is `HERON_ENGINE_URL_` followed by the code in capitals:

   ```yaml
   services:
     heron-engine-hits80:
       extends: { file: docker-compose.yml, service: heron-engine }
       volumes:
         - ${HERON_MUSIC_DIR:-./data/music}:/music:ro
         - ${HERON_FALLBACK_DIR:-./data/fallback}:/var/lib/heron/fallback:ro
         - engine-hits80-state:/var/lib/heron/engine
         - engine-hits80-relay:/run/heron/relay
     heron-relay-hits80:
       extends: { file: docker-compose.yml, service: heron-relay }
       volumes:
         - engine-hits80-relay:/run/heron/relay
     heron-api:
       environment:
         HERON_ENGINE_URL_HITS80: http://heron-engine-hits80:50051

   volumes:
     engine-hits80-state:
     engine-hits80-relay:
   ```

2. `docker compose up -d`: the new engine and its relay start, and `heron-api` starts again with the new variable (the first station's engine is not touched).
3. On the **Stations** page (or `POST /api/v1/stations`), add the station with the code `hits80`. It goes on air at once, with nothing scheduled yet: give it its categories, clocks, schedule and outputs.

The code names the variable, so it cannot be changed once the station exists. The first station keeps `HERON_ENGINE_URL`.

`scripts/upgrade.sh` hands over each station's engine in turn, and leaves each relay running: it finds them by their names, `heron-engine-<code>` and `heron-relay-<code>`, so keep those names. A handover of one station's engine does not touch the others'.

## Docker Swarm

A Swarm stack is deployed with `docker stack deploy` from a directory of its own. Keep there everything the stack mounts, and write its paths relative to the stack file (`docker stack deploy` resolves them from the file's directory):

```
docker-stack.yml           the stack
.env                       its settings (versions, passwords, folders)
icecast/icecast.xml        copied from docker/icecast/ in the repository
icecast/fallback-source.sh
data/                      the incoming, fallback and fallback-stream folders, unless .env points elsewhere
```

`docker stack deploy` does not read `.env` itself: load it into the shell first.

```sh
cd /path/to/the/stack
set -a; . ./.env; set +a
docker stack deploy -c docker-stack.yml heron
```

Swarm has no Compose profiles (`profiles:` is refused): to deploy the stack with or without its own Icecast, put `icecast` and `icecast-fallback` in a second file and add it with another `-c`.

### What the stack needs

A Swarm stack can start the new engine before stopping the old one (`start-first`). Give `heron-engine` this, and add `heron-relay` and its volume:

```yaml
  heron-engine:
    image: ${HERON_REGISTRY:-ghcr.io/dehy}/heron-engine:${HERON_VERSION:-latest}
    stop_grace_period: 30s
    environment:
      # …the other variables
      HERON_RELAY_SOCKET: /run/heron/relay/relay.sock
    volumes:
      # …the other volumes
      - engine-state:/var/lib/heron/engine
      - engine-relay:/run/heron/relay
    deploy:
      replicas: 1
      update_config:
        order: start-first
        failure_action: rollback
      restart_policy:
        condition: any
        delay: 10s

  heron-relay:
    image: ${HERON_REGISTRY:-ghcr.io/dehy}/heron-engine:${HERON_RELAY_VERSION:-latest}
    command: ["relay"]
    environment:
      HERON_RELAY_SOCKET: /run/heron/relay/relay.sock
    volumes:
      - engine-relay:/run/heron/relay
    healthcheck:
      test: ["CMD", "heron-engine", "relay", "--check"]
      interval: 10s
    deploy:
      replicas: 1
      restart_policy:
        condition: any

volumes:
  engine-relay:
```

And Icecast with its fallback mount, from the files next to the stack:

```yaml
  icecast:
    image: libretime/icecast:2.5.0
    # The image edits its configuration in place: start from a copy of ours.
    entrypoint: ["sh", "-c", "cp /etc/heron/icecast.xml /etc/icecast.xml && exec docker-entrypoint \"$$@\"", "--"]
    command: ["icecast", "-c", "/etc/icecast.xml"]
    environment:
      ICECAST_SOURCE_PASSWORD: ${HERON_ICECAST_SOURCE_PASSWORD}
      ICECAST_RELAY_PASSWORD: ${HERON_ICECAST_ADMIN_PASSWORD}
      ICECAST_ADMIN_PASSWORD: ${HERON_ICECAST_ADMIN_PASSWORD}
    volumes:
      - ./icecast/icecast.xml:/etc/heron/icecast.xml:ro
    ports:
      - "8000:8000"

  icecast-fallback:
    image: linuxserver/ffmpeg:9.0.2
    entrypoint: ["/fallback-source.sh"]
    command: ["/fallback", "icecast://source:${HERON_ICECAST_SOURCE_PASSWORD}@icecast:8000/fallback"]
    volumes:
      - ./icecast/fallback-source.sh:/fallback-source.sh:ro
      - ./data/fallback-stream:/fallback:ro
```

Swarm refuses to start a task whose bind-mounted folder does not exist: create the `data/` folders before deploying.

`heron-api` reads the GeoIP country database, when there is one, from `/var/lib/heron/geoip/country.mmdb` (`HERON_GEOIP_DB`): mount the folder holding it read-only ([Listener statistics – Countries](statistics.md#countries)).

`heron-api` and `heron-librarian` share the covers folder ([Library management – Where the images are](library.md#where-the-images-are)): bind-mount the same folder, owned by `HERON_LIBRARIAN_USER`, at `/var/lib/heron/covers` in both, and keep them on one node, or use a folder shared between nodes.

`heron-engine`, `heron-relay` and their volumes must stay on one node (the volumes are local, and the handover passes connections between processes): pin them with a placement constraint on a multi-node swarm. The relay must be on the network the stream servers are reached from: it connects to them, not the engine.

### Upgrading

Upgrade with the script, giving the stack's name:

```sh
scripts/upgrade.sh --swarm heron 0.2.0
```

It pulls the images on the node first, so the update does not wait for the download, then runs `docker service update --image …` for each Heron service but the relays, the engines last (`heron-engine`, then `heron-engine-<code>`, one at a time), with `start-first`, a rollback on failure and a 30 s stop grace period (set even if the stack file lacks them). The engines are always updated (`--force`), even when their image did not change. Swarm starts the new engine, waits for it to be healthy (the standby), then stops the old one, which hands over.

Each service gets the image by the digest just pulled (`ghcr.io/dehy/heron-api:edge@sha256:…`), not by its tag alone. A moving tag like `edge` is then upgraded too: by its tag, `docker service update` changes nothing when the service already names that tag and Docker cannot look the new digest up on the registry. With `--no-pull`, the digest is the one of the image already on the node; when the node has none, the service is updated by its tag, with `--force`.

Deploying the stack again (`docker stack deploy`, after changing `HERON_VERSION` in `.env`) upgrades it the same way, `start-first`, with one difference: `docker stack deploy` checks every image again, so it also replaces `heron-relay` whenever its image changed, a short break covered by the fallback mount. To leave the relay running, give it a version of its own in `.env` (`HERON_RELAY_VERSION`), changed only when a release says so.

## Checking an upgrade

```sh
docker compose exec heron-engine heron-engine ctl state     # the track on air, the queue
curl -s http://localhost:8010/status-json.xsl               # one source on /live, the listeners
```

`/healthz` of the engine reports `"role": "active"`; a `"standby"` engine left behind means a handover did not happen (see the logs of both engines). The Grafana dashboard ([Monitoring](monitoring.md)) shows the version of each service.

A new engine can only take over from an engine that speaks the same handover protocol. When a release changes it, its release notes say so, and the upgrade is a cold restart covered by the fallback mount.

## Release notes

What each release asks of an upgrade, on top of the steps above. What it brings is in the [changelog](../CHANGELOG.md).

### Edge

The services are upgraded as usual, once the cover images have moved to a folder of their own (below). Opus files whose analysis failed before are analysed again by themselves: a migration forgets their failed analysis jobs, so the next scan queues them (only those: the rest of the library is not analysed again).

The scanner reads every track's tags once more, for its MusicBrainz release group: it reads the tags only, without analysing the audio again. Webhook receivers get new `musicbrainz` and `cover_nsfw` fields on each track; receivers that refuse unknown fields must accept them first.

**The librarian starts working through the library by itself:** after the upgrade it checks every file for [damage](library.md#damaged-files), a few files a second, and identifies the tracks never identified, 10 a minute, with the station's AcoustID key and MusicBrainz ([Identification](library.md#identification)). Nothing is written into the files: what it finds waits on *To do*. Turn `identify_library` off (*Settings › Library*) to stop the identification at any time: nothing it did needs undoing.

**Tags are always written into the files.** The library setting `write_tags` is gone: tags set by hand are saved in Heron, then written into the files, also on a station that had turned it off. Such a station's tags kept so far stay in Heron only until an admin writes them (*Settings › Library*). `POST /tracks/tag-overrides` is removed (`404`): use `POST /tracks/tags`; `PATCH /settings/library` refuses `write_tags`. Upgrade `heron-librarian` with the API.

**The public queue gives one song and the public history ten**, whatever was read before. A website that shows more needs *Next songs shown* and *Previous songs shown* raised (*Settings › Station*); the most is 10 and 50.

**The cover images move from the `covers` volume to a folder** (`HERON_COVERS_FOLDER`, `./data/covers` by default), owned by `HERON_LIBRARIAN_USER` like the buffer zone: the images no longer make their folder writable by every user. Before deploying the new `docker-compose.yml` (and the new line of `.env.example`), copy the images out of the running API:

```sh
mkdir -p data/covers
docker compose cp heron-api:/var/lib/heron/covers/. data/covers/
```

With Swarm, run `docker cp <heron-api container>:/var/lib/heron/covers/. data/covers/` on the API's node, and replace the volume with the folder in the stack file, in both services. The folder must belong to `HERON_LIBRARIAN_USER` (`chown -R` it if the copy was made as another user). Once the station shows its covers, remove the old volume (`docker volume rm <project>_covers`). A cover left behind shows the placeholder until the next scan or a restored configuration file brings it back ([Backups](backups.md)).

**HLS outputs** ([HLS](hls.md)) need the new `docker-compose.yml`: the engine writes to a new `hls` volume (`HERON_HLS_DIR`), and the optional `heron-hls` service serves it. With Swarm, add the volume and the variable to the engine, and the service, to the stack file. Set `HERON_HLS_TOKEN` in `.env` (`openssl rand -hex 32`), for `heron-api` and `heron-hls`, to count their listeners, and `HERON_HLS_TRUSTED_PROXY` behind reverse proxies (`heron-hls` mounts `docker/hls/trusted-proxies.sh` for it, executable). A migration adds the `AAC 64k` and `AAC 128k` encoder profiles. Nothing changes for the other outputs.

The [live monitor](web.md#live-monitor):

- **The live monitor needs the new engine:** an engine from before it answers `WatchMonitor` with *unimplemented*, and the monitor says the engine is too old until it is upgraded too. Upgrade the engines with the API, as `scripts/upgrade.sh` does.
- **Building from source** needs CMake (`cmake` on Debian) where the API is built: the API carries its own Opus encoder for the [live monitor](web.md#live-monitor). Nothing changes for the published images.
- **Behind a reverse proxy**, the monitor is a WebSocket like `/api/v1/live`: a proxy that already passes that one passes `/api/v1/monitor` too.

### 0.3.0 to 0.4.0

The upgrade is done on air with `scripts/upgrade.sh 0.4.0` (or `--swarm <stack> 0.4.0`): the handover protocol has not changed, so the 0.4.0 engine of each station takes over from the 0.3.0 one without a gap.

1. **Back up the database** (see above): `heron-api` runs 29 more migrations when it starts, some of them long on a large library (cover images, listener totals), and going back to 0.3.0 needs the backup.
2. **Update the deployment files.** `docker-compose.yml` now has MariaDB upgrade its own tables (`MARIADB_AUTO_UPGRADE`), a `covers` volume shared by `heron-api` and `heron-librarian`, two read-only folders in `heron-api` (`HERON_GEOIP_FOLDER`, `./data/geoip`, and `HERON_ACCESS_LOGS_FOLDER`, `./data/access-logs`) and a new service, `heron-public`, in the `public` profile (below). Take the 0.4.0 `docker-compose.yml` (`git checkout v0.4.0`) and the new lines of `.env.example`; for Swarm, add the same volume, folders and environment to the stack file. Create both folders before the first start.
3. **Upgrade:** `scripts/upgrade.sh 0.4.0`. It upgrades the services that run: start `heron-public` afterwards, if the station uses the shows.

A few things to know:

- **The new shows are off**: the Dedications, the Match, the Tops and the Featured artist stay off until an admin turns them on (*Administration › Modules*); the Likes are on.
- **MariaDB's own tables are upgraded when its version changes.** The `mariadb` service of `docker-compose.yml` now sets `MARIADB_AUTO_UPGRADE`, so the image runs `mariadb-upgrade` when it starts on data of an older version. Without it, the database works but `mariadb-dump` fails, and backups have no database dump: *Column count of mysql.proc is wrong … Please use mariadb-upgrade*. A database already moved to 12.3 without it is fixed with:

  ```sh
  docker compose exec mariadb sh -c 'mariadb-upgrade -uroot -p"$MARIADB_ROOT_PASSWORD"'
  ```

  In Swarm, or with a Compose file of your own, set `MARIADB_AUTO_UPGRADE: "1"` on the MariaDB service, or run the same command in its container.
- **Play ratio:** a migration adds the tracks' ratio (1 for every track, which changes nothing) and the stations' counters. A disabled track now leaves the queue and cannot be queued by hand: re-enable the tracks you still queue by hand.
- **Daypart separation** is off until a category sets it, and changes nothing until then. It is set per category only: a station that had a value of its own (an earlier edge build) has it copied by a migration onto its categories of the Song type that had none of their own; other types (jingles, ads…), untyped categories and the station's library get none, and the station's value goes. A category shared by stations with different values takes the highest: check those categories. Its relaxation steps come between album and artist separation, so the steps after album separation moved two places (artist is 5 and 6, title 7 and 8, track 9 and 10, the fallback category 11 and 12): a migration renumbers the picks already in the rotation log and the history. Scripts reading `step` or `relaxation_applied` from the API should follow.
- **Draw depth** is on from the upgrade: *least recently played* and *weighted* slots, and hours without a clock, draw among the 20 % of their category's tracks played longest ago (at least 3), widened up to 50 % before the rules are relaxed. *Least recently played* slots no longer always take the oldest track. There is no migration: a category or a slot follows the station's depth (*Settings › Rotation*) until it sets its own. Going back to an older build drops the separation overrides of the categories and slots that set a draw depth: set them again, or remove the depth first.
- **Exact times** come with a migration (one column on the clock slots, none set): nothing changes until a slot has one. The engine and the API go together: an older engine ignores the start times (the slot then starts when the track before ends), and an older API sends none. Upgrade both, as `scripts/upgrade.sh` does.
- **Two-factor authentication** comes with a migration (three tables), and is off until a user sets it up or an admin requires it. Scripts signing in with `POST /auth/login` get `202` instead of `200` for a user with a second factor: use an [API token](api.md#authentication) instead, which needs none.
- **Cover art** comes with a migration. After it, the scanner reads every track's tags again once, for their covers (nothing is analyzed again): on a large library this takes a while, in `heron-api`, the station plays on. Looking up missing covers on the Cover Art Archive is off until asked for. Set the station's public address (*Settings › Station*) to have full cover addresses in webhooks and the public endpoints.
- **Cover images moved out of the database** into files, on a new `covers` volume mounted in `heron-api` and `heron-librarian` (`HERON_COVERS_DIR`, `/var/lib/heron/covers`; [Library management – Where the images are](library.md#where-the-images-are)). A station on an earlier edge build with cover art has its images in the database: when the API starts, before the migration that drops their columns, it writes each one to the covers folder, then the migration runs. It takes a moment on a large library, and is done once. If the folder cannot be written, the API stops with the error and changes nothing: fix the volume and start it again. Upgrade `heron-librarian` with the API (`scripts/upgrade.sh` does): an older librarian cannot store covers once the columns are gone. With a Compose file of your own, add the volume to both services, as `docker-compose.yml` does. Back up the database first, as for any upgrade: the dump taken after it has no images.
- **Page width:** a migration turns each user's `full_width` into `width` (`full` for those who had the whole width, `normal` for the others). Scripts reading `full_width` from `GET /auth/me` or `/users`, or sending it to `PUT /auth/preferences`, use `width` instead (`normal`, `wide` for 80 %, `full`). Older configuration backups restore the same way.
- **Stream servers:** a migration groups each station's outputs into [stream servers](outputs.md#stream-servers): outputs with the same kind, address, port, source login and password and admin credentials share one server, named after its address (`host:port`, with a number when two servers would have the same name). A server takes the public address of its first output: check servers whose outputs had different ones. The station details (name, description, genre, website, public) the station's outputs send most become the station's (*Settings › Station*), and each output keeps the ones that differ as its own overrides. Nothing changes on air: the engine gets the same settings for each output, and the API keeps the engine's own copy where it only differs in how it is written, so no output reconnects. Scripts managing outputs through the API now create a server (`POST /stream-servers`) and give outputs a `server_id` and a `config` with only the mount; the `statistics` of an output moved to its server (`admin_username`, `admin_password`). A configuration backup of an older build restores the same way: its outputs are grouped into servers.
- **`POST /tracks/tag-overrides/clear` is removed** (it answers `404`), with *Back to the file's tags* in the web UI. Scripts that dropped the tags kept in Heron can write them into the files instead, with `POST /library/tag-overrides/write` (admins), which keeps them in Heron too. A migration adds its library task kind; upgrade `heron-librarian` with the API, an older librarian does not know the task.
- **To organize is now To do**, at `/to-do`: `/to-organize` and its tabs (`?tab=organize`…) lead there, so bookmarks keep working. The module keeps its key, `review`. The API only gains routes and filters (`GET /library/todo`, `filter=no_intro`, `filter=no_hook`, `active_songs` on `GET /tracks`).
- **Countries** come with a migration (a `country` column on the sessions) and stay off until a GeoIP country database is provided ([Listener statistics – Countries](statistics.md#countries)): with Docker Compose, put it in `data/geoip/country.mmdb` and `docker compose up -d heron-api` (the updated `docker-compose.yml` mounts the folder); with Swarm or a Compose file of your own, mount the folder read-only in `heron-api` at `/var/lib/heron/geoip` (or set `HERON_GEOIP_DB`). Only sessions started after that get a country. **`GET /listeners/players` is gone:** scripts read `GET /listeners/breakdown?by=player`, with player families instead of user agents.
- **Listener totals per server** come with a migration (a column on `listener_totals`). When it first starts, `heron-api` recomputes the totals of the days whose sessions and samples are still kept (`retention_days`, 90 by default), once, in the background: until it is done, a server filter shows no figures for those days. Older days keep the totals of all servers only. The statistics routes only gain parameters and fields: `GET /listeners/tracks` now follows `output_id` and `server_id` too.
- **The Top 30 becomes the first of several tops.** A migration moves each station's Top 30 (its settings, show hours, website, notifications, charts, tracks taken out and programmes) into a top of its own, with the week reset at its former close and a score of 100 % likes; its show is its first hour range, on its first day every week. Check its show on *Shows › Tops* if it had several ranges. The `/api/v1/stations/{id}/top30/…` and `/shows/top30` routes are replaced by `/tops/…` ([API – Tops](api.md#tops)); the website's `top30.js` and `top30.html` keep showing the first top.
- **A new service, `heron-public`**, the public gateway of the [shows](listener-interaction.md), with its image (`heron-public`) and its port (`HERON_PUBLIC_PORT`, 8001). It is in the `public` profile of `docker-compose.yml`, so nothing starts and no port opens until you ask for it; the shows (Dedications, Match, Top 30) are new [modules](modules.md), off after the upgrade. To use them, take the new `docker-compose.yml`, set `HERON_PUBLIC_TOKEN` in `.env` (`openssl rand -hex 32`) and `HERON_PUBLIC_ALLOWED_ORIGINS` to the station's website, then `docker compose --profile public up -d`; set the station's gateway address in *Settings › Station*. In Swarm, add the service to the stack as `docker-compose.yml` has it, and give the same `HERON_PUBLIC_TOKEN` to `heron-api`. A reverse proxy in front of the gateway must pass the listener's address (`HERON_PUBLIC_CLIENT_IP_HEADER`), and keep Server-Sent Events unbuffered.
- **Certification deliveries** come with a migration (three tables) and send nothing until an admin adds one, with the `certification` module on. `heron-api` then connects out to the body's server by FTPS: port 21, and the passive data ports the server gives. A firewall in front of the host must let it out.
- **Likes** come with a migration (two tables) and are a module **on** after the upgrade, unlike the other shows: nothing changes until the gateway runs and the station puts the Likes widget on its website. Turn them off in *Administration › Modules* if the station does not want them.

### 0.2.0 to 0.3.0

The upgrade is done on air with `scripts/upgrade.sh 0.3.0` (or `--swarm <stack> 0.3.0`): the handover protocol has not changed, so the 0.3.0 engine of each station takes over from the 0.2.0 one without a gap.

1. **Back up the database** (see above): `heron-api` runs 5 more migrations when it starts, and going back to 0.2.0 needs the backup.
2. **Update the deployment files.** `docker-compose.yml` now mounts the backup folder in the API's container (`HERON_BACKUP_FOLDER`, `./data/backups` by default), passes `HERON_REVISION` and `HERON_BUILD_DATE` as build arguments, and names newer images of MariaDB, Icecast and ffmpeg (below). Take the 0.3.0 `docker-compose.yml` (`git checkout v0.3.0`); for Swarm, add the same volume to the API service of the stack file. Create the backup folder before the first start.
3. **Upgrade:** `scripts/upgrade.sh 0.3.0`.

A few things to know:

- **MariaDB 12.3, Icecast 2.5.0 and ffmpeg 9.0.2** are the images of the Compose files now (MariaDB 11.8, Icecast 2.4.4 and ffmpeg 7.1.1 before). A deployment that keeps its own versions of these is not touched; to follow, back up first ([Backups](backups.md)) and read MariaDB's notes on upgrading from 11.8.
- **Backups** have a folder: `HERON_BACKUP_FOLDER` in `.env` (`./data/backups` by default), mounted in the API's container. A banner in the web interface says if it cannot be written.
- **The engine image contains libavcodec** (for the AAC-LC encoder) and is larger. A migration adds the `AAC 96k` encoder profile, which no output uses until you pick it.
- **Processing, track levels and the backup key checks** come with migrations, applied when the API starts. A track shows its levels once it is analyzed again.
- **The About page** needs the services to run the same build: an engine of the previous version does not answer its new `GetAbout` call, so the page shows it as running, with no version and no details, until it is replaced (`scripts/upgrade.sh` does it). A migration adds the `service_heartbeats` table, where the analyzer and the librarian report every 30 seconds; a worker that has not for 90 seconds shows as stopped. Images you build yourself take `HERON_REVISION` and `HERON_BUILD_DATE` as build arguments to show the commit and the date.
- **Page addresses changed** with the page names (`/import-music`, `/migrate`, `/to-organize`, `/rotation-log`, `/processing`): update bookmarks.

### 0.1.0 to 0.2.0

The upgrade is done on air with `scripts/upgrade.sh 0.2.0` (or `--swarm <stack> 0.2.0`): the handover protocol has not changed, so the 0.2.0 engine takes over from the 0.1.0 one without a gap, and there is nothing to set.

1. **Back up the database** (see above): `heron-api` runs 21 migrations when it starts, and going back to 0.1.0 needs the backup.
2. **Update the deployment files.** `docker-compose.yml` now reads `HERON_REGISTRY` (where the images come from, `ghcr.io/dehy` by default) and passes `HERON_FFMPEG` to the engine; both are optional. Take the 0.2.0 `docker-compose.yml` (`git checkout v0.2.0`), or for Swarm, write the images of the stack file as `${HERON_REGISTRY:-ghcr.io/dehy}/heron-…` as shown above.
3. **Upgrade:** `scripts/upgrade.sh 0.2.0`.

`heron-relay` has not changed: leave it on 0.1.0. A later `docker compose up -d` replaces it, since its image tag follows `HERON_VERSION`: a short break covered by the fallback mount. In Swarm, keep `HERON_RELAY_VERSION` where it is.

After the upgrade, check:

- **Your station is now the first station**, with code `main` and named from `HERON_STATION_NAME`, holding all its categories, clocks, schedule, restrictions, history, outputs, webhooks and settings. Its code can be changed on the **Stations** page (it is in the public endpoints under `/api/v1/public/stations/{code}/…`); the single-station API routes and public endpoints answer as before. Every user keeps their role, on the first station and as the shared role.
- **Category types.** Each category gets a type: categories the FX player offers become **Jingle**, the others **Song**. A Jingle never plays twice in a row, and Jingle and Ad tracks send no metadata to the stream servers (listeners keep seeing the song before). Check them on the **Categories** page, and the types' rules in *Category types* at its bottom ([Rotation – Category types](rotation.md#category-types)).
- **The schedule** becomes the station's default schedule, unchanged; other schedules can be added for their periods.
- **The deck EQ** is flat and bypassed: the sound does not change until it is turned on.
