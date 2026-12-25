// SPDX-License-Identifier: AGPL-3.0-or-later

//! `heron-api`: HTTP and WebSocket API, library scanner and queue manager.
//!
//! It applies the database migrations on startup, scans the music library,
//! feeds the engine and serves the API and the ops endpoints. See
//! `docs/api.md`.

mod about;
mod agc;
mod app;
mod artists;
mod auth;
mod backups;
mod categories;
mod category_types;
mod certification;
mod clocks;
mod covers;
mod dedications;
#[cfg(test)]
mod e2e;
mod engine;
mod eq;
mod error;
mod exact_times;
mod featured_artist;
mod gateway;
mod history;
mod import;
mod labels;
mod levels;
mod librarian;
mod library;
mod likes;
mod listeners;
mod live;
mod matches;
mod medleys;
mod migrate;
mod modules;
mod monitor;
mod musicbrainz_ids;
mod outputs;
mod play_grid;
mod player;
mod public;
mod queue;
mod ratios;
mod restrictions;
mod rotation;
mod schedules;
mod selection;
mod servers;
mod settings;
mod shows;
mod staging;
mod stations;
mod status_bar;
mod sync;
mod system;
mod tops;
mod tracks;
mod two_factor;
mod users;
mod webhooks;

use std::io::{BufRead, IsTerminal, Write};
use std::net::SocketAddr;
use std::path::PathBuf;
use std::sync::Arc;
use std::time::Duration;

use anyhow::Context;
use app::{AppState, SERVICE};
use auth::{Passwords, Role};
use clap::{Parser, Subcommand};
use heron_service::about::ConfigItem;
use heron_service::db::{self, DatabaseHealth, MIGRATOR};
use heron_service::{LogArgs, MetricsArgs};
use library::{Library, ScanOptions};

#[derive(Debug, Parser)]
#[command(name = SERVICE, version, about = "Heron Broadcaster API")]
struct Cli {
    #[command(subcommand)]
    command: Option<Command>,

    /// Address of the HTTP server (API, `/healthz`, `/metrics`).
    #[arg(
        long,
        env = "HERON_HTTP_ADDR",
        default_value = "0.0.0.0:8080",
        global = true
    )]
    http_addr: SocketAddr,

    /// MariaDB URL, e.g. `mysql://heron:secret@mariadb:3306/heron`.
    #[arg(
        long,
        env = "HERON_DATABASE_URL",
        hide_env_values = true,
        global = true
    )]
    database_url: Option<String>,

    /// gRPC address of the engine.
    #[arg(
        long,
        env = "HERON_ENGINE_URL",
        default_value = "http://heron-engine:50051"
    )]
    engine_url: String,

    /// Root of the music library. Track paths are stored relative to it.
    #[arg(long, env = "HERON_LIBRARY_DIR", default_value = "/music")]
    library_dir: PathBuf,

    /// The buffer zone, where uploads are written (read-write, shared with
    /// heron-librarian, which imports them).
    #[arg(long, env = "HERON_STAGING_DIR", default_value = "/staging")]
    staging_dir: PathBuf,

    /// The stream servers' access logs, mounted read-only, for audience
    /// certification (docs/certification.md).
    #[arg(
        long,
        env = "HERON_ACCESS_LOGS_DIR",
        default_value = "/var/lib/heron/access-logs"
    )]
    access_logs_dir: PathBuf,

    /// Where backups are written (docs/backups.md).
    #[arg(
        long,
        env = "HERON_BACKUP_DIR",
        default_value = "/var/lib/heron/backups"
    )]
    backup_dir: PathBuf,

    /// The covers folder, where cover images are written (read-write,
    /// shared with heron-librarian).
    #[arg(
        long,
        env = "HERON_COVERS_DIR",
        default_value = "/var/lib/heron/covers"
    )]
    covers_dir: PathBuf,

    /// A GeoIP country database (MaxMind DB format) for the listeners'
    /// countries; countries are off while the file is missing.
    #[arg(
        long,
        env = "HERON_GEOIP_DB",
        default_value = "/var/lib/heron/geoip/country.mmdb"
    )]
    geoip_db: PathBuf,

    /// Seconds between full library scans (file system events also trigger scans).
    #[arg(long, env = "HERON_SCAN_INTERVAL", default_value_t = 3600)]
    scan_interval: u64,

    /// Watch the library for changes. Turn off on file systems without
    /// change notifications (some network shares); periodic scans still run.
    #[arg(long, env = "HERON_LIBRARY_WATCH", default_value_t = true, action = clap::ArgAction::Set)]
    library_watch: bool,

    /// Seconds a file must stay unmodified before it is imported, so files
    /// still being copied are not read half-written.
    #[arg(long, env = "HERON_IMPORT_SETTLE", default_value_t = 5)]
    import_settle: u64,

    #[command(flatten)]
    log: LogArgs,

    #[command(flatten)]
    metrics: MetricsArgs,
}

#[derive(Debug, Subcommand)]
enum Command {
    /// Exit 0 if the running server answers `/healthz` (used by Docker).
    Healthcheck,
    /// Print the OpenAPI document (JSON).
    Openapi,
    /// Manage users. Passwords are read from the terminal, or from the
    /// first line of stdin when it is not a terminal.
    #[command(subcommand)]
    User(UserCommand),
    /// Back up, list and restore backups (docs/backups.md).
    #[command(subcommand)]
    Backup(BackupCommand),
}

#[derive(Debug, Subcommand)]
enum BackupCommand {
    /// Back up now: the configuration file and the database dump.
    Create,
    /// List the backups, newest first.
    List,
    /// Restore a backup's configuration file, by its name
    /// (`2026-11-03T03-30-00Z-daily`). Restart heron-api afterwards, so the
    /// engines get the restored configuration; everyone signs in again.
    Restore {
        name: String,
        /// The key of an encrypted backup: a file holding it, or `-` to
        /// read it from the standard input.
        #[arg(long)]
        key_file: Option<PathBuf>,
    },
}

#[derive(Debug, Subcommand)]
enum UserCommand {
    /// Create a user, e.g. the first admin: `user add admin --role admin`.
    Add {
        username: String,
        /// viewer, operator or admin.
        #[arg(long, default_value = "viewer")]
        role: Role,
    },
    /// Set a user's password (and sign them out everywhere).
    Passwd { username: String },
    /// Remove a user's second factors (authenticator app, passkeys and
    /// recovery codes), for someone who lost them all.
    #[command(name = "reset-2fa")]
    Reset2fa { username: String },
    /// List users.
    List,
}

fn main() -> anyhow::Result<()> {
    let cli = Cli::parse();
    match cli.command {
        Some(Command::Healthcheck) => {
            heron_service::probe::probe(cli.http_addr, "/healthz", Duration::from_secs(3))?;
            Ok(())
        }
        Some(Command::Openapi) => {
            let document = serde_json::to_string_pretty(&app::openapi())?;
            println!("{document}");
            Ok(())
        }
        Some(Command::User(command)) => manage_users(cli.database_url, cli.covers_dir, command),
        Some(Command::Backup(command)) => {
            manage_backups(cli.database_url, cli.backup_dir, cli.covers_dir, command)
        }
        None => run(cli),
    }
}

#[tokio::main]
async fn run(cli: Cli) -> anyhow::Result<()> {
    let _telemetry = heron_service::telemetry::init_tracing(&cli.log, SERVICE)?;
    let metrics = heron_service::ops::install_metrics(SERVICE, &cli.metrics)?;
    let database_url = cli
        .database_url
        .context("HERON_DATABASE_URL (or --database-url) is required")?;

    let pool = db::connect(&database_url, db::ConnectOptions::default()).await?;
    let covers = heron_library::covers::Files::new(cli.covers_dir.clone());
    migrate::run(&pool, &covers).await?;
    if let Err(error) = covers.check() {
        tracing::error!(
            dir = %cli.covers_dir.display(),
            %error,
            "the covers folder cannot be written: covers are not stored"
        );
    }
    tracing::info!(
        migrations = MIGRATOR.iter().count(),
        "database schema is up to date"
    );
    let users: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM users WHERE enabled")
        .fetch_one(&pool)
        .await?;
    if users == 0 {
        tracing::warn!(
            "no user yet: create the first admin with \
             `docker compose exec heron-api heron-api user add admin --role admin`"
        );
    }

    let staging_dir = cli.staging_dir.clone();
    let library_dir = cli.library_dir.clone();
    let library = Arc::new(Library::new(
        pool.clone(),
        cli.library_dir.clone(),
        covers.clone(),
    ));
    let webhooks = webhooks::Webhooks::new(pool.clone()).context("cannot set up webhooks")?;
    let stations = stations::Stations::start(
        pool.clone(),
        cli.engine_url,
        stations::engines_from_env(),
        std::env::var("HERON_STATION_NAME").ok(),
        Arc::clone(&webhooks),
    )
    .await
    .context("cannot start the stations")?;
    let station_count = stations.all().len();
    let geoip_db = cli.geoip_db.clone();
    let geoip =
        listeners::geoip::GeoIp::new((!geoip_db.as_os_str().is_empty()).then(|| geoip_db.clone()));
    if geoip.database().is_none() {
        tracing::info!(path = %geoip_db.display(), "no GeoIP country database: listener countries are off");
    }
    let listeners = listeners::Collector::with_geoip(pool.clone(), geoip)
        .context("cannot set up listener statistics")?;
    let backup_dir = cli.backup_dir.clone();
    let backups =
        backups::Backups::new(cli.backup_dir.clone(), database_url.clone(), covers.clone());

    let mut tasks = vec![
        tokio::spawn(library.clone().run(ScanOptions {
            interval: Duration::from_secs(cli.scan_interval.max(60)),
            watch: cli.library_watch,
            settle: Duration::from_secs(cli.import_settle),
        })),
        tokio::spawn(Arc::clone(&webhooks).send_loop()),
    ];
    tasks.push(tokio::spawn(Arc::clone(&listeners).run()));
    tasks.push(tokio::spawn(artists::run_linker(
        pool.clone(),
        Arc::clone(&stations),
    )));
    tasks.push(tokio::spawn(medleys::run_linker(pool.clone())));
    tasks.push(tokio::spawn(shows::notify(
        pool.clone(),
        Arc::clone(&stations),
        Arc::clone(&webhooks),
    )));
    let public_token = std::env::var("HERON_PUBLIC_TOKEN").ok();
    let gateway_token = gateway::token_from(public_token.as_deref());
    let hls_token = gateway::token_from(std::env::var("HERON_HLS_TOKEN").ok().as_deref());
    // Empty in the Compose file when unset.
    let hls_public_url: Option<Arc<str>> = std::env::var("HERON_HLS_PUBLIC_URL")
        .ok()
        .filter(|url| !url.is_empty())
        .map(Into::into);
    tasks.push(tokio::spawn(levels::run(pool.clone())));
    tasks.push(tokio::spawn(users::purge_sessions(pool.clone())));
    tasks.push(tokio::spawn(likes::purge(pool.clone())));
    tasks.push(tokio::spawn(exact_times::purge(pool.clone())));
    tasks.push(tokio::spawn(featured_artist::purge(pool.clone())));
    tasks.push(tokio::spawn(certification::run(
        pool.clone(),
        cli.access_logs_dir.clone(),
    )));
    match certification::DeliverySender::new() {
        Ok(sender) => tasks.push(tokio::spawn(
            certification::DeliveryWorker::new(pool.clone(), Arc::clone(&webhooks), sender).run(),
        )),
        Err(error) => tracing::error!(%error, "cannot set up the certification deliveries"),
    }
    tasks.push(tokio::spawn(dedications::run(
        pool.clone(),
        Arc::clone(&stations),
    )));
    tasks.push(tokio::spawn(matches::run(
        pool.clone(),
        Arc::clone(&stations),
        Arc::clone(&webhooks),
    )));
    tasks.push(tokio::spawn(tops::run(
        pool.clone(),
        Arc::clone(&stations),
        Arc::clone(&webhooks),
    )));
    tasks.push(tokio::spawn(
        Arc::clone(&backups).run_daily(pool.clone(), Arc::clone(&stations)),
    ));
    let (load, system) = tokio::sync::watch::channel(None);
    tasks.push(tokio::spawn(system::run(load)));

    let about = about::Own::with_common(
        &cli.log,
        &cli.metrics,
        cli.http_addr,
        [
            ConfigItem::text("HERON_LIBRARY_DIR", library_dir.display()),
            ConfigItem::text("HERON_STAGING_DIR", staging_dir.display()),
            ConfigItem::text("HERON_BACKUP_DIR", backup_dir.display()),
            ConfigItem::text("HERON_COVERS_DIR", cli.covers_dir.display()),
            ConfigItem::text("HERON_GEOIP_DB", geoip_db.display()),
            ConfigItem::secret("HERON_DATABASE_URL", Some(&database_url)),
            ConfigItem::secret(
                "HERON_PUBLIC_TOKEN",
                gateway_token.is_some().then_some("set"),
            ),
            ConfigItem::secret("HERON_HLS_TOKEN", hls_token.is_some().then_some("set")),
            ConfigItem::text(
                "HERON_HLS_PUBLIC_URL",
                hls_public_url.as_deref().unwrap_or_default(),
            ),
            ConfigItem::text("HERON_SCAN_INTERVAL", cli.scan_interval),
            ConfigItem::flag("HERON_LIBRARY_WATCH", cli.library_watch),
            ConfigItem::text("HERON_IMPORT_SETTLE", cli.import_settle),
            ConfigItem::text("stations", station_count),
        ],
    );
    let health = DatabaseHealth(pool.clone());
    let state = AppState {
        pool: pool.clone(),
        health: health.clone(),
        library,
        stations,
        passwords: Arc::new(Passwords::default()),
        staging: Arc::new(staging_dir.clone()),
        webhooks,
        listeners,
        backups,
        system,
        about: Arc::new(about),
        two_factor: Default::default(),
        gateway_token,
        hls_token,
        hls_public_url,
    };
    let router = app::router(state).merge(heron_service::ops_router(SERVICE, metrics, health));

    let served = heron_service::serve(cli.http_addr, router).await;
    for task in tasks {
        task.abort();
    }
    pool.close().await;
    Ok(served?)
}

/// Reads a password without echoing it on a terminal.
/// The backup key from `--key-file`: a file, or `-` for the standard input.
fn read_key_file(path: &std::path::Path) -> anyhow::Result<String> {
    if path.as_os_str() == "-" {
        let mut text = String::new();
        std::io::Read::read_to_string(&mut std::io::stdin(), &mut text)
            .context("cannot read the key from the standard input")?;
        Ok(text)
    } else {
        std::fs::read_to_string(path).with_context(|| format!("cannot read {}", path.display()))
    }
}

fn read_password(prompt: &str) -> anyhow::Result<String> {
    let stdin = std::io::stdin();
    let terminal = stdin.is_terminal();
    let mut saved = None;
    if terminal {
        eprint!("{prompt}");
        std::io::stderr().flush()?;
        if let Ok(mut termios) = rustix::termios::tcgetattr(&stdin) {
            saved = Some(termios.clone());
            termios
                .local_modes
                .remove(rustix::termios::LocalModes::ECHO);
            let _ =
                rustix::termios::tcsetattr(&stdin, rustix::termios::OptionalActions::Now, &termios);
        }
    }
    let mut line = String::new();
    let read = stdin.lock().read_line(&mut line);
    if let Some(saved) = saved {
        let _ = rustix::termios::tcsetattr(&stdin, rustix::termios::OptionalActions::Now, &saved);
        eprintln!();
    }
    read?;
    Ok(line.trim_end_matches(['\r', '\n']).to_owned())
}

#[tokio::main(flavor = "current_thread")]
async fn manage_users(
    database_url: Option<String>,
    covers_dir: PathBuf,
    command: UserCommand,
) -> anyhow::Result<()> {
    let database_url =
        database_url.context("HERON_DATABASE_URL (or --database-url) is required")?;
    let pool = db::connect(
        &database_url,
        db::ConnectOptions {
            max_connections: 1,
            max_attempts: 3,
        },
    )
    .await?;
    migrate::run(&pool, &heron_library::covers::Files::new(covers_dir)).await?;
    let passwords = Passwords::default();
    match command {
        UserCommand::Add { username, role } => {
            let password = read_password("Password: ")?;
            let user = users::add_user(&pool, &passwords, &username, &password, role)
                .await
                .map_err(|error| anyhow::anyhow!("{error}"))?;
            println!("user {} created ({})", user.username, user.role.as_str());
        }
        UserCommand::Passwd { username } => {
            let id = users::user_id(&pool, &username)
                .await
                .map_err(|error| anyhow::anyhow!("{error}"))?;
            let password = read_password("New password: ")?;
            users::set_password(&pool, &passwords, id, &password, None)
                .await
                .map_err(|error| anyhow::anyhow!("{error}"))?;
            println!("password of {username} changed");
        }
        UserCommand::Reset2fa { username } => {
            let id = users::user_id(&pool, &username)
                .await
                .map_err(|error| anyhow::anyhow!("{error}"))?;
            let removed = two_factor::reset(&pool, id)
                .await
                .map_err(|error| anyhow::anyhow!("{error}"))?;
            if removed {
                println!("second factors of {username} removed: they sign in with their password");
            } else {
                println!("{username} had no second factor");
            }
        }
        UserCommand::List => {
            let users = users::all_users(&pool)
                .await
                .map_err(|error| anyhow::anyhow!("{error}"))?;
            for user in users {
                let two_factor = &user.two_factor;
                let state = if two_factor.totp || two_factor.passkeys > 0 {
                    "2fa"
                } else if two_factor.required {
                    "2fa to set up"
                } else {
                    ""
                };
                println!(
                    "{:<24} {:<9} {:<13} {}",
                    user.username,
                    user.role.as_str(),
                    state,
                    if user.enabled { "" } else { "disabled" }
                );
            }
        }
    }
    pool.close().await;
    Ok(())
}

#[tokio::main(flavor = "current_thread")]
async fn manage_backups(
    database_url: Option<String>,
    backup_dir: PathBuf,
    covers_dir: PathBuf,
    command: BackupCommand,
) -> anyhow::Result<()> {
    let database_url =
        database_url.context("HERON_DATABASE_URL (or --database-url) is required")?;
    let pool = db::connect(
        &database_url,
        db::ConnectOptions {
            max_connections: 2,
            max_attempts: 3,
        },
    )
    .await?;
    let covers = heron_library::covers::Files::new(covers_dir);
    migrate::run(&pool, &covers).await?;
    let backups = backups::Backups::new(backup_dir, database_url, covers);
    let fail = |error: error::ApiError| anyhow::anyhow!("{error}");
    match command {
        BackupCommand::Create => {
            let backup = backups
                .create(&pool, backups::Kind::Manual)
                .await
                .map_err(fail)?;
            println!("{}", backup.name);
            if let Some(error) = backup.database_error {
                eprintln!("the database dump failed: {error}");
            }
        }
        BackupCommand::List => {
            for backup in backups.list().map_err(fail)? {
                println!(
                    "{:<40} config {:>10} B  database {}",
                    backup.name,
                    backup.config_size,
                    match (backup.database_size, &backup.database_error) {
                        (Some(size), _) => format!("{size} B"),
                        (None, Some(error)) => format!("failed: {error}"),
                        (None, None) => "none".to_owned(),
                    }
                );
            }
        }
        BackupCommand::Restore { name, key_file } => {
            let bytes = backups
                .read(&name)
                .map_err(|error| anyhow::anyhow!("{error}: see `heron-api backup list`"))?;
            let identity = match key_file {
                None => None,
                Some(path) => {
                    let text = tokio::task::spawn_blocking(move || read_key_file(&path)).await??;
                    Some(backups::parse_key(&text).map_err(fail)?)
                }
            };
            let report = backups
                .restore(&pool, None, &bytes, false, identity.as_ref())
                .await
                .map_err(fail)?;
            println!("{}", serde_json::to_string_pretty(&report)?);
        }
    }
    pool.close().await;
    Ok(())
}

#[cfg(test)]
mod tests {
    use super::*;

    use heron_service::db::ScratchDatabase;

    /// Applies the migrations to a scratch MariaDB database (see
    /// `HERON_TEST_DATABASE_URL`). Skipped when no test database is configured.
    #[tokio::test]
    async fn migrations_apply_and_are_idempotent() {
        let Some(db) = ScratchDatabase::create().await else {
            return;
        };
        let pool = db.pool.clone();
        MIGRATOR.run(&pool).await.unwrap();

        let tables: Vec<String> = sqlx::query_scalar(
            "SELECT CAST(table_name AS CHAR) FROM information_schema.tables \
             WHERE table_schema = DATABASE() ORDER BY table_name",
        )
        .fetch_all(&pool)
        .await
        .unwrap();
        for expected in [
            "agc_presets",
            "analysis_jobs",
            "api_tokens",
            "artist_names",
            "artist_similar",
            "artist_suggestions",
            "artists",
            "categories",
            "category_stations",
            "medley_stations",
            "restriction_stations",
            "clock_schedule",
            "schedules",
            "schedule_periods",
            "clock_slots",
            "clocks",
            "encoder_profiles",
            "listener_day_keys",
            "listener_samples",
            "listener_sessions",
            "listener_totals",
            "outputs",
            "play_history",
            "play_vote_devices",
            "play_votes",
            "restrictions",
            "rotation_picks",
            "sessions",
            "settings",
            "station_settings",
            "stations",
            "track_analysis",
            "track_artists",
            "track_categories",
            "track_overrides",
            "tracks",
            "user_recovery_codes",
            "user_station_roles",
            "user_totp",
            "user_webauthn",
            "users",
            "webhook_deliveries",
            "webhooks",
        ] {
            assert!(tables.iter().any(|t| t == expected), "missing {expected}");
        }

        // The default encoder profiles (docs/outputs.md#default-profiles).
        let profiles: Vec<(String, String, u16, u32, u8, Option<String>)> = sqlx::query_as(
            "SELECT name, CAST(encoder AS CHAR), bitrate_kbps, sample_rate, channels, \
             JSON_UNQUOTE(JSON_EXTRACT(options, '$.mode')) FROM encoder_profiles ORDER BY id",
        )
        .fetch_all(&pool)
        .await
        .unwrap();
        let profiles: Vec<_> = profiles
            .iter()
            .map(|(name, encoder, bitrate, rate, channels, mode)| {
                (
                    name.as_str(),
                    encoder.as_str(),
                    *bitrate,
                    *rate,
                    *channels,
                    mode.as_deref(),
                )
            })
            .collect();
        assert_eq!(
            profiles,
            [
                ("MP3 128k", "mp3", 128, 44_100, 2, Some("cbr")),
                ("AAC 96k", "aac", 96, 48_000, 2, None),
                ("AAC 64k", "aac", 64, 48_000, 2, None),
                ("AAC 128k", "aac", 128, 48_000, 2, None),
            ]
        );

        // Long paths stay unique through the generated hash column.
        let mut tx = pool.begin().await.unwrap();
        let long_path = format!("/music/{}.flac", "a".repeat(3000));
        sqlx::query("INSERT INTO tracks (path) VALUES (?)")
            .bind(&long_path)
            .execute(&mut *tx)
            .await
            .unwrap();
        let duplicate = sqlx::query("INSERT INTO tracks (path) VALUES (?)")
            .bind(&long_path)
            .execute(&mut *tx)
            .await;
        assert!(duplicate.is_err());
        tx.rollback().await.unwrap();
        db.drop().await;
    }

    /// An existing Heron upgrades to one station holding all it had: its
    /// clocks, schedule, history, rotation log, outputs, webhooks,
    /// listener totals and per-station settings.
    #[tokio::test]
    async fn an_existing_heron_becomes_its_first_station() {
        const STATIONS: i64 = 20261117000000;
        let Ok(admin_url) = std::env::var("HERON_TEST_DATABASE_URL") else {
            return;
        };
        let admin_url = admin_url.trim_end_matches('/').to_owned();
        let name = format!("heron_upgrade_{}", std::process::id());
        let admin = sqlx::MySqlPool::connect(&admin_url).await.unwrap();
        sqlx::query(sqlx::AssertSqlSafe(format!("CREATE DATABASE `{name}`")))
            .execute(&admin)
            .await
            .unwrap();
        let pool = sqlx::MySqlPool::connect(&format!("{admin_url}/{name}"))
            .await
            .unwrap();

        // A Heron of one station, before M13.
        MIGRATOR.run_to(STATIONS - 1, &pool).await.unwrap();
        sqlx::raw_sql(
            "INSERT INTO settings (name, value) VALUES
                 ('station', '{\"timezone\": \"Europe/Paris\"}'),
                 ('playout', '{}'), ('queue', '{\"autofill\": false, \"min_queued\": 4}'),
                 ('library', '{}'),
                 ('medleys', '{\"category_id\": 9, \"name_from\": \"titles\"}');
             INSERT INTO categories (id, name) VALUES (9, 'Medleys');
             INSERT INTO medleys (id, recipe) VALUES (5, '{}');
             INSERT INTO users (id, username, password_hash, role) VALUES (3, 'op', 'x', 'operator');
             INSERT INTO clocks (id, name) VALUES (7, 'Morning');
             INSERT INTO clock_schedule (day_of_week, hour, clock_id) VALUES (1, 6, 7);
             INSERT INTO play_history (title, started_at, deck, source)
                 VALUES ('Song', NOW(6), 'a', 'rotation');
             INSERT INTO rotation_picks (planned_at, step, explanation)
                 VALUES (NOW(6), 0, '{}');
             INSERT INTO outputs (name, kind, encoder_profile_id, config)
                 SELECT 'Main', 'icecast', MIN(id), '{}' FROM encoder_profiles;
             INSERT INTO webhooks (name, url, events, secret)
                 VALUES ('Site', 'https://example.org/hook', '[]', 'whsec');
             INSERT INTO listener_totals (output_id, day, minutes, peak, average, listening_hours)
                 VALUES (NULL, '2026-10-01', 60, 3, 1.5, 1.5);",
        )
        .execute(&pool)
        .await
        .unwrap();

        MIGRATOR.run(&pool).await.unwrap();

        let stations: Vec<(u64, String, String, bool)> =
            sqlx::query_as("SELECT id, name, code, enabled FROM stations")
                .fetch_all(&pool)
                .await
                .unwrap();
        assert_eq!(stations, [(1, String::new(), "main".to_owned(), true)]);
        // The schedule became the first station's default schedule.
        let hours: Vec<(u64, bool, u8, u8, u64)> = sqlx::query_as(
            "SELECT s.station_id, s.is_default, cs.day_of_week, cs.hour, cs.clock_id
             FROM clock_schedule cs JOIN schedules s ON s.id = cs.schedule_id",
        )
        .fetch_all(&pool)
        .await
        .unwrap();
        assert_eq!(hours, [(1, true, 1, 6, 7)]);
        for table in [
            "clocks",
            "play_history",
            "rotation_picks",
            "outputs",
            "webhooks",
            "listener_totals",
        ] {
            let elsewhere: i64 = sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
                "SELECT COUNT(*) FROM {table} WHERE station_id <> 1"
            )))
            .fetch_one(&pool)
            .await
            .unwrap();
            let first: i64 = sqlx::query_scalar(sqlx::AssertSqlSafe(format!(
                "SELECT COUNT(*) FROM {table} WHERE station_id = 1"
            )))
            .fetch_one(&pool)
            .await
            .unwrap();
            assert_eq!((first, elsewhere), (1, 0), "{table}");
        }
        let moved: Vec<String> = sqlx::query_scalar(
            "SELECT name FROM station_settings WHERE station_id = 1 ORDER BY name",
        )
        .fetch_all(&pool)
        .await
        .unwrap();
        assert_eq!(moved, ["medley_categories", "playout", "queue", "station"]);
        let shared: Vec<(String, String)> =
            sqlx::query_as("SELECT name, CAST(value AS CHAR) FROM settings ORDER BY name")
                .fetch_all(&pool)
                .await
                .unwrap();
        assert_eq!(
            shared,
            [
                ("library".to_owned(), "{}".to_owned()),
                (
                    "medleys".to_owned(),
                    r#"{"name_from": "titles"}"#.to_owned()
                )
            ]
        );
        let medleys = medleys::categories_of(&pool, 1).await.unwrap();
        assert_eq!(medleys.category_id, Some(9));
        // Categories and medleys are the first station's.
        let tags: (i64, i64, i64) = sqlx::query_as(
            "SELECT (SELECT COUNT(*) FROM category_stations WHERE category_id = 9 AND station_id = 1),
                    (SELECT COUNT(*) FROM medley_stations WHERE medley_id = 5 AND station_id = 1),
                    (SELECT COUNT(*) FROM restriction_stations)",
        )
        .fetch_one(&pool)
        .await
        .unwrap();
        assert_eq!(tags, (1, 1, 0));
        let role: String = sqlx::query_scalar(
            "SELECT CAST(role AS CHAR) FROM user_station_roles WHERE user_id = 3 AND station_id = 1",
        )
        .fetch_one(&pool)
        .await
        .unwrap();
        assert_eq!(role, "operator");
        let queue: settings::QueueSettings =
            settings::load_for(&pool, 1, settings::QueueSettings::SETTINGS_NAME)
                .await
                .unwrap();
        assert_eq!((queue.autofill, queue.min_queued), (false, 4));

        // The API names the station from HERON_STATION_NAME.
        let webhooks = webhooks::Webhooks::new(pool.clone()).unwrap();
        let stations = stations::Stations::start(
            pool.clone(),
            "http://127.0.0.1:9".to_owned(),
            std::collections::BTreeMap::new(),
            Some("Hits".to_owned()),
            webhooks,
        )
        .await
        .unwrap();
        assert_eq!(stations.first().info().name, "Hits");
        drop(stations);

        pool.close().await;
        sqlx::query(sqlx::AssertSqlSafe(format!("DROP DATABASE `{name}`")))
            .execute(&admin)
            .await
            .unwrap();
    }

    /// Daypart separation takes relaxation steps 3 and 4: the picks logged
    /// before it, and their plays, move from step 3 on two places.
    #[tokio::test]
    async fn logged_relaxation_steps_make_room_for_daypart_separation() {
        const DAYPARTS: i64 = 20261128000000;
        let Ok(admin_url) = std::env::var("HERON_TEST_DATABASE_URL") else {
            return;
        };
        let admin_url = admin_url.trim_end_matches('/').to_owned();
        let name = format!("heron_dayparts_{}", std::process::id());
        let admin = sqlx::MySqlPool::connect(&admin_url).await.unwrap();
        sqlx::query(sqlx::AssertSqlSafe(format!("CREATE DATABASE `{name}`")))
            .execute(&admin)
            .await
            .unwrap();
        let pool = sqlx::MySqlPool::connect(&format!("{admin_url}/{name}"))
            .await
            .unwrap();
        MIGRATOR.run_to(DAYPARTS - 1, &pool).await.unwrap();
        for step in [0u8, 2, 3, 10] {
            let explanation = format!(r#"{{"step": {step}, "step_description": "logged"}}"#);
            let pick: u64 = sqlx::query(
                "INSERT INTO rotation_picks (station_id, planned_at, step, explanation)
                 VALUES (1, NOW(6), ?, ?)",
            )
            .bind(step)
            .bind(&explanation)
            .execute(&pool)
            .await
            .unwrap()
            .last_insert_id();
            let relaxation = (step > 0).then(|| {
                format!(r#"{{"pick_id": {pick}, "step": {step}, "description": "logged"}}"#)
            });
            sqlx::query(
                "INSERT INTO play_history (station_id, title, started_at, deck, source, relaxation_applied)
                 VALUES (1, 'Song', NOW(6), 'a', 'rotation', ?)",
            )
            .bind(relaxation)
            .execute(&pool)
            .await
            .unwrap();
        }
        MIGRATOR.run(&pool).await.unwrap();
        let picks: Vec<(u8, i64)> = sqlx::query_as(
            "SELECT step, CAST(JSON_VALUE(explanation, '$.step') AS SIGNED)
             FROM rotation_picks ORDER BY id",
        )
        .fetch_all(&pool)
        .await
        .unwrap();
        assert_eq!(picks, [(0, 0), (2, 2), (5, 5), (12, 12)]);
        let plays: Vec<Option<i64>> = sqlx::query_scalar(
            "SELECT CAST(JSON_VALUE(relaxation_applied, '$.step') AS SIGNED)
             FROM play_history ORDER BY id",
        )
        .fetch_all(&pool)
        .await
        .unwrap();
        assert_eq!(plays, [None, Some(2), Some(5), Some(12)]);

        pool.close().await;
        sqlx::query(sqlx::AssertSqlSafe(format!("DROP DATABASE `{name}`")))
            .execute(&admin)
            .await
            .unwrap();
    }

    /// A station's daypart separation goes onto its Song categories without
    /// a value of their own, the highest for a category of several
    /// stations, then leaves the station's settings.
    #[tokio::test]
    async fn the_station_daypart_separation_moves_to_its_song_categories() {
        const PER_CATEGORY: i64 = 20261130000000;
        let Ok(admin_url) = std::env::var("HERON_TEST_DATABASE_URL") else {
            return;
        };
        let admin_url = admin_url.trim_end_matches('/').to_owned();
        let name = format!("heron_dayparts_category_{}", std::process::id());
        let admin = sqlx::MySqlPool::connect(&admin_url).await.unwrap();
        sqlx::query(sqlx::AssertSqlSafe(format!("CREATE DATABASE `{name}`")))
            .execute(&admin)
            .await
            .unwrap();
        let pool = sqlx::MySqlPool::connect(&format!("{admin_url}/{name}"))
            .await
            .unwrap();
        MIGRATOR.run_to(PER_CATEGORY - 1, &pool).await.unwrap();
        sqlx::raw_sql(
            r#"INSERT INTO stations (id, name, code, enabled, position)
                 VALUES (2, 'Two', 'two', TRUE, 1), (3, 'Three', 'three', TRUE, 2);
             INSERT INTO station_settings (station_id, name, value) VALUES
                 (1, 'rotation', '{"separation": {"artist_min": 45, "dayparts": 2}, "daypart_count": 4}'),
                 (2, 'rotation', '{"separation": {"dayparts": 5}, "daypart_count": 6}'),
                 (3, 'rotation', '{"separation": {"track_min": 60}}');
             INSERT INTO categories (id, name, type_id, separation) VALUES
                 (1, 'Hits', 1, NULL),
                 (2, 'Shared', 1, '{"track_min": 90}'),
                 (3, 'Own', 1, '{"dayparts": 0}'),
                 (4, 'Jingles', 2, NULL),
                 (5, 'Untyped', NULL, NULL),
                 (6, 'Third', 1, NULL);
             INSERT INTO category_stations (category_id, station_id) VALUES
                 (1, 1), (2, 1), (2, 2), (3, 1), (4, 1), (5, 1), (6, 3);"#,
        )
        .execute(&pool)
        .await
        .unwrap();
        MIGRATOR.run(&pool).await.unwrap();
        let categories: Vec<(u64, Option<String>)> =
            sqlx::query_as("SELECT id, CAST(separation AS CHAR) FROM categories ORDER BY id")
                .fetch_all(&pool)
                .await
                .unwrap();
        let parsed: Vec<(u64, Option<serde_json::Value>)> = categories
            .into_iter()
            .map(|(id, json)| (id, json.map(|json| serde_json::from_str(&json).unwrap())))
            .collect();
        assert_eq!(
            parsed,
            [
                (1, Some(serde_json::json!({"dayparts": 2}))),
                (2, Some(serde_json::json!({"track_min": 90, "dayparts": 5}))),
                (3, Some(serde_json::json!({"dayparts": 0}))),
                (4, None),
                (5, None),
                (6, None),
            ]
        );
        let settings: Vec<String> = sqlx::query_scalar(
            "SELECT CAST(value AS CHAR) FROM station_settings WHERE name = 'rotation' ORDER BY station_id",
        )
        .fetch_all(&pool)
        .await
        .unwrap();
        let settings: Vec<heron_rotation::RotationSettings> = settings
            .iter()
            .map(|json| serde_json::from_str(json).unwrap())
            .collect();
        assert_eq!(settings[0].separation.artist_min, 45);
        assert_eq!(settings[1].daypart_count, 6);
        assert_eq!(settings[2].separation.track_min, 60);

        pool.close().await;
        sqlx::query(sqlx::AssertSqlSafe(format!("DROP DATABASE `{name}`")))
            .execute(&admin)
            .await
            .unwrap();
    }
    /// Outputs created the old way, each with its server's settings, are
    /// grouped into stream servers; the details they send most become the
    /// station's, the others each output's overrides; the engine gets the
    /// same settings as before.
    #[tokio::test]
    async fn outputs_are_grouped_into_stream_servers() {
        const SERVERS: i64 = 20270301000000;
        let Ok(admin_url) = std::env::var("HERON_TEST_DATABASE_URL") else {
            return;
        };
        let admin_url = admin_url.trim_end_matches('/').to_owned();
        let name = format!("heron_stream_servers_{}", std::process::id());
        let admin = sqlx::MySqlPool::connect(&admin_url).await.unwrap();
        sqlx::query(sqlx::AssertSqlSafe(format!("CREATE DATABASE `{name}`")))
            .execute(&admin)
            .await
            .unwrap();
        let pool = sqlx::MySqlPool::connect(&format!("{admin_url}/{name}"))
            .await
            .unwrap();
        MIGRATOR.run_to(SERVERS - 1, &pool).await.unwrap();
        sqlx::raw_sql(
            r#"INSERT INTO stations (id, name, code, enabled, position)
                 VALUES (2, 'Two', 'two', TRUE, 1);
             INSERT INTO outputs (id, station_id, name, kind, encoder_profile_id, config, statistics, enabled)
             SELECT 1, 1, 'MP3', 'icecast', MIN(id),
                    '{"host": "icecast", "mount": "/mp3", "password": "hackme", "name": "Station", "genre": "Pop"}',
                    '{"admin_password": "adm1n"}', TRUE FROM encoder_profiles
             UNION ALL SELECT 2, 1, 'AAC', 'icecast', MIN(id),
                    '{"host": "icecast", "port": 8000, "username": "source", "mount": "/aac", "password": "hackme",
                      "name": "Station HD", "genre": "Pop", "public": false, "public_url": "https://stream.example.org"}',
                    '{"admin_username": "admin", "admin_password": "adm1n"}', TRUE FROM encoder_profiles
             UNION ALL SELECT 3, 1, 'Backup', 'icecast', MIN(id),
                    '{"host": "icecast", "mount": "/backup", "password": "other", "name": "Station", "public": true}',
                    NULL, FALSE FROM encoder_profiles
             UNION ALL SELECT 4, 2, 'Two', 'icecast', MIN(id),
                    '{"host": "icecast", "mount": "/two", "password": "hackme", "name": ""}',
                    NULL, TRUE FROM encoder_profiles
             UNION ALL SELECT 5, 2, 'HLS', 'hls', MIN(id), '{"directory": "/hls"}', NULL, TRUE
                    FROM encoder_profiles;
             INSERT INTO listener_samples (output_id, sampled_at, listeners, sessions)
                 VALUES (1, '2026-10-20 10:00:00', 3, TRUE);
             INSERT INTO listener_sessions (output_id, listener_key, user_agent, client_id, day,
                                            started_at, last_seen_at)
                 VALUES (1, REPEAT('k', 32), 'VLC', 1, '2026-10-20', NOW(), NOW());"#,
        )
        .execute(&pool)
        .await
        .unwrap();
        // What the engine had.
        let mut connection = pool.acquire().await.unwrap();
        let before: Vec<heron_core::OutputConfig> = sqlx::query_as::<_, (u64, String)>(
            "SELECT id, CAST(config AS CHAR) FROM outputs ORDER BY id",
        )
        .fetch_all(&mut *connection)
        .await
        .unwrap()
        .into_iter()
        .map(|(id, config)| heron_core::OutputConfig {
            id,
            name: String::new(),
            kind: heron_core::OutputKind::Icecast,
            encoder_profile_id: 0,
            extra_encoder_profile_ids: Vec::new(),
            config: serde_json::from_str(&config).unwrap(),
            metadata_enabled: true,
            enabled: true,
        })
        .collect();
        drop(connection);
        MIGRATOR.run(&pool).await.unwrap();

        type ServerRow = (
            u64,
            u64,
            String,
            String,
            u16,
            Option<String>,
            Option<String>,
            Option<String>,
            Option<String>,
        );
        let servers: Vec<ServerRow> = sqlx::query_as(
            "SELECT id, station_id, name, host, port, source_username, source_password,
                    admin_password, public_url
             FROM stream_servers ORDER BY id",
        )
        .fetch_all(&pool)
        .await
        .unwrap();
        let names: Vec<(u64, &str, Option<&str>, Option<&str>)> = servers
            .iter()
            .map(|s| (s.1, s.2.as_str(), s.6.as_deref(), s.7.as_deref()))
            .collect();
        assert_eq!(
            names,
            [
                (1, "icecast:8000", Some("hackme"), Some("adm1n")),
                (1, "icecast:8000 (2)", Some("other"), None),
                (2, "icecast:8000", Some("hackme"), None),
            ]
        );
        // The first output's public address.
        assert_eq!(servers[0].8, None);
        assert_eq!(servers[0].5.as_deref(), Some("source"));

        type OutputRow = (u64, Option<u64>, String, Option<String>, Option<String>);
        let outputs: Vec<OutputRow> = sqlx::query_as(
            "SELECT id, server_id, CAST(config AS CHAR), CAST(details AS CHAR),
                        CAST(statistics AS CHAR)
                 FROM outputs ORDER BY id",
        )
        .fetch_all(&pool)
        .await
        .unwrap();
        let json = |text: &Option<String>| {
            text.as_deref()
                .map(|text| serde_json::from_str::<serde_json::Value>(text).unwrap())
        };
        let shown: Vec<_> = outputs
            .iter()
            .map(|o| {
                (
                    o.0,
                    o.1,
                    serde_json::from_str::<serde_json::Value>(&o.2).unwrap(),
                    json(&o.3),
                    o.4.clone(),
                )
            })
            .collect();
        use serde_json::json as j;
        assert_eq!(
            shown,
            [
                (1, Some(servers[0].0), j!({"mount": "/mp3"}), None, None),
                (
                    2,
                    Some(servers[0].0),
                    j!({"mount": "/aac"}),
                    Some(j!({"name": "Station HD"})),
                    None
                ),
                (
                    3,
                    Some(servers[1].0),
                    j!({"mount": "/backup"}),
                    Some(j!({"genre": "", "public": true})),
                    None
                ),
                (4, Some(servers[2].0), j!({"mount": "/two"}), None, None),
                (5, None, j!({"directory": "/hls"}), None, None),
            ]
        );
        let details: Vec<(u64, String)> = sqlx::query_as(
            "SELECT station_id, CAST(value AS CHAR) FROM station_settings
             WHERE name = 'stream_details' ORDER BY station_id",
        )
        .fetch_all(&pool)
        .await
        .unwrap();
        let details: Vec<(u64, crate::servers::StreamDetails)> = details
            .iter()
            .map(|(station, value)| (*station, serde_json::from_str(value).unwrap()))
            .collect();
        assert_eq!(details[0].1.name.as_deref(), Some("Station"));
        assert_eq!(details[0].1.genre.as_deref(), Some("Pop"));
        assert!(!details[0].1.public);
        assert_eq!(details[1].1, crate::servers::StreamDetails::default());

        // The samples and sessions so far were read from the output's server.
        let read: (u64, u64) = sqlx::query_as(
            "SELECT (SELECT server_id FROM listener_samples), (SELECT server_id FROM listener_sessions)",
        )
        .fetch_one(&pool)
        .await
        .unwrap();
        assert_eq!(read, (servers[0].0, servers[0].0));

        // Nothing changes on air: the same settings for each output.
        let mut connection = pool.acquire().await.unwrap();
        let after = outputs::load_config(&mut connection, None).await.unwrap();
        drop(connection);
        let mut kept = after.clone();
        let engine = heron_core::OutputsConfig {
            encoder_profiles: Vec::new(),
            outputs: before
                .into_iter()
                .zip(&after.outputs)
                .map(|(mut old, new)| {
                    old.name.clone_from(&new.name);
                    old.kind = new.kind;
                    old.encoder_profile_id = new.encoder_profile_id;
                    old.metadata_enabled = new.metadata_enabled;
                    old.enabled = new.enabled;
                    old
                })
                .collect(),
        };
        outputs::keep_engine_shape(&mut kept, &engine);
        assert_eq!(kept.outputs, engine.outputs);
        // Run again (as a restore does): nothing changes.
        sqlx::raw_sql(outputs::GROUP_INTO_SERVERS)
            .execute(&pool)
            .await
            .unwrap();
        let count: i64 = sqlx::query_scalar("SELECT COUNT(*) FROM stream_servers")
            .fetch_one(&pool)
            .await
            .unwrap();
        assert_eq!(count, 3);

        pool.close().await;
        sqlx::query(sqlx::AssertSqlSafe(format!("DROP DATABASE `{name}`")))
            .execute(&admin)
            .await
            .unwrap();
    }

    /// The single Top 30 becomes the first top of each station that set it
    /// up, with its settings in the new shape and its history.
    #[tokio::test]
    async fn the_top30_becomes_the_first_top_with_its_history() {
        const TOPS: i64 = 20271109000000;
        let Ok(admin_url) = std::env::var("HERON_TEST_DATABASE_URL") else {
            return;
        };
        let admin_url = admin_url.trim_end_matches('/').to_owned();
        let name = format!("heron_tops_{}", std::process::id());
        let admin = sqlx::MySqlPool::connect(&admin_url).await.unwrap();
        sqlx::query(sqlx::AssertSqlSafe(format!("CREATE DATABASE `{name}`")))
            .execute(&admin)
            .await
            .unwrap();
        let pool = sqlx::MySqlPool::connect(&format!("{admin_url}/{name}"))
            .await
            .unwrap();
        MIGRATOR.run_to(TOPS - 1, &pool).await.unwrap();
        sqlx::raw_sql(
            r##"INSERT INTO stations (id, name, code, enabled, position)
                 VALUES (2, 'Two', 'two', TRUE, 1), (3, 'Three', 'three', TRUE, 2);
             INSERT INTO categories (id, name, type_id) VALUES (7, 'Hits', 1), (8, 'Jingles', 2);
             INSERT INTO tracks (id, path, title, artist) VALUES (1, 'a.mp3', 'One', 'A'), (2, 'b.mp3', 'Two', 'B');
             INSERT INTO station_settings (station_id, name, value) VALUES
                 (1, 'top30', '{"close_day": 7, "close_hour": 24, "min_votes": 4, "size": 12,
                                "category_ids": [7], "jingle_category_id": 8}'),
                 (1, 'show_top30', '{"enabled": false, "hours": [{"days": [7], "start_hour": 18, "end_hour": 20}],
                                     "website": {"title": "Le Top", "color": "#123456"},
                                     "notifications": {"webhook_ids": [], "lead_minutes": 30}}'),
                 (2, 'show_top30', '{"hours": [{"days": [1, 2, 3, 4, 5, 6, 7], "start_hour": 9, "end_hour": 10}]}');
             INSERT INTO top30_charts (station_id, week, from_at, closes_at, frozen_at, votes, new_release_track_id)
                 VALUES (1, '2026-11-02', '2026-11-01 23:00:00', '2026-11-08 23:00:00', '2026-11-08 23:00:00', 20, 2);
             INSERT INTO top30_entries (station_id, week, `rank`, track_id, artist, title, likes, dislikes,
                                        plays, movement, previous_rank, weeks)
                 VALUES (1, '2026-11-02', 1, 1, 'A', 'One', 9, 1, 3, 'up', 2, 4);
             INSERT INTO top30_removals (station_id, week, track_id, removed_at)
                 VALUES (1, '2026-11-02', 2, '2026-11-07 10:00:00'), (1, '2026-11-09', 2, '2026-11-10 10:00:00');
             INSERT INTO top30_shows (station_id, opens_at, closes_at, week, programme, next_item, built_at)
                 VALUES (1, '2026-11-08 23:00:00', '2026-11-09 01:00:00', '2026-11-02', '{"items": [], "left_out": []}', 0, NOW(6));"##,
        )
        .execute(&pool)
        .await
        .unwrap();
        MIGRATOR.run(&pool).await.unwrap();
        let tops: Vec<(u64, u64, String)> = sqlx::query_as(
            "SELECT id, station_id, CAST(settings AS CHAR) FROM tops ORDER BY station_id",
        )
        .fetch_all(&pool)
        .await
        .unwrap();
        // Station 3 never set it up.
        assert_eq!(
            tops.iter().map(|top| top.1).collect::<Vec<_>>(),
            [1, 2],
            "{tops:?}"
        );
        let mut first: tops::TopSettings = serde_json::from_str(&tops[0].2).unwrap();
        assert_eq!(first.check(), Ok(()));
        // Read in the form of the days chosen one by one.
        first.slot.as_mut().map(tops::TopSlot::normalize);
        assert_eq!(first.name, "Top 30");
        assert!(!first.enabled);
        assert_eq!(first.size, 20, "12 rounded up to a size offered");
        assert_eq!(first.period, tops::TopPeriod::Week);
        // Sunday 24:00: reset on Monday at 00:00.
        assert_eq!(
            (first.reset_weekday, first.reset_time.as_str()),
            (1, "00:00")
        );
        assert_eq!((first.plays_percent, first.min_votes), (0, 4));
        assert_eq!(first.category_ids, [7]);
        assert_eq!(first.jingle_category_id, Some(8));
        assert_eq!(first.new_release_category_id, None);
        assert_eq!(
            first.slot,
            Some(tops::TopSlot {
                every: tops::SlotEvery::Week,
                weekdays: vec![7],
                weekday: None,
                nth: None,
                start: "18:00".to_owned(),
                end: "20:00".to_owned(),
            })
        );
        assert_eq!(first.website.title, "Le Top");
        assert_eq!(first.notifications.lead_minutes, 30);
        let mut second: tops::TopSettings = serde_json::from_str(&tops[1].2).unwrap();
        assert_eq!(second.check(), Ok(()));
        assert_eq!(
            second.slot.as_ref().map(|slot| slot.every),
            Some(tops::SlotEvery::Day)
        );
        second.slot.as_mut().map(tops::TopSlot::normalize);
        assert_eq!(
            second
                .slot
                .as_ref()
                .map(|slot| (slot.every, slot.weekdays.clone())),
            Some((tops::SlotEvery::Week, (1..=7).collect()))
        );
        assert_eq!(
            (second.reset_weekday, second.reset_time.as_str()),
            (7, "17:00")
        );
        // The history, named by the day each week closed.
        let id = tops[0].0;
        let charts: Vec<(String, u64, Option<u64>)> = sqlx::query_as(
            "SELECT CAST(chart_key AS CHAR), votes, new_release_track_id FROM top_charts WHERE top_id = ?",
        )
        .bind(id)
        .fetch_all(&pool)
        .await
        .unwrap();
        assert_eq!(charts, [("2026-11-09".to_owned(), 20, Some(2))]);
        let entries: Vec<(String, u64, f64, u64)> = sqlx::query_as(
            "SELECT CAST(movement AS CHAR), CAST(charts AS UNSIGNED), score, plays FROM top_entries WHERE top_id = ?",
        )
        .bind(id)
        .fetch_all(&pool)
        .await
        .unwrap();
        assert_eq!(entries, [("up".to_owned(), 4, 0.9, 3)]);
        let removals: Vec<String> = sqlx::query_scalar(
            "SELECT CAST(chart_key AS CHAR) FROM top_removals WHERE top_id = ? ORDER BY chart_key",
        )
        .bind(id)
        .fetch_all(&pool)
        .await
        .unwrap();
        assert_eq!(removals, ["2026-11-09", "2026-11-16"]);
        let shows: Vec<(u64, Option<String>)> = sqlx::query_as(
            "SELECT station_id, CAST(chart_key AS CHAR) FROM top_shows WHERE top_id = ?",
        )
        .bind(id)
        .fetch_all(&pool)
        .await
        .unwrap();
        assert_eq!(shows, [(1, Some("2026-11-09".to_owned()))]);
        let old: i64 = sqlx::query_scalar(
            "SELECT COUNT(*) FROM station_settings WHERE name IN ('top30', 'show_top30')",
        )
        .fetch_one(&pool)
        .await
        .unwrap();
        assert_eq!(old, 0);

        pool.close().await;
        sqlx::query(sqlx::AssertSqlSafe(format!("DROP DATABASE `{name}`")))
            .execute(&admin)
            .await
            .unwrap();
    }
}
