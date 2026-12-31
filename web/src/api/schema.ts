// SPDX-License-Identifier: AGPL-3.0-or-later
//
// Generated from openapi.json by `npm run generate-api`. Do not edit.

export interface paths {
    "/api/v1/about": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The build, and for admins the machine, the dependencies and the
         *     configuration.
         */
        get: operations["about"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/about/stopped": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Takes the workers that have stopped reporting off the list: the
         *     containers of earlier runs, each with its own instance name. One that
         *     runs again reports again and comes back. Admins.
         */
        delete: operations["clear_stopped"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/agc-presets": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Every AGC preset, by name. */
        get: operations["list_agc_presets"];
        put?: never;
        /** Saves a chain's blocks as a new preset. Operators and admins. */
        post: operations["create_agc_preset"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/agc-presets/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Renames a preset or saves new blocks in it. The chains it was loaded
         *     into keep their settings. Operators and admins.
         */
        put: operations["update_agc_preset"];
        post?: never;
        /**
         * Deletes a preset. The chains it was loaded into keep their settings.
         *     Operators and admins.
         */
        delete: operations["delete_agc_preset"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/artist-names/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Moves a name to another artist (or to a new one): the tracks tagged
         *     with it follow. Operators and admins.
         */
        put: operations["move_name"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/artist-suggestions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Links waiting for review. */
        get: operations["list_suggestions"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/artist-suggestions/musicbrainz": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Asks heron-librarian to look up the MusicBrainz relationships ("member
         *     of", "is person", …) between the artists that have a MusicBrainz ID;
         *     they become suggestions. Operators and admins.
         */
        post: operations["look_up_relations"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/artist-suggestions/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Accepts or dismisses a suggestion. Operators and admins. */
        post: operations["review_suggestion"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/artists": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Artists, by name. */
        get: operations["list_artists"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/artists/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["get_artist"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Renames an artist, or sets its MusicBrainz ID. Operators and admins. */
        patch: operations["patch_artist"];
        trace?: never;
    };
    "/api/v1/artists/{id}/merge": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Merges another artist into this one: its names, tracks, similar
         *     artists and restrictions. Operators and admins.
         */
        post: operations["merge_artist"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/artists/{id}/similar/{other}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Marks two artists similar: separation treats them as the same artist.
         *     Operators and admins.
         */
        put: operations["add_similar"];
        post?: never;
        /** Operators and admins. */
        delete: operations["remove_similar"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/login": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Signs in: answers with the user and sets the `heron_session` cookie.
         *     When the user has a second factor, answers 202 with the factors they can
         *     use and a `heron_pending` cookie instead (5 minutes): finish with
         *     `/auth/login/totp`, `/auth/login/recovery` or `/auth/login/webauthn/…`.
         */
        post: operations["login"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/login/recovery": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Finishes signing in with a recovery code, which then stops working. */
        post: operations["login_recovery"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/login/totp": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Finishes signing in with a code of the authenticator app. Each code is
         *     accepted once.
         */
        post: operations["login_totp"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/login/webauthn/finish": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Finishes signing in with what the browser's passkey answered. */
        post: operations["login_webauthn_finish"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/login/webauthn/start": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Starts signing in with a passkey: the options for
         *     `navigator.credentials.get()`.
         */
        post: operations["login_webauthn_start"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/logout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Signs out: ends the session and clears the cookie. */
        post: operations["logout"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/me": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The signed-in user. */
        get: operations["me"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/password": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Changes your password. Your other sessions are signed out. */
        put: operations["change_password"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/preferences": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Saves your preferences: the web UI's theme, language, width, whether the
         *     On air page shows the whole queue, and the status bar's settings.
         */
        put: operations["set_preferences"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/two-factor": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Your authenticator app, passkeys and recovery codes. */
        get: operations["get_two_factor"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/two-factor/passkeys": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Starts adding a passkey: the options for `navigator.credentials.create()`. */
        post: operations["start_passkey"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/two-factor/passkeys/finish": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Adds the passkey the browser created. Your other sessions are signed out. */
        post: operations["finish_passkey"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/two-factor/passkeys/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Removes one of your passkeys. Refused when it is your last factor and
         *     your role requires one.
         */
        delete: operations["remove_passkey"];
        options?: never;
        head?: never;
        /** Renames one of your passkeys. */
        patch: operations["rename_passkey"];
        trace?: never;
    };
    "/api/v1/auth/two-factor/recovery-codes": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** 10 new recovery codes; the old ones stop working. */
        post: operations["regenerate_codes"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/two-factor/totp": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Starts setting up an authenticator app: a new secret, which
         *     `POST /auth/two-factor/totp/confirm` turns on within 10 minutes. It
         *     replaces your app once confirmed.
         */
        post: operations["start_totp"];
        /**
         * Removes your authenticator app. Refused when it is your last factor
         *     and your role requires one.
         */
        delete: operations["remove_totp"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/auth/two-factor/totp/confirm": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Turns the app being set up on, with a code it shows. Your other
         *     sessions are signed out.
         */
        post: operations["confirm_totp"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/backups": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The backups, newest first. Admins only. */
        get: operations["list_backups"];
        put?: never;
        /** Backs up now: the configuration file and the database dump. Admins only. */
        post: operations["create_backup"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/backups/key": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The backup key: its public key, when and by whom it was set, the
         *     earlier ones. Never the secret key. Admins only.
         */
        get: operations["get_key"];
        put?: never;
        /**
         * A new key, waiting to be typed back (`/backups/key/confirm`): generated
         *     and returned this once, or the admin's own public key. Admins only.
         */
        post: operations["new_key"];
        /**
         * Drops the key waiting to be typed back; with none, turns encryption
         *     off: new backups are written in clear. Admins only.
         */
        delete: operations["drop_key"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/backups/key/check": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Checks the key an admin types back: their next check further away, and
         *     the newest backup encrypted with it tested in the background. A wrong
         *     key changes nothing. Admins only.
         */
        post: operations["check_key"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/backups/key/confirm": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Turns encryption on with the key waiting, once typed back: the backups
         *     in clear are encrypted, a backup is taken and tested. Admins only.
         */
        post: operations["confirm_key"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/backups/key/later": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Asks this admin for the key again the next day. Admins only. */
        post: operations["later"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/backups/restore": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Restores an uploaded configuration file (the request's body), kept as an
         *     `uploaded` backup. An encrypted one needs its key, in the
         *     `X-Heron-Backup-Key` header. Admins only.
         */
        post: operations["upload_and_restore"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/backups/state": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * What the banners and the key check need, for the admin asking. Admins
         *     only.
         */
        get: operations["get_state"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/backups/tests": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The last backup test, the last one that passed, and the one under way.
         *     Admins only.
         */
        get: operations["get_tests"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/backups/{name}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Deletes a backup's files. Admins only. */
        delete: operations["delete_backup"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/backups/{name}/config": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Downloads a backup's configuration file, encrypted when it is. Admins
         *     only: it holds secrets.
         */
        get: operations["download_config"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/backups/{name}/database": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Downloads a backup's database dump, encrypted when it is. Admins only:
         *     it holds secrets.
         */
        get: operations["download_database"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/backups/{name}/restore": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Restores a backup's configuration file, after backing up the current
         *     configuration. Everyone signs in again. Admins only.
         */
        post: operations["restore_backup"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/backups/{name}/test": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Tests a backup in the background: read back to its end with its key
         *     when it is encrypted, nothing restored. Its result is in
         *     `/backups/tests`. Admins only.
         */
        post: operations["test_backup"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/categories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list_categories"];
        put?: never;
        /** Operators and admins. */
        post: operations["create_category"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/categories/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["get_category"];
        /**
         * Renames, recolors a category, changes its type, its separation, its
         *     stations or whether the FX player offers it. Untagging a station that
         *     uses it is refused, listing what uses it. Operators and admins.
         */
        put: operations["update_category"];
        post?: never;
        /**
         * Deletes a category and its restrictions; its tracks stay in the
         *     library. Refused while a clock uses it. Operators and admins.
         */
        delete: operations["delete_category"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/category-types": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Every category type, in the order they were created. */
        get: operations["list_types"];
        put?: never;
        /** Operators and admins. */
        post: operations["create_type"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/category-types/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Renames a type, or changes its rules. Operators and admins. */
        put: operations["update_type"];
        post?: never;
        /** Deletes a type no category uses. Operators and admins. */
        delete: operations["delete_type"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/certification/days": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Per day and server: the lines kept, the sessions among them, and the
         *     gaps. Admins only.
         */
        get: operations["certification_days"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/certification/days/{day}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Deletes a server's day: its lines, and the gaps that lie within it. The
         *     log is not read again (its position is kept), so the day is gone for
         *     good, from the exports and the deliveries too. Admins only.
         */
        delete: operations["delete_day"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/certification/deliveries": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The station's deliveries, each with its last day sent. Admins only. */
        get: operations["list_certification_deliveries"];
        put?: never;
        /** Adds a delivery. Admins only. */
        post: operations["create_certification_delivery"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/certification/deliveries/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** A delivery. Admins only. */
        get: operations["get_certification_delivery"];
        /** Replaces a delivery; the secrets left out are kept. Admins only. */
        put: operations["update_certification_delivery"];
        post?: never;
        /** Deletes a delivery and its log. Admins only. */
        delete: operations["delete_certification_delivery"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/certification/deliveries/{id}/runs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * A delivery's last 30 days sent, newest first, with their attempts.
         *     Admins only.
         */
        get: operations["list_certification_runs"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/certification/deliveries/{id}/send": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Sends a day now, with the same retries, even when the delivery is off.
         *     Admins only.
         */
        post: operations["send_certification_day"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/certification/deliveries/{id}/test": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Connects, logs in and opens the folder, writing nothing. Admins only. */
        post: operations["test_certification_delivery"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/certification/export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * A day of a server's log, as a file. Admins only; each download is
         *     logged. `X-Heron-Gaps` lists the gaps of the day (ISO 8601 intervals,
         *     UTC).
         */
        get: operations["export_day"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/certification/sources": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The station's servers with an access log, and how their reading goes. */
        get: operations["list_certification_sources"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/clocks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list_clocks"];
        put?: never;
        /** Operators and admins. */
        post: operations["create_clock"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/clocks/preview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * A clock as it will sound, from its slots (saved or not): expected
         *     starts and lengths, and the categories running short.
         */
        post: operations["preview_clock"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/clocks/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["get_clock"];
        /** Renames a clock and replaces its slots. Operators and admins. */
        put: operations["update_clock"];
        post?: never;
        /**
         * Deletes a clock; the hours it was scheduled at rotate the station's library
         *     until another clock is scheduled. Operators and admins.
         */
        delete: operations["delete_clock"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/covers/candidates": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The albums whose Cover Art Archive search was unsure and that have no
         *     cover, with their candidates.
         */
        get: operations["list_cover_candidates"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/covers/candidates/refuse": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Refuses every candidate of an album: it keeps no cover. Operators and
         *     admins.
         */
        post: operations["refuse_cover_candidates"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/covers/candidates/{id}/accept": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Picks a candidate: a library task fetches it, for its album or for one
         *     track, and refuses the album's other candidates. Operators and admins.
         */
        post: operations["accept_cover_candidate"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/covers/fetch": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Looks the albums of a selection up on the Cover Art Archive (every
         *     album without a cover when there is none), as a library task.
         *     Operators and admins.
         */
        post: operations["fetch_covers"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/dedications": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The requests of the opening range on now, else of the last one, the
         *     latest first; the waiting ones with what the rules say about them.
         */
        get: operations["list_dedications"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/dedications/settings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The station's dedication settings. */
        get: operations["get_dedication_settings"];
        /**
         * Replaces the station's dedication settings. The categories must be the
         *     station's (`422`). Operators.
         */
        put: operations["put_dedication_settings"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/dedications/{id}/accept": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Queues the request's track (source `request`) at the place asked and
         *     answers the request. `409` for a request not waiting, or a track that
         *     a restriction forbids then or that cannot play. Operators.
         */
        post: operations["accept_dedication"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/dedications/{id}/refuse": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Refuses a waiting request, with a reason or none. `409` for a request
         *     not waiting. Operators.
         */
        post: operations["refuse_dedication"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/encoder-profiles": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list_profiles"];
        put?: never;
        /** Adds an encoder profile. Admins only. */
        post: operations["create_profile"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/encoder-profiles/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["get_profile"];
        /**
         * Replaces an encoder profile. Outputs using it restart with the new
         *     encoding. Admins only.
         */
        put: operations["update_profile"];
        post?: never;
        /** Deletes an encoder profile no output uses. Admins only. */
        delete: operations["delete_profile"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/engine": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["engine_status"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/eq-presets": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Every EQ preset, by name. */
        get: operations["list_presets"];
        put?: never;
        /** Saves gains as a new preset. Operators and admins. */
        post: operations["create_preset"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/eq-presets/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Renames a preset or saves new gains in it. The EQs it was loaded into
         *     keep their gains. Operators and admins.
         */
        put: operations["update_preset"];
        post?: never;
        /**
         * Deletes a preset. The EQs it was loaded into keep their gains.
         *     Operators and admins.
         */
        delete: operations["delete_preset"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/exact-times": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The station's exact times of a day, each with how it was met and its
         *     calculations. Every role.
         */
        get: operations["list_exact_times"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/exact-times/calculations/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * A calculation's attempts, best first, with their tracks and endings.
         *     Every role.
         */
        get: operations["get_exact_calculation"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/exact-times/calculations/{id}/attempts/{n}/use": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Uses an attempt instead of the fill kept: the tracks rotation queued
         *     from the calculation that are not in it are taken out, and the next
         *     picks follow it while it lands. Operators and admins; `409` unless the
         *     calculation is the latest of the upcoming exact time, the queue still
         *     follows it, and the attempt lands in its window, fading nothing out.
         */
        post: operations["use_exact_attempt"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/exact-times/choice": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Back to automatic: the attempt chosen by hand is dropped, and the next
         *     pick builds new fills. Operators and admins.
         */
        delete: operations["drop_exact_choice"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/exact-times/recalculate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * *Recalculate now*: new fills for the next exact time at once, the picks
         *     queued from the fill kept replaced as when the queue changes. Operators
         *     and admins; `409` when the queue follows no calculation for it, or
         *     nothing can be replaced.
         */
        post: operations["recalculate_exact_time"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/featured-artist/day": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The day's times, each with its jingle and track (planned, queued or
         *     played), or why nothing played.
         */
        get: operations["get_featured_day"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/featured-artist/planning": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The planning: each week (or day) from `from` to `to`, with its artist
         *     or none.
         */
        get: operations["get_featured_planning"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/featured-artist/planning/{date}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Plans the artist of the week of that Monday, or of that day. Operators. */
        put: operations["put_featured_entry"];
        post?: never;
        /** Takes the artist out of the week or the day. Operators. */
        delete: operations["delete_featured_entry"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/featured-artist/settings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The station's Featured artist settings. */
        get: operations["get_featured_settings"];
        /**
         * Replaces them. The jingle category must be the station's (`422`).
         *     Operators.
         */
        put: operations["put_featured_settings"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/gateway/state": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * What the gateway serves listeners: every enabled station, its now
         *     playing and its shows. Read once a second by `heron-public`, with the
         *     gateway token only.
         */
        get: operations["gateway_state"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/gateway/stations/{code}/dedications": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * A listener's request, from the gateway, with the device's hash: one
         *     waiting at a time per device, a few per device and a maximum per
         *     opening range. Answers its follow link.
         */
        post: operations["gateway_submit"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/gateway/stations/{code}/dedications/follow": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** A request, by the key of its follow link. `404` once deleted. */
        get: operations["gateway_follow"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/gateway/stations/{code}/dedications/search": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The requestable tracks whose artist or title has `q`, 8 at most. `409`
         *     while the show is closed.
         */
        get: operations["gateway_search"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/gateway/stations/{code}/likes/vote": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Each device's last like or dislike, from the gateway, every second. A
         *     vote counts while its play is on air and up to 10 seconds after; a
         *     device's vote on a play replaces its earlier one.
         */
        post: operations["gateway_votes"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/gateway/stations/{code}/match/vote": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Each device's last vote, from the gateway, every second. A vote counts
         *     while its match is open; a device's vote replaces its earlier one.
         */
        post: operations["gateway_match_votes"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/history": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Plays, most recent first. */
        get: operations["list_history"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/hls/requests": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * A request `heron-hls` served: a playlist's, which counts its listener, or
         *     its health check. Only with `HERON_HLS_TOKEN`.
         */
        post: operations["report"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/labels": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Every label, with how many tracks have it. */
        get: operations["list_labels"];
        put?: never;
        /** Operators and admins. */
        post: operations["create_label"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/labels/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Renames or recolors a label. Operators and admins. */
        put: operations["update_label"];
        post?: never;
        /** Deletes a label: its tracks lose it. Operators and admins. */
        delete: operations["delete_label"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/labels/{id}/merge": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Merges a label into another: its tracks get the other label, and it is
         *     deleted. Operators and admins.
         */
        post: operations["merge_label"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/library/batches": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The most recent batches of file operations, newest first. */
        get: operations["list_batches"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/library/batches/{id}/undo": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Reverts a batch: files go back to their previous paths and get their
         *     previous tags back. Nothing is overwritten: a file whose previous path
         *     is taken stays where it is (see the task's report). Admins.
         */
        post: operations["undo_batch"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/library/import/apply": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Applies an import: sets each track's values, puts tracks in categories,
         *     labels them, disables them, as one transaction that can be undone.
         *     Admins only.
         */
        post: operations["apply"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/library/import/preview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Matches an export's rows to library tracks and says what an import would
         *     change. Writes nothing. Admins only.
         */
        post: operations["preview"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/library/imports": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The last imports, newest first. Admins only. */
        get: operations["list_imports"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/library/imports/{id}/undo": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Undoes an import: every track gets back what it had before it, as one
         *     transaction. Categories and labels it created stay. Admins only.
         */
        post: operations["undo"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/library/integrity": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * How far the check of the library's files is, and what it found. Files
         *     are checked in the background, and again when they change.
         */
        get: operations["integrity"];
        put?: never;
        /**
         * Checks every file of the library again, from the start. Operators and
         *     admins.
         */
        post: operations["check_files_again"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/library/musicbrainz-details": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Fetches the programming details of identified tracks from MusicBrainz
         *     (album, record label, ISRC, first release year, genres), one release a
         *     second. From then on, new tracks are looked up in the background.
         *     Operators and admins.
         */
        post: operations["fetch_details"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/library/organize": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Asks for a dry run of organizing the library with the layout in the
         *     library settings: the task's `plan` lists every move, nothing changes.
         *     Admins.
         */
        post: operations["plan_organization"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/library/organize/{plan_task_id}/apply": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Carries out the moves of a finished dry run, as one batch that can be
         *     undone. Tracks moved since the dry run are skipped. Admins.
         */
        post: operations["apply_organization"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/library/review": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Tracks whose identification was not confident enough to apply, with the
         *     releases they may be on.
         */
        get: operations["list_review"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/library/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Import and analysis progress. No sign-in needed. */
        get: operations["library_status"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/library/tag-overrides": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * How many tracks have tags kept in Heron's database instead of their
         *     files. Admins.
         */
        get: operations["count_tag_overrides"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/library/tag-overrides/write": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Writes every track's tags kept in Heron's database into its file, as
         *     one `edit` batch that can be undone, whatever the library setting
         *     `write_tags` says: queues a `write_tag_overrides` task. The tags stay
         *     kept in Heron. Admins.
         */
        post: operations["write_tag_overrides"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/library/tag-values": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The values a tag already has in the library, the most used first: what
         *     the tag editors propose while an artist or an album is typed.
         */
        get: operations["tag_values"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/library/tasks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The most recent library tasks, newest first. */
        get: operations["list_tasks"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/library/tasks/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** A library task, with its result once done. */
        get: operations["get_task"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/library/todo": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * How many tracks to identify, and active songs missing an intro, a hook
         *     or a cover: the counts of the *To do* page, whose lists are
         *     `GET /library/review` and `GET /tracks?active_songs=true&filter=…`.
         */
        get: operations["todo_counts"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/library/trash": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Tracks in the trash, most recently deleted first. */
        get: operations["list_trash"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/library/trash/empty": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Purges the whole trash now: the tracks and their files are removed for
         *     good; their plays keep their artist and title. Admins.
         */
        post: operations["empty_trash"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/library/trash/{batch_id}/restore": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Restores the tracks of a deletion (undoes its batch): their files go
         *     back where they were, with their analysis, categories and history. A
         *     path taken since is reported, and that track stays in the trash.
         *     Operators and admins.
         */
        post: operations["restore_batch"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/likes/current": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The votes on the track playing, as they come. */
        get: operations["current"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/likes/tracks/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * A track's likes and dislikes on the station: this week, 30 days and
         *     always, and its latest plays with votes.
         */
        get: operations["track_likes"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/likes/week": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The most liked and least liked tracks of the week so far, from
         *     Monday 00:00 in the station's time zone, among those with at least
         *     `min_votes` votes.
         */
        get: operations["week"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/listeners/audience": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The audience figures of a period (TTSL, ATSL, cume, AQH, peak, session
         *     lengths), and of the period of the same length before it.
         */
        get: operations["audience_route"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/listeners/breakdown": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The shares of the listeners and of the time spent listening by
         *     country, device or player, small groups as *Other*. No address and no
         *     user agent: countries, devices and player families only.
         */
        get: operations["breakdown_route"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/listeners/days": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Totals per hour, day, week or month: distinct listeners, peak, average,
         *     listening hours, sessions. Today's change until midnight.
         */
        get: operations["days"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/listeners/hours-of-day": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Each hour of the day (station time), averaged over the days of the
         *     period.
         */
        get: operations["hours_of_day"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/listeners/now": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Each output's listeners at the last minute, the station's total and record. */
        get: operations["now"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/listeners/samples": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Listeners minute by minute. Minutes no server could be read are
         *     missing.
         */
        get: operations["samples"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/listeners/tracks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Tracks of the period, those listeners left the most first (by
         *     departure rate, or by the change of listeners without sessions).
         */
        get: operations["tracks"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/live": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Opens the live WebSocket. Messages are [`LiveMessage`]s. */
        get: operations["live"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/match/current": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The match waiting for its vote or open, else `null`. */
        get: operations["current_match"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/match/current/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Cancels the match: the first track stays in the queue as an ordinary
         *     track, the second leaves it. Operators.
         */
        post: operations["cancel_match"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/match/current/close": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Closes the vote now and decides with the votes so far. `409` while the
         *     vote is not open. Operators.
         */
        post: operations["close_match"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/match/history": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The matches decided or cancelled, the latest first, and the week's
         *     matches and votes.
         */
        get: operations["match_history"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/match/settings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The station's match settings. */
        get: operations["get_match_settings"];
        /**
         * Replaces the station's match settings. The categories must be the
         *     station's (`422`). Operators.
         */
        put: operations["put_match_settings"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/medleys": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Every medley, by name. */
        get: operations["list_medleys"];
        put?: never;
        /** Operators and admins. */
        post: operations["create_medley"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/medleys/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["get_medley"];
        /**
         * Changes a medley's recipe (applied on its next build). Operators and
         *     admins.
         */
        put: operations["update_medley"];
        post?: never;
        /**
         * Deletes the recipe; the rendered track stays in the library. Operators
         *     and admins.
         */
        delete: operations["delete_medley"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/medleys/{id}/candidates": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Every track that can be a part of `kind`, with the span it would take,
         *     by artist and title: to choose one. Operators and admins.
         */
        get: operations["list_candidates"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/medleys/{id}/duplicate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * A new medley with the same recipe and parts, not rendered (no name
         *     until it is). Operators and admins.
         */
        post: operations["duplicate_medley"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/medleys/{id}/pick": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Another hook or liner, none of `exclude`, to replace one in a plan.
         *     Operators and admins.
         */
        post: operations["pick_part"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/medleys/{id}/plan": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Picks the parts from the recipe, without saving them. Operators and admins. */
        post: operations["plan_medley"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/medleys/{id}/preview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The last preview's audio (WAV), with range requests. */
        get: operations["get_preview"];
        put?: never;
        /**
         * Mixes the parts into the medley's preview, outside the library: nothing
         *     is saved. Operators and admins.
         */
        post: operations["preview_medley"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/medleys/{id}/render": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Saves the parts as the medley's version, names the medley after its
         *     hooks and asks heron-librarian to mix them into its file. Operators and
         *     admins.
         */
        post: operations["render_medley"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/modules": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The installation's modules. */
        get: operations["get_modules"];
        /**
         * Turns modules on or off for the installation (a module left out takes
         *     its default: off for a show). A show turned on while another show has
         *     its hours on a station is refused (`409`). Admins only.
         */
        put: operations["put_modules"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/monitor": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Opens the live monitor: a text [`MonitorMessage`] `ready`, then the sound
         *     as binary messages, one per 20 ms. Operators and admins; at most 8
         *     listeners per station.
         */
        get: operations["monitor"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/outputs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Outputs with their live state. */
        get: operations["list_outputs"];
        put?: never;
        /**
         * Adds an output; the engine starts streaming to it if it is enabled.
         *     Admins only.
         */
        post: operations["create_output"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/outputs/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["get_output"];
        /**
         * Replaces an output. Credentials left out of `config` are kept. Admins
         *     only.
         */
        put: operations["update_output"];
        post?: never;
        /** Deletes an output; the engine stops streaming to it. Admins only. */
        delete: operations["delete_output"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/outputs/{id}/duplicate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Copies an output: the same server, profile and details, its name
         *     followed by `(copy)`, its mount or folder by `-copy`, and disabled, so
         *     that two outputs never send to one mount. Admins only.
         */
        post: operations["duplicate_output"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/player": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Decks, queue and outputs, read from the engine now. */
        get: operations["get_player"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/player/fx": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Plays a library track on the FX player, over the music. Replaces the
         *     FX playing, if any.
         */
        post: operations["play_fx"];
        /** Fades out the FX player. */
        delete: operations["stop_fx"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/player/levels": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Peak and RMS levels (dBFS) of the master bus and each deck. */
        get: operations["get_levels"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/player/pause": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Fades out and holds the decks; the stream goes on with silence. */
        post: operations["pause"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/player/resume": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["resume"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/player/skip": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Fades out the track on air and starts the next one. The vote's track
         *     of a match whose vote is open: the vote closes first, with the votes so
         *     far, and the winner starts.
         */
        post: operations["skip"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/playout/transition": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Plans the transition between two tracks the way the engine would, for
         *     previews. Nothing is played.
         */
        post: operations["preview_transition"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/public/covers/{hash}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * A cover or a station logo, by its hash. No sign-in; any origin. Its
         *     address changes with the image: it is cached for a year.
         */
        get: operations["public_cover"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/public/history": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * What was played, most recent first, the FX player and tracks that send no
         *     metadata (jingles) left out: the station's `public_previous` latest plays,
         *     which `before` does not go past. No sign-in needed; any website may read it.
         */
        get: operations["public_history"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/public/now-playing": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The track on air; while a track that sends no metadata (a jingle) is on
         *     air, the last one that does. No sign-in needed; any website may read it.
         */
        get: operations["now_playing"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/public/queue": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * What comes next, in airing order: the music only (no FX player, no
         *     tracks that send no metadata), at most the station's `public_next`. No
         *     sign-in needed; any website may read it.
         */
        get: operations["public_queue"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/public/stations/{code}/history": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * What was played, most recent first, the FX player and tracks that send no
         *     metadata (jingles) left out: the station's `public_previous` latest plays,
         *     which `before` does not go past. No sign-in needed; any website may read it.
         */
        get: operations["public_history_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/public/stations/{code}/now-playing": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The track on air; while a track that sends no metadata (a jingle) is on
         *     air, the last one that does. No sign-in needed; any website may read it.
         */
        get: operations["now_playing_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/public/stations/{code}/queue": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * What comes next, in airing order: the music only (no FX player, no
         *     tracks that send no metadata), at most the station's `public_next`. No
         *     sign-in needed; any website may read it.
         */
        get: operations["public_queue_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/queue": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The tracks waiting to play, in order: the cued one first. */
        get: operations["get_queue"];
        put?: never;
        /**
         * Queues library tracks. Missing files and tracks with nothing audible are
         *     refused, and so is a position among a match's tracks (`409`).
         */
        post: operations["enqueue"];
        /**
         * Empties the queue, cued track included. The track on air plays on (and
         *     autofill, when on, queues new tracks). The tracks of a match waiting or
         *     open stay, and the match goes on.
         */
        delete: operations["clear_queue"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/queue/{entry_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Takes an entry out of the queue. The track on air cannot be removed: skip
         *     it. A match's track is refused while the match waits or its vote is
         *     open (`409`): cancel the match first.
         */
        delete: operations["remove_entry"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/queue/{entry_id}/position": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Moves a waiting entry. A match's track, or a place among them, is
         *     refused while the match waits or its vote is open (`409`).
         */
        put: operations["move_entry"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/restrictions": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list_restrictions"];
        put?: never;
        /** Operators and admins. */
        post: operations["create_restriction"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/restrictions/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Operators and admins. */
        put: operations["update_restriction"];
        post?: never;
        /** Operators and admins. */
        delete: operations["delete_restriction"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/rotation/counters/reset": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Puts every play ratio counter of the station back to 10. Operators and
         *     admins of the station.
         */
        post: operations["reset_station_counters"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/rotation/picks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The rotation log, most recent first. */
        get: operations["list_picks"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/rotation/simulate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Generates programming offline, without touching the queue, and checks
         *     it: separation as relaxed at each pick's step, restrictions always.
         *     Operators and admins.
         */
        post: operations["simulate"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/schedule": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The default schedule's hours; hours left out rotate the station's library. */
        get: operations["get_default"];
        /** Replaces the default schedule's whole week. Operators and admins. */
        put: operations["put_default"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/schedules": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Lists the station's schedules, the one playing now and the next change. */
        get: operations["list_schedules"];
        put?: never;
        /** Adds a schedule, empty or a copy of another's hours. Operators and admins. */
        post: operations["create_schedule"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/schedules/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["get_schedule"];
        /**
         * Replaces a schedule's hours and periods, and renames it. Operators and
         *     admins.
         */
        put: operations["update_schedule"];
        post?: never;
        /** Deletes a schedule other than the default one. Operators and admins. */
        delete: operations["delete_schedule"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/settings/agc": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The station's AGC chain. */
        get: operations["get_agc"];
        /**
         * Replaces the station's AGC chain (missing fields take the defaults) and
         *     pushes it to the engine at once, where it glides in. Every open live
         *     WebSocket gets an `agc` message. Operators and admins.
         */
        put: operations["put_agc"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/settings/analysis": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Gap Killer and crossfade point detection, used at import. */
        get: operations["get_analysis"];
        /**
         * Replaces the analysis settings. Every track is analyzed again with the
         *     new settings, in the background. Admins only.
         */
        put: operations["put_analysis"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/settings/backups": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["get_backup_settings"];
        put: operations["put_backup_settings"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/settings/certification": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** How long the access logs' lines are kept. */
        get: operations["get_certification_settings"];
        /** Replaces the certification settings. Admins only. */
        put: operations["put_certification_settings"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/settings/eq": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Both deck EQs. */
        get: operations["get_eq"];
        /**
         * Replaces both deck EQs and pushes them to the engine at once, where
         *     they glide in. Every open live WebSocket gets an `eq` message.
         *     Operators and admins.
         */
        put: operations["put_eq"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/settings/library": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Identification and folder layout, used by `heron-librarian`. */
        get: operations["get_library"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /** Changes some library settings; the others are kept. Admins only. */
        patch: operations["patch_library"];
        trace?: never;
    };
    "/api/v1/settings/medleys": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * A station's medley settings: its categories, and the shared naming and
         *     defaults.
         */
        get: operations["get_settings"];
        /**
         * Replaces a station's medley categories and the shared naming and
         *     defaults (missing fields take the defaults). Its categories must be
         *     tagged with the station. Tracks already rendered keep their categories.
         *     Operators and admins.
         */
        put: operations["put_settings"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/settings/playout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Crossfades and loudness normalization. */
        get: operations["get_playout"];
        /**
         * Replaces the playout settings (missing fields take the defaults) and
         *     pushes them to the engine. Admins only.
         */
        put: operations["put_playout"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/settings/programming": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** What counts as a play, eras, and the mood and sound code scales. */
        get: operations["get_programming"];
        /**
         * Replaces the programming settings (missing fields take the defaults).
         *     Tracks keep their mood and sound code when a scale changes. Operators
         *     and admins.
         */
        put: operations["put_programming"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/settings/queue": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["get_queue_settings"];
        /** Replaces the queue manager settings. Operators and admins. */
        put: operations["put_queue_settings"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/settings/rotation": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Separation rules, the fallback category and weights. */
        get: operations["get_rotation_settings"];
        /**
         * Replaces the rotation settings (missing fields take the defaults).
         *     Operators and admins.
         */
        put: operations["put_rotation_settings"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/settings/station": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["get_station"];
        /** Replaces the station settings. Admins only. */
        put: operations["put_station"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/settings/station/logo": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The station's logo as JPEG, 404 when it has none. */
        get: operations["get_station_logo"];
        /**
         * Sets the station's logo (JPEG, PNG or WebP, at most 10 MB): it stands in
         *     for a missing cover on the public side. Admins only.
         */
        put: operations["put_station_logo"];
        post?: never;
        /** Removes the station's logo. Admins only. */
        delete: operations["delete_station_logo"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/settings/statistics": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Listener statistics: the minimum session, how long sessions are kept. */
        get: operations["get_statistics"];
        /**
         * Replaces the listener statistics settings (missing fields take the
         *     defaults). A new minimum session recomputes the totals the sessions
         *     kept still cover. Admins only.
         */
        put: operations["put_statistics"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/settings/stream-details": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The station details sent to the stream servers. */
        get: operations["get_stream_details"];
        /**
         * Replaces the station details. The outputs that follow them are pushed
         *     again, and reconnect. Admins only.
         */
        put: operations["put_stream_details"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/settings/two-factor": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Which roles require a second factor. */
        get: operations["get_two_factor_settings"];
        /** Requires a second factor for some roles. Admins only. */
        put: operations["put_two_factor_settings"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/shows": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The shows on for the station, with their settings and whether they are
         *     open now.
         */
        get: operations["list_shows"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/shows/{module}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** A show's settings on the station, and whether it is open now. */
        get: operations["get_show"];
        /**
         * Replaces a show's settings on the station. Hours another show of the
         *     station has, or a top's show, are refused (`409`). Operators.
         */
        put: operations["put_show"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/staging": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The buffer zone: groups with files to import or discard, with their
         *     identification, flags and planned paths.
         */
        get: operations["get_buffer"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/staging/discard": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Removes files from the buffer zone (uploads in progress too). They never
         *     reached the library. Files being imported are left alone. Operators and
         *     admins.
         */
        post: operations["discard_files"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/staging/files/preparation": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Prepares files of the buffer zone for when they are imported: the
         *     categories, labels, mood, sound code and new flag their tracks get. Files being
         *     imported, or no longer in the buffer, are refused. Operators and admins.
         */
        post: operations["prepare_files"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/staging/files/replace": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Replaces tracks' files with ready files of the buffer zone, as one batch
         *     that can be undone: each file replaces the file of the track it was
         *     uploaded for, else of the track it was found as. A file whose audio is
         *     not its track's is skipped unless `confirm` (see the task's report).
         *     Operators and admins.
         */
        post: operations["replace_files"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/staging/files/tags": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Edits the tags files of the buffer zone are imported with (title,
         *     artist, album, album artist, year, track, disc), on top of those they
         *     get from their identification, a release picked by hand or their own
         *     tags. heron-librarian works their path out again. Files being imported,
         *     or no longer in the buffer, are refused. Operators and admins.
         */
        post: operations["edit_staged_tags"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/staging/files/{id}/audio": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** A file of the buffer zone, to listen to it. Supports range requests. */
        get: operations["get_staged_audio"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/staging/files/{id}/choice": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Imports a file as one of its candidate releases, or with its own tags:
         *     heron-librarian works out its tags and path again. Operators and admins.
         */
        post: operations["choose"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/staging/groups": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Starts an upload: its files are identified together, so the files of an
         *     album agree on their release. Operators and admins.
         */
        post: operations["create_group"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/staging/import": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Imports files ready in the buffer zone: heron-librarian tags them and
         *     files them in the library as one batch, which can be undone. Files that
         *     are not ready are skipped (see the task's report). Operators and admins.
         */
        post: operations["import_files"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/staging/uploads": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Announces a file of an upload: it is created empty, and its content is
         *     sent in chunks. Refused when it is not audio, when it is larger than
         *     `max_upload_mb`, or when it would leave less than `min_free_mb` on the
         *     disk. Operators and admins.
         */
        post: operations["create_upload"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/staging/uploads/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * A file of an upload, with the bytes received so far: send the rest from
         *     there.
         */
        get: operations["get_upload"];
        /**
         * Appends a chunk (at most 16 MiB) to a file being uploaded, at `offset`,
         *     which must be the bytes received so far (409 otherwise: ask for the
         *     file and carry on from its `received`). With its last byte, the file is
         *     complete and heron-librarian identifies it. Operators and admins.
         */
        put: operations["send_chunk"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Every station. */
        get: operations["list_stations"];
        put?: never;
        /**
         * Adds a station (admins). Its engine is a new service of the deployment,
         *     whose address is `HERON_ENGINE_URL_<CODE>` in `heron-api`'s environment.
         */
        post: operations["create_station"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/listeners/audience": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Each station's audience figures and the previous period's, and the
         *     stations' together.
         */
        get: operations["stations_audience"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/listeners/breakdown": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Each station's shares by country, device or player, and the stations'
         *     together.
         */
        get: operations["stations_breakdown"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/listeners/days": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Each station's totals per hour, day, week or month, and the stations'
         *     together.
         */
        get: operations["stations_days"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/listeners/hours-of-day": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Each station's hours of the day, and the stations' together. */
        get: operations["stations_hours_of_day"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/listeners/now": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Each station's listeners at the last minute, and their total. */
        get: operations["stations_now"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/listeners/samples": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Each station's listeners minute by minute, and the stations' added up. */
        get: operations["stations_samples"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["get_station_info"];
        /**
         * Renames a station, changes its position, enables or disables it
         *     (admins). Only the first station's code can change: the others' names
         *     their engine's variable.
         */
        put: operations["update_station"];
        post?: never;
        /**
         * Deletes a station and its history and statistics (admins). Refused
         *     while it has clocks, a schedule, outputs or webhooks, and for the first
         *     station.
         */
        delete: operations["delete_station"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{id}/modules": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** A station's modules: the installation's, its own, and what is on. */
        get: operations["get_station_modules"];
        /**
         * Turns modules on or off for a station (a module left out is on). A
         *     module off for the installation stays off. A show turned on while
         *     another show has its hours is refused (`409`). Admins of the station.
         */
        put: operations["put_station_modules"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/certification/days": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Per day and server: the lines kept, the sessions among them, and the
         *     gaps. Admins only.
         */
        get: operations["certification_days_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/certification/days/{day}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Deletes a server's day: its lines, and the gaps that lie within it. The
         *     log is not read again (its position is kept), so the day is gone for
         *     good, from the exports and the deliveries too. Admins only.
         */
        delete: operations["delete_day_on_station"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/certification/deliveries": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The station's deliveries, each with its last day sent. Admins only. */
        get: operations["list_certification_deliveries_on_station"];
        put?: never;
        /** Adds a delivery. Admins only. */
        post: operations["create_certification_delivery_on_station"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/certification/deliveries/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** A delivery. Admins only. */
        get: operations["get_certification_delivery_on_station"];
        /** Replaces a delivery; the secrets left out are kept. Admins only. */
        put: operations["update_certification_delivery_on_station"];
        post?: never;
        /** Deletes a delivery and its log. Admins only. */
        delete: operations["delete_certification_delivery_on_station"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/certification/deliveries/{id}/runs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * A delivery's last 30 days sent, newest first, with their attempts.
         *     Admins only.
         */
        get: operations["list_certification_runs_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/certification/deliveries/{id}/send": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Sends a day now, with the same retries, even when the delivery is off.
         *     Admins only.
         */
        post: operations["send_certification_day_on_station"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/certification/deliveries/{id}/test": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Connects, logs in and opens the folder, writing nothing. Admins only. */
        post: operations["test_certification_delivery_on_station"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/certification/export": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * A day of a server's log, as a file. Admins only; each download is
         *     logged. `X-Heron-Gaps` lists the gaps of the day (ISO 8601 intervals,
         *     UTC).
         */
        get: operations["export_day_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/certification/sources": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The station's servers with an access log, and how their reading goes. */
        get: operations["list_certification_sources_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/clocks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["list_clocks_on_station"];
        put?: never;
        /** Operators and admins. */
        post: operations["create_clock_on_station"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/clocks/preview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * A clock as it will sound, from its slots (saved or not): expected
         *     starts and lengths, and the categories running short.
         */
        post: operations["preview_clock_on_station"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/clocks/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["get_clock_on_station"];
        /** Renames a clock and replaces its slots. Operators and admins. */
        put: operations["update_clock_on_station"];
        post?: never;
        /**
         * Deletes a clock; the hours it was scheduled at rotate the station's library
         *     until another clock is scheduled. Operators and admins.
         */
        delete: operations["delete_clock_on_station"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/dedications": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The requests of the opening range on now, else of the last one, the
         *     latest first; the waiting ones with what the rules say about them.
         */
        get: operations["list_dedications_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/dedications/settings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The station's dedication settings. */
        get: operations["get_dedication_settings_on_station"];
        /**
         * Replaces the station's dedication settings. The categories must be the
         *     station's (`422`). Operators.
         */
        put: operations["put_dedication_settings_on_station"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/dedications/{id}/accept": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Queues the request's track (source `request`) at the place asked and
         *     answers the request. `409` for a request not waiting, or a track that
         *     a restriction forbids then or that cannot play. Operators.
         */
        post: operations["accept_dedication_on_station"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/dedications/{id}/refuse": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Refuses a waiting request, with a reason or none. `409` for a request
         *     not waiting. Operators.
         */
        post: operations["refuse_dedication_on_station"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/engine": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["engine_status_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/exact-times": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The station's exact times of a day, each with how it was met and its
         *     calculations. Every role.
         */
        get: operations["list_exact_times_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/exact-times/calculations/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * A calculation's attempts, best first, with their tracks and endings.
         *     Every role.
         */
        get: operations["get_exact_calculation_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/exact-times/calculations/{id}/attempts/{n}/use": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Uses an attempt instead of the fill kept: the tracks rotation queued
         *     from the calculation that are not in it are taken out, and the next
         *     picks follow it while it lands. Operators and admins; `409` unless the
         *     calculation is the latest of the upcoming exact time, the queue still
         *     follows it, and the attempt lands in its window, fading nothing out.
         */
        post: operations["use_exact_attempt_on_station"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/exact-times/choice": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Back to automatic: the attempt chosen by hand is dropped, and the next
         *     pick builds new fills. Operators and admins.
         */
        delete: operations["drop_exact_choice_on_station"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/exact-times/recalculate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * *Recalculate now*: new fills for the next exact time at once, the picks
         *     queued from the fill kept replaced as when the queue changes. Operators
         *     and admins; `409` when the queue follows no calculation for it, or
         *     nothing can be replaced.
         */
        post: operations["recalculate_exact_time_on_station"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/featured-artist/day": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The day's times, each with its jingle and track (planned, queued or
         *     played), or why nothing played.
         */
        get: operations["get_featured_day_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/featured-artist/planning": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The planning: each week (or day) from `from` to `to`, with its artist
         *     or none.
         */
        get: operations["get_featured_planning_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/featured-artist/planning/{date}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Plans the artist of the week of that Monday, or of that day. Operators. */
        put: operations["put_featured_entry_on_station"];
        post?: never;
        /** Takes the artist out of the week or the day. Operators. */
        delete: operations["delete_featured_entry_on_station"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/featured-artist/settings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The station's Featured artist settings. */
        get: operations["get_featured_settings_on_station"];
        /**
         * Replaces them. The jingle category must be the station's (`422`).
         *     Operators.
         */
        put: operations["put_featured_settings_on_station"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/history": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Plays, most recent first. */
        get: operations["list_history_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/likes/current": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The votes on the track playing, as they come. */
        get: operations["current_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/likes/tracks/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * A track's likes and dislikes on the station: this week, 30 days and
         *     always, and its latest plays with votes.
         */
        get: operations["track_likes_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/likes/week": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The most liked and least liked tracks of the week so far, from
         *     Monday 00:00 in the station's time zone, among those with at least
         *     `min_votes` votes.
         */
        get: operations["week_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/listeners/audience": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The audience figures of a period (TTSL, ATSL, cume, AQH, peak, session
         *     lengths), and of the period of the same length before it.
         */
        get: operations["audience_route_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/listeners/breakdown": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The shares of the listeners and of the time spent listening by
         *     country, device or player, small groups as *Other*. No address and no
         *     user agent: countries, devices and player families only.
         */
        get: operations["breakdown_route_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/listeners/days": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Totals per hour, day, week or month: distinct listeners, peak, average,
         *     listening hours, sessions. Today's change until midnight.
         */
        get: operations["days_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/listeners/hours-of-day": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Each hour of the day (station time), averaged over the days of the
         *     period.
         */
        get: operations["hours_of_day_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/listeners/now": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Each output's listeners at the last minute, the station's total and record. */
        get: operations["now_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/listeners/samples": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Listeners minute by minute. Minutes no server could be read are
         *     missing.
         */
        get: operations["samples_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/listeners/tracks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Tracks of the period, those listeners left the most first (by
         *     departure rate, or by the change of listeners without sessions).
         */
        get: operations["tracks_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/live": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Opens the live WebSocket. Messages are [`LiveMessage`]s. */
        get: operations["live_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/match/current": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The match waiting for its vote or open, else `null`. */
        get: operations["current_match_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/match/current/cancel": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Cancels the match: the first track stays in the queue as an ordinary
         *     track, the second leaves it. Operators.
         */
        post: operations["cancel_match_on_station"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/match/current/close": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Closes the vote now and decides with the votes so far. `409` while the
         *     vote is not open. Operators.
         */
        post: operations["close_match_on_station"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/match/history": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The matches decided or cancelled, the latest first, and the week's
         *     matches and votes.
         */
        get: operations["match_history_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/match/settings": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The station's match settings. */
        get: operations["get_match_settings_on_station"];
        /**
         * Replaces the station's match settings. The categories must be the
         *     station's (`422`). Operators.
         */
        put: operations["put_match_settings_on_station"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/monitor": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Opens the live monitor: a text [`MonitorMessage`] `ready`, then the sound
         *     as binary messages, one per 20 ms. Operators and admins; at most 8
         *     listeners per station.
         */
        get: operations["monitor_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/outputs": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Outputs with their live state. */
        get: operations["list_outputs_on_station"];
        put?: never;
        /**
         * Adds an output; the engine starts streaming to it if it is enabled.
         *     Admins only.
         */
        post: operations["create_output_on_station"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/outputs/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["get_output_on_station"];
        /**
         * Replaces an output. Credentials left out of `config` are kept. Admins
         *     only.
         */
        put: operations["update_output_on_station"];
        post?: never;
        /** Deletes an output; the engine stops streaming to it. Admins only. */
        delete: operations["delete_output_on_station"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/outputs/{id}/duplicate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Copies an output: the same server, profile and details, its name
         *     followed by `(copy)`, its mount or folder by `-copy`, and disabled, so
         *     that two outputs never send to one mount. Admins only.
         */
        post: operations["duplicate_output_on_station"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/player": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Decks, queue and outputs, read from the engine now. */
        get: operations["get_player_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/player/fx": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Plays a library track on the FX player, over the music. Replaces the
         *     FX playing, if any.
         */
        post: operations["play_fx_on_station"];
        /** Fades out the FX player. */
        delete: operations["stop_fx_on_station"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/player/levels": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Peak and RMS levels (dBFS) of the master bus and each deck. */
        get: operations["get_levels_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/player/pause": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /** Fades out and holds the decks; the stream goes on with silence. */
        post: operations["pause_on_station"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/player/resume": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post: operations["resume_on_station"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/player/skip": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Fades out the track on air and starts the next one. The vote's track
         *     of a match whose vote is open: the vote closes first, with the votes so
         *     far, and the winner starts.
         */
        post: operations["skip_on_station"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/playout/transition": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Plans the transition between two tracks the way the engine would, for
         *     previews. Nothing is played.
         */
        post: operations["preview_transition_on_station"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/queue": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The tracks waiting to play, in order: the cued one first. */
        get: operations["get_queue_on_station"];
        put?: never;
        /**
         * Queues library tracks. Missing files and tracks with nothing audible are
         *     refused, and so is a position among a match's tracks (`409`).
         */
        post: operations["enqueue_on_station"];
        /**
         * Empties the queue, cued track included. The track on air plays on (and
         *     autofill, when on, queues new tracks). The tracks of a match waiting or
         *     open stay, and the match goes on.
         */
        delete: operations["clear_queue_on_station"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/queue/{entry_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /**
         * Takes an entry out of the queue. The track on air cannot be removed: skip
         *     it. A match's track is refused while the match waits or its vote is
         *     open (`409`): cancel the match first.
         */
        delete: operations["remove_entry_on_station"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/queue/{entry_id}/position": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Moves a waiting entry. A match's track, or a place among them, is
         *     refused while the match waits or its vote is open (`409`).
         */
        put: operations["move_entry_on_station"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/rotation/counters/reset": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Puts every play ratio counter of the station back to 10. Operators and
         *     admins of the station.
         */
        post: operations["reset_station_counters_on_station"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/rotation/picks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The rotation log, most recent first. */
        get: operations["list_picks_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/rotation/simulate": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Generates programming offline, without touching the queue, and checks
         *     it: separation as relaxed at each pick's step, restrictions always.
         *     Operators and admins.
         */
        post: operations["simulate_on_station"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/schedule": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The default schedule's hours; hours left out rotate the station's library. */
        get: operations["get_default_on_station"];
        /** Replaces the default schedule's whole week. Operators and admins. */
        put: operations["put_default_on_station"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/schedules": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Lists the station's schedules, the one playing now and the next change. */
        get: operations["list_schedules_on_station"];
        put?: never;
        /** Adds a schedule, empty or a copy of another's hours. Operators and admins. */
        post: operations["create_schedule_on_station"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/schedules/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["get_schedule_on_station"];
        /**
         * Replaces a schedule's hours and periods, and renames it. Operators and
         *     admins.
         */
        put: operations["update_schedule_on_station"];
        post?: never;
        /** Deletes a schedule other than the default one. Operators and admins. */
        delete: operations["delete_schedule_on_station"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/settings/agc": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The station's AGC chain. */
        get: operations["get_agc_on_station"];
        /**
         * Replaces the station's AGC chain (missing fields take the defaults) and
         *     pushes it to the engine at once, where it glides in. Every open live
         *     WebSocket gets an `agc` message. Operators and admins.
         */
        put: operations["put_agc_on_station"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/settings/eq": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Both deck EQs. */
        get: operations["get_eq_on_station"];
        /**
         * Replaces both deck EQs and pushes them to the engine at once, where
         *     they glide in. Every open live WebSocket gets an `eq` message.
         *     Operators and admins.
         */
        put: operations["put_eq_on_station"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/settings/medleys": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * A station's medley settings: its categories, and the shared naming and
         *     defaults.
         */
        get: operations["get_settings_on_station"];
        /**
         * Replaces a station's medley categories and the shared naming and
         *     defaults (missing fields take the defaults). Its categories must be
         *     tagged with the station. Tracks already rendered keep their categories.
         *     Operators and admins.
         */
        put: operations["put_settings_on_station"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/settings/playout": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Crossfades and loudness normalization. */
        get: operations["get_playout_on_station"];
        /**
         * Replaces the playout settings (missing fields take the defaults) and
         *     pushes them to the engine. Admins only.
         */
        put: operations["put_playout_on_station"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/settings/queue": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["get_queue_settings_on_station"];
        /** Replaces the queue manager settings. Operators and admins. */
        put: operations["put_queue_settings_on_station"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/settings/rotation": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Separation rules, the fallback category and weights. */
        get: operations["get_rotation_settings_on_station"];
        /**
         * Replaces the rotation settings (missing fields take the defaults).
         *     Operators and admins.
         */
        put: operations["put_rotation_settings_on_station"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/settings/station": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["get_station_on_station"];
        /** Replaces the station settings. Admins only. */
        put: operations["put_station_on_station"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/settings/station/logo": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The station's logo as JPEG, 404 when it has none. */
        get: operations["get_station_logo_on_station"];
        /**
         * Sets the station's logo (JPEG, PNG or WebP, at most 10 MB): it stands in
         *     for a missing cover on the public side. Admins only.
         */
        put: operations["put_station_logo_on_station"];
        post?: never;
        /** Removes the station's logo. Admins only. */
        delete: operations["delete_station_logo_on_station"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/settings/stream-details": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The station details sent to the stream servers. */
        get: operations["get_stream_details_on_station"];
        /**
         * Replaces the station details. The outputs that follow them are pushed
         *     again, and reconnect. Admins only.
         */
        put: operations["put_stream_details_on_station"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/shows": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The shows on for the station, with their settings and whether they are
         *     open now.
         */
        get: operations["list_shows_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/shows/{module}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** A show's settings on the station, and whether it is open now. */
        get: operations["get_show_on_station"];
        /**
         * Replaces a show's settings on the station. Hours another show of the
         *     station has, or a top's show, are refused (`409`). Operators.
         */
        put: operations["put_show_on_station"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/stream-servers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The station's stream servers and relays, without their passwords. */
        get: operations["list_servers_on_station"];
        put?: never;
        /** Adds a stream server, or a relay of one. Admins only. */
        post: operations["create_server_on_station"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/stream-servers/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["get_server_on_station"];
        /**
         * Replaces a stream server. Passwords left out are kept. Outputs using it
         *     are pushed again: those whose settings changed reconnect. Admins only.
         */
        put: operations["update_server_on_station"];
        post?: never;
        /**
         * Deletes a stream server no output uses and no relay repeats: `409`
         *     otherwise, naming them. Admins only.
         */
        delete: operations["delete_server_on_station"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/stream-servers/{server_id}/access-log": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** A server's access log and how its reading goes; `null` without one. */
        get: operations["get_access_log_on_station"];
        /**
         * Sets where a server's access log is read from. A new place starts from
         *     the beginning of the file. Admins only.
         */
        put: operations["put_access_log_on_station"];
        post?: never;
        /**
         * Stops reading a server's access log. The lines kept stay until their
         *     retention. Admins only.
         */
        delete: operations["delete_access_log_on_station"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/tops": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The station's tops, in order. */
        get: operations["list_tops_on_station"];
        put?: never;
        /** Creates a top, at the end of the list. Operators. */
        post: operations["create_top_on_station"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/tops/{top_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** A top of the station. */
        get: operations["get_top_on_station"];
        /** Replaces a top's settings. Operators. */
        put: operations["put_top_on_station"];
        post?: never;
        /** Deletes a top with its charts. Operators. */
        delete: operations["delete_top_on_station"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/tops/{top_id}/chart": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** A top's chart: the live one by default, a frozen one by its key. */
        get: operations["get_top_chart_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/tops/{top_id}/charts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** A top's frozen charts, the latest first. */
        get: operations["list_top_charts_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/tops/{top_id}/charts/{key}/new-release": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Chooses a chart's new release among the tracks of the new release
         *     category, or goes back to the proposed one. `409` once a show was built
         *     from the chart. Operators.
         */
        put: operations["choose_top_new_release_on_station"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/tops/{top_id}/charts/{key}/removals/{track_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Takes a track out of a chart: the tracks after it move up. `409` once a
         *     show was built from the chart. Operators.
         */
        post: operations["remove_top_track_on_station"];
        /**
         * Puts back a track taken out of a chart. `409` once a show was built
         *     from the chart. Operators.
         */
        delete: operations["restore_top_track_on_station"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/tops/{top_id}/show": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * A top's show on now, else its next one within 62 days, with its
         *     programme: the one built, or what would be built now. `null` without
         *     one.
         */
        get: operations["get_top_show_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/webhook-deliveries/{id}/retry": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Sends a delivered or failed delivery again, with every attempt again.
         *     Admins only.
         */
        post: operations["retry_delivery_on_station"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/webhooks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Webhooks, by name. Admins only. */
        get: operations["list_webhooks_on_station"];
        put?: never;
        /**
         * Adds a webhook. The answer holds its secret, shown only this once.
         *     Admins only.
         */
        post: operations["create_webhook_on_station"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/webhooks/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["get_webhook_on_station"];
        /** Replaces a webhook; its secret is kept. Admins only. */
        put: operations["update_webhook_on_station"];
        post?: never;
        /** Deletes a webhook and its deliveries. Admins only. */
        delete: operations["delete_webhook_on_station"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/webhooks/{id}/deliveries": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** A webhook's deliveries, most recent first. Admins only. */
        get: operations["list_deliveries_on_station"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/webhooks/{id}/secret": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Gives a webhook a new secret, shown only this once; deliveries not sent
         *     yet are signed with it. Admins only.
         */
        post: operations["rotate_secret_on_station"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stations/{station_id}/webhooks/{id}/test": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Sends a `ping` delivery now, whether the webhook is enabled or not.
         *     Admins only.
         */
        post: operations["test_webhook_on_station"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/status": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Whether the API, its database and the engine are up, and whether the
         *     server clock can be trusted. No sign-in needed.
         */
        get: operations["status"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stream-servers": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The station's stream servers and relays, without their passwords. */
        get: operations["list_servers"];
        put?: never;
        /** Adds a stream server, or a relay of one. Admins only. */
        post: operations["create_server"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stream-servers/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["get_server"];
        /**
         * Replaces a stream server. Passwords left out are kept. Outputs using it
         *     are pushed again: those whose settings changed reconnect. Admins only.
         */
        put: operations["update_server"];
        post?: never;
        /**
         * Deletes a stream server no output uses and no relay repeats: `409`
         *     otherwise, naming them. Admins only.
         */
        delete: operations["delete_server"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/stream-servers/{server_id}/access-log": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** A server's access log and how its reading goes; `null` without one. */
        get: operations["get_access_log"];
        /**
         * Sets where a server's access log is read from. A new place starts from
         *     the beginning of the file. Admins only.
         */
        put: operations["put_access_log"];
        post?: never;
        /**
         * Stops reading a server's access log. The lines kept stay until their
         *     retention. Admins only.
         */
        delete: operations["delete_access_log"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tokens": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Your API tokens (not revoked). The tokens themselves are never shown again. */
        get: operations["list_tokens"];
        put?: never;
        /** Creates an API token acting as you, with your role. */
        post: operations["create_token"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tokens/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Revokes one of your API tokens (admins: anyone's). */
        delete: operations["revoke_token"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tops": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** The station's tops, in order. */
        get: operations["list_tops"];
        put?: never;
        /** Creates a top, at the end of the list. Operators. */
        post: operations["create_top"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tops/{top_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** A top of the station. */
        get: operations["get_top"];
        /** Replaces a top's settings. Operators. */
        put: operations["put_top"];
        post?: never;
        /** Deletes a top with its charts. Operators. */
        delete: operations["delete_top"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tops/{top_id}/chart": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** A top's chart: the live one by default, a frozen one by its key. */
        get: operations["get_top_chart"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tops/{top_id}/charts": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** A top's frozen charts, the latest first. */
        get: operations["list_top_charts"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tops/{top_id}/charts/{key}/new-release": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Chooses a chart's new release among the tracks of the new release
         *     category, or goes back to the proposed one. `409` once a show was built
         *     from the chart. Operators.
         */
        put: operations["choose_top_new_release"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tops/{top_id}/charts/{key}/removals/{track_id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Takes a track out of a chart: the tracks after it move up. `409` once a
         *     show was built from the chart. Operators.
         */
        post: operations["remove_top_track"];
        /**
         * Puts back a track taken out of a chart. `409` once a show was built
         *     from the chart. Operators.
         */
        delete: operations["restore_top_track"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tops/{top_id}/show": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * A top's show on now, else its next one within 62 days, with its
         *     programme: the one built, or what would be built now. `null` without
         *     one.
         */
        get: operations["get_top_show"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tracks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Library tracks, searched, filtered and sorted, a page at a time. */
        get: operations["list_tracks"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tracks/categories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * Each track's categories, for up to 200 tracks: what the decks and the
         *     queue show. Unknown tracks are left out.
         */
        get: operations["track_categories"];
        put?: never;
        /**
         * Puts every selected track in categories, or takes them out. Filling a
         *     category from a label: select with `filters.labels_any`. Operators and
         *     admins.
         */
        post: operations["apply_categories"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tracks/delete": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Moves tracks to the trash: heron-librarian moves their files to
         *     `.heron-trash/` in the library, as one batch. They leave the library,
         *     rotation, their categories and the queue (a track on air plays to its
         *     end), and are purged after `trash_days`; until then they can be
         *     restored whole. Tracks whose file is missing can be deleted too.
         *     Operators and admins.
         */
        post: operations["delete_tracks"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tracks/enabled": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Disables or enables every selected track, enabled ones at the play ratio
         *     given. Disabled tracks leave the queue. Operators and admins.
         */
        post: operations["set_enabled"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tracks/labels": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Adds labels to, and removes labels from, every selected track.
         *     Operators and admins.
         */
        post: operations["apply_labels"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tracks/programming": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Sets the mood, sound code, new flag, flag and its comment, tempo, play
         *     ratio or own daypart separation of every selected track. Operators and admins.
         */
        post: operations["apply_programming"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tracks/ratios/import": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Sets play ratios from a CSV file (the body, `text/csv`): a `path` or
         *     `filename` column naming the track, a column per station code, and
         *     `default`. A ratio is 0 to 1 in steps of 0.1 (`0.2` or `0,2`); 0
         *     disables the track (on that station, or everywhere), another ratio sets
         *     it and enables the track; an empty cell changes nothing. Operators of
         *     every station named, and the shared role for `default`.
         */
        post: operations["import_ratios"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tracks/tag-overrides": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Edits the tags of the selected tracks in Heron's database only, when
         *     the library setting `write_tags` is off: the files are not changed.
         *     The values are shown instead of the files' tags, and survive a rescan;
         *     `POST /library/tag-overrides/write` writes them into the files.
         *     Operators and admins.
         */
        post: operations["override_tags"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tracks/tags": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Writes tags into the files of the selected tracks (at most 10,000), as
         *     one batch that can be undone: queues a library task for
         *     heron-librarian. Files are not moved. Operators and admins.
         */
        post: operations["edit_tags"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tracks/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * A track with its details, analysis, overrides, categories and
         *     identification.
         */
        get: operations["get_track"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        /**
         * Enables or disables a track, sets its play ratio, resets its play
         *     ratio counters: everywhere (operators and admins), or on one station
         *     (operators and admins of that station).
         */
        patch: operations["patch_track"];
        trace?: never;
    };
    "/api/v1/tracks/{id}/audio": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The track's audio file as it is in the library, for previews in the
         *     browser. Supports range requests.
         */
        get: operations["get_audio"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tracks/{id}/categories": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Replaces the track's categories. Operators and admins. */
        put: operations["put_categories"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tracks/{id}/cover": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The track's cover as JPEG, 404 when it has none. Its address stays the
         *     same when the cover changes: it is revalidated (`ETag`).
         */
        get: operations["get_track_cover"];
        /**
         * Sets the track's cover by hand, for its album (the default) or for the
         *     track only. The body is the image (JPEG, PNG or WebP, at most 10 MB),
         *     or `{"url"}`: the API fetches it. Operators and admins.
         */
        put: operations["put_track_cover"];
        post?: never;
        /**
         * Removes the album's cover (the default) or the track's own, whatever
         *     its source; the file and its folder are looked at again for the next
         *     source. Answers the cover the track shows now. Operators and admins.
         */
        delete: operations["delete_track_cover"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tracks/{id}/cover/nsfw": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Marks the image the track shows as not safe for work (sexual or
         *     violent), or clears the mark: for every album and track with that image.
         *     Operators and admins.
         */
        put: operations["put_track_cover_nsfw"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tracks/{id}/hook": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /** Sets the track's hook (its most recognizable part). Operators and admins. */
        put: operations["put_hook"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tracks/{id}/intro": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Sets where the track's intro ends (the vocals start): jingles of a type
         *     playing over the intro end there. Operators and admins.
         */
        put: operations["put_intro"];
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tracks/{id}/overrides": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        /**
         * Replaces the track's overrides: cue points, Gap Killer, crossfade.
         *     Missing fields use the analysis and station settings. Queued entries of
         *     the track are updated within seconds. Operators and admins.
         */
        put: operations["put_overrides"];
        post?: never;
        /** Removes the track's overrides. Operators and admins. */
        delete: operations["delete_overrides"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tracks/{id}/plays/grid": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * When a track played: its plays of the last 30 days, day by day, and the
         *     hours of the week it played in over `days` days, in the station's time
         *     zone (the first station's with every station).
         */
        get: operations["get_play_grid"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tracks/{id}/review/apply": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Applies one of the track's candidate releases: heron-librarian writes
         *     its tags into the file and files it where the layout says, as a batch
         *     that can be undone. Operators and admins.
         */
        post: operations["apply_release"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tracks/{id}/review/keep": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Marks the track as reviewed: its file keeps its own tags. Operators and
         *     admins.
         */
        post: operations["keep_tags"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tracks/{id}/review/preview": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Computes the tags one of the track's candidate releases would give it,
         *     written nowhere: the task's result is `{own, applied}`. Operators and
         *     admins.
         */
        post: operations["preview_release"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tracks/{id}/review/search": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Searches MusicBrainz for a track by a title and an artist (an album
         *     helps): what is found becomes its candidates on *To identify*.
         *     Operators and admins.
         */
        post: operations["search_track"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/tracks/{id}/waveform": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /**
         * The track's waveform overview, computed with its analysis. 404 until
         *     the track is analyzed.
         */
        get: operations["get_waveform"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Every user. Admins only. */
        get: operations["list_users"];
        put?: never;
        /** Admins only. */
        post: operations["create_user"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/users/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        post?: never;
        /** Deletes a user with their sessions and tokens. Admins only. */
        delete: operations["delete_user"];
        options?: never;
        head?: never;
        /**
         * Changes a user's role, enables or disables them, or resets their
         *     password. Admins only.
         */
        patch: operations["update_user"];
        trace?: never;
    };
    "/api/v1/webhook-deliveries/{id}/retry": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Sends a delivered or failed delivery again, with every attempt again.
         *     Admins only.
         */
        post: operations["retry_delivery"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/webhooks": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** Webhooks, by name. Admins only. */
        get: operations["list_webhooks"];
        put?: never;
        /**
         * Adds a webhook. The answer holds its secret, shown only this once.
         *     Admins only.
         */
        post: operations["create_webhook"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/webhooks/{id}": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get: operations["get_webhook"];
        /** Replaces a webhook; its secret is kept. Admins only. */
        put: operations["update_webhook"];
        post?: never;
        /** Deletes a webhook and its deliveries. Admins only. */
        delete: operations["delete_webhook"];
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/webhooks/{id}/deliveries": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        /** A webhook's deliveries, most recent first. Admins only. */
        get: operations["list_deliveries"];
        put?: never;
        post?: never;
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/webhooks/{id}/secret": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Gives a webhook a new secret, shown only this once; deliveries not sent
         *     yet are signed with it. Admins only.
         */
        post: operations["rotate_secret"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
    "/api/v1/webhooks/{id}/test": {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        get?: never;
        put?: never;
        /**
         * Sends a `ping` delivery now, whether the webhook is enabled or not.
         *     Admins only.
         */
        post: operations["test_webhook"];
        delete?: never;
        options?: never;
        head?: never;
        patch?: never;
        trace?: never;
    };
}
export type webhooks = Record<string, never>;
export interface components {
    schemas: {
        About: {
            /** @description Admins only. */
            configuration?: components["schemas"]["ServiceConfig"][] | null;
            dependencies?: components["schemas"]["Dependencies"] | null;
            runtime?: components["schemas"]["Runtime"] | null;
            services: components["schemas"]["ServiceInfo"][];
        };
        AcceptDedication: {
            place: components["schemas"]["DedicationPlace"];
        };
        AcceptRequest: {
            /**
             * Format: int64
             * @description For this track only; for its album when left out.
             */
            track_id?: number | null;
        };
        AccessLogInput: {
            /** @description Left out, the stored one is kept; `null` removes it. */
            password?: string | null;
            /** @description For a file: relative to the access logs folder (`main/access.log`). */
            path?: string | null;
            source: components["schemas"]["LogSource"];
            /** @description For an address: `https://…`. */
            url?: string | null;
            username?: string | null;
        };
        /**
         * @description A server's access log, its password never sent back, and how its
         *     reading goes.
         */
        AccessLogView: {
            /** @description Why the last reading failed, and since when it does. */
            error?: string | null;
            /** Format: int64 */
            error_since_unix_ms?: number | null;
            password_set: boolean;
            path?: string | null;
            /**
             * Format: int64
             * @description Bytes of the current file read.
             */
            position: number;
            /** Format: int64 */
            read_at_unix_ms?: number | null;
            /** Format: int64 */
            read_ok_at_unix_ms?: number | null;
            /** Format: int64 */
            server_id: number;
            server_name: string;
            source: components["schemas"]["LogSource"];
            url?: string | null;
            username?: string | null;
        };
        /** @description What a station keeps apart from the other stations' plays and queues. */
        AcrossStations: {
            /**
             * Format: int32
             * @description The same artist (or a similar one) within, in minutes; 0: off.
             * @default 0
             */
            artist_min: number;
            /**
             * @description The stations it looks at; all the others when empty.
             * @default []
             */
            station_ids: components["schemas"]["u64"][];
            /**
             * Format: int32
             * @description The same title (any version) within.
             * @default 0
             */
            title_min: number;
            /**
             * Format: int32
             * @description The same track within.
             * @default 0
             */
            track_min: number;
        };
        /**
         * @description Windows across stations (`docs/stations.md#rules-across-stations`):
         *     another station's play or planned track holds a track back within them,
         *     before or after it. 0 turns a rule off; all are off by default.
         */
        AcrossWindows: {
            /**
             * Format: int32
             * @description The same artist (or a similar one).
             * @default 0
             */
            artist_min: number;
            /**
             * Format: int32
             * @description The same title (any version).
             * @default 0
             */
            title_min: number;
            /**
             * Format: int32
             * @description The same track.
             * @default 0
             */
            track_min: number;
        };
        /** @description The AGC chain's meters. Gain reductions are in dB, 0 or less. */
        AgcLevels: {
            /**
             * Format: float
             * @description The gated AGC's gain, while it is on.
             */
            agc_gain_db?: number | null;
            /** @description The dual-band processor's low and high bands. */
            dual_band_db: number[];
            /** Format: float */
            final_stage_db: number;
            /** @description Each band of the 5-band processor, from the lowest. */
            five_band_db: number[];
            /** @description The master bus before the chain (`master` is after it). */
            input: components["schemas"]["ChannelLevels"];
        };
        AgcPreset: {
            /** Format: int64 */
            id: number;
            name: string;
            settings: components["schemas"]["AgcPresetSettings"];
        };
        AgcPresetInput: {
            /** @description Unique, ignoring case. */
            name: string;
            /** @description Missing fields take the defaults. */
            settings: components["schemas"]["AgcPresetSettings"];
        };
        /**
         * @description The blocks of an AGC chain, as a preset keeps them: the chain's
         *     settings without `bypass_all`.
         */
        AgcPresetSettings: {
            /**
             * @default {
             *       "enabled": false,
             *       "frequency_hz": 100,
             *       "gain_db": 0,
             *       "shape": "shelf"
             *     }
             */
            bass_eq: components["schemas"]["BassEqSettings"];
            /**
             * @default {
             *       "bands": [
             *         {
             *           "attack_ms": 20,
             *           "gain_db": 0,
             *           "hold_ms": 0,
             *           "mode": "compressor",
             *           "ratio": 3,
             *           "release_ms": 250,
             *           "threshold_db": -20
             *         },
             *         {
             *           "attack_ms": 20,
             *           "gain_db": 0,
             *           "hold_ms": 0,
             *           "mode": "compressor",
             *           "ratio": 3,
             *           "release_ms": 250,
             *           "threshold_db": -20
             *         }
             *       ],
             *       "crossover_hz": 200,
             *       "enabled": false,
             *       "link": false
             *     }
             */
            dual_band: components["schemas"]["DualBandSettings"];
            /**
             * @default {
             *       "ceiling_db": -1,
             *       "enabled": true,
             *       "mode": "limiter",
             *       "release_ms": 100
             *     }
             */
            final_stage: components["schemas"]["FinalStageSettings"];
            /**
             * @default {
             *       "bands": [
             *         {
             *           "attack_ms": 20,
             *           "gain_db": 0,
             *           "hold_ms": 0,
             *           "mode": "compressor",
             *           "ratio": 3,
             *           "release_ms": 250,
             *           "threshold_db": -20
             *         },
             *         {
             *           "attack_ms": 20,
             *           "gain_db": 0,
             *           "hold_ms": 0,
             *           "mode": "compressor",
             *           "ratio": 3,
             *           "release_ms": 250,
             *           "threshold_db": -20
             *         },
             *         {
             *           "attack_ms": 20,
             *           "gain_db": 0,
             *           "hold_ms": 0,
             *           "mode": "compressor",
             *           "ratio": 3,
             *           "release_ms": 250,
             *           "threshold_db": -20
             *         },
             *         {
             *           "attack_ms": 20,
             *           "gain_db": 0,
             *           "hold_ms": 0,
             *           "mode": "compressor",
             *           "ratio": 3,
             *           "release_ms": 250,
             *           "threshold_db": -20
             *         },
             *         {
             *           "attack_ms": 20,
             *           "gain_db": 0,
             *           "hold_ms": 0,
             *           "mode": "compressor",
             *           "ratio": 3,
             *           "release_ms": 250,
             *           "threshold_db": -20
             *         }
             *       ],
             *       "crossovers_hz": [
             *         100,
             *         400,
             *         1600,
             *         6400
             *       ],
             *       "enabled": false,
             *       "links": [
             *         false,
             *         false,
             *         false,
             *         false
             *       ],
             *       "overdrive_db": 0
             *     }
             */
            five_band: components["schemas"]["FiveBandSettings"];
            /**
             * @default {
             *       "enabled": false,
             *       "gate_lufs": -45,
             *       "max_gain_db": 6
             *     }
             */
            gated_agc: components["schemas"]["GatedAgcSettings"];
            /**
             * @default {
             *       "depth": 50,
             *       "enabled": false,
             *       "level": 50,
             *       "threshold_db": -40
             *     }
             */
            stereo_expander: components["schemas"]["StereoExpanderSettings"];
        };
        /**
         * @description The whole chain. Bypassed by default; turned on as it is, it is the final
         *     limiter alone.
         */
        AgcSettings: {
            /**
             * @default {
             *       "enabled": false,
             *       "frequency_hz": 100,
             *       "gain_db": 0,
             *       "shape": "shelf"
             *     }
             */
            bass_eq: components["schemas"]["BassEqSettings"];
            /**
             * @description Skips the chain, whatever the blocks' switches say.
             * @default true
             */
            bypass_all: boolean;
            /**
             * @default {
             *       "bands": [
             *         {
             *           "attack_ms": 20,
             *           "gain_db": 0,
             *           "hold_ms": 0,
             *           "mode": "compressor",
             *           "ratio": 3,
             *           "release_ms": 250,
             *           "threshold_db": -20
             *         },
             *         {
             *           "attack_ms": 20,
             *           "gain_db": 0,
             *           "hold_ms": 0,
             *           "mode": "compressor",
             *           "ratio": 3,
             *           "release_ms": 250,
             *           "threshold_db": -20
             *         }
             *       ],
             *       "crossover_hz": 200,
             *       "enabled": false,
             *       "link": false
             *     }
             */
            dual_band: components["schemas"]["DualBandSettings"];
            /**
             * @default {
             *       "ceiling_db": -1,
             *       "enabled": true,
             *       "mode": "limiter",
             *       "release_ms": 100
             *     }
             */
            final_stage: components["schemas"]["FinalStageSettings"];
            /**
             * @default {
             *       "bands": [
             *         {
             *           "attack_ms": 20,
             *           "gain_db": 0,
             *           "hold_ms": 0,
             *           "mode": "compressor",
             *           "ratio": 3,
             *           "release_ms": 250,
             *           "threshold_db": -20
             *         },
             *         {
             *           "attack_ms": 20,
             *           "gain_db": 0,
             *           "hold_ms": 0,
             *           "mode": "compressor",
             *           "ratio": 3,
             *           "release_ms": 250,
             *           "threshold_db": -20
             *         },
             *         {
             *           "attack_ms": 20,
             *           "gain_db": 0,
             *           "hold_ms": 0,
             *           "mode": "compressor",
             *           "ratio": 3,
             *           "release_ms": 250,
             *           "threshold_db": -20
             *         },
             *         {
             *           "attack_ms": 20,
             *           "gain_db": 0,
             *           "hold_ms": 0,
             *           "mode": "compressor",
             *           "ratio": 3,
             *           "release_ms": 250,
             *           "threshold_db": -20
             *         },
             *         {
             *           "attack_ms": 20,
             *           "gain_db": 0,
             *           "hold_ms": 0,
             *           "mode": "compressor",
             *           "ratio": 3,
             *           "release_ms": 250,
             *           "threshold_db": -20
             *         }
             *       ],
             *       "crossovers_hz": [
             *         100,
             *         400,
             *         1600,
             *         6400
             *       ],
             *       "enabled": false,
             *       "links": [
             *         false,
             *         false,
             *         false,
             *         false
             *       ],
             *       "overdrive_db": 0
             *     }
             */
            five_band: components["schemas"]["FiveBandSettings"];
            /**
             * @default {
             *       "enabled": false,
             *       "gate_lufs": -45,
             *       "max_gain_db": 6
             *     }
             */
            gated_agc: components["schemas"]["GatedAgcSettings"];
            /**
             * @default {
             *       "depth": 50,
             *       "enabled": false,
             *       "level": 50,
             *       "threshold_db": -40
             *     }
             */
            stereo_expander: components["schemas"]["StereoExpanderSettings"];
        };
        /**
         * @description A kind of album, from its MusicBrainz release group types: what a
         *     search looks on and what its results show.
         * @enum {string}
         */
        AlbumKind: "studio" | "live" | "compilation" | "single" | "other";
        AnalysisQueueStatus: {
            /** Format: int64 */
            failed: number;
            /** Format: int64 */
            pending: number;
            /** Format: int64 */
            running: number;
        };
        /**
         * @description Parameters of the import-time analysis (Gap Killer and crossfade point
         *     detection). Stored under the `analysis` settings name.
         *
         *     Levels are in dB **relative to the track's integrated loudness**, so the
         *     same thresholds work for quiet and loud masters. See `docs/analysis.md`.
         */
        AnalysisSettings: {
            /**
             * Format: int32
             * @description Bursts of sound this short, surrounded by silence, are ignored.
             * @default 10
             */
            blip_max_ms: number;
            /**
             * Format: double
             * @description Audio quieter than this at the end of a track is trimmed.
             * @default -24
             */
            end_threshold_db: number;
            /**
             * Format: int32
             * @description Longest distance between the crossfade point and the end of the track.
             * @default 2500
             */
            fade_max_ms: number;
            /**
             * Format: int32
             * @description Shortest distance between the crossfade point and the end of the track.
             * @default 150
             */
            fade_min_ms: number;
            /**
             * Format: double
             * @description The crossfade starts after the last moment the track is louder than this.
             * @default -15
             */
            fade_trigger_db: number;
            /**
             * Format: int32
             * @description Silence longer than this inside a track ends the track there.
             * @default 15000
             */
            max_internal_silence_ms: number;
            /**
             * Format: double
             * @description Absolute ceiling (dBFS) for what counts as silence: quiet but audible
             *     passages above it are never trimmed, whatever the track's loudness.
             * @default -50
             */
            silence_ceiling_dbfs: number;
            /**
             * Format: double
             * @description Audio quieter than this at the start of a track is trimmed.
             * @default -20
             */
            start_threshold_db: number;
        };
        ApiToken: {
            /** Format: int64 */
            created_at_unix_ms: number;
            /** Format: int64 */
            expires_at_unix_ms?: number | null;
            /** Format: int64 */
            id: number;
            /** Format: int64 */
            last_used_at_unix_ms?: number | null;
            name: string;
        };
        Artist: {
            /** Format: int64 */
            id: number;
            musicbrainz_id?: string | null;
            name: string;
            names: components["schemas"]["ArtistName"][];
            plays?: components["schemas"]["Plays"] | null;
            /** @description Separation treats these as the same artist. */
            similar: components["schemas"]["ArtistRef"][];
            /** Format: int64 */
            tracks: number;
        };
        ArtistName: {
            /** @description Moved to this artist by hand. */
            by_hand: boolean;
            /** Format: int64 */
            id: number;
            name: string;
        };
        ArtistPage: {
            artists: components["schemas"]["Artist"][];
            /** Format: int64 */
            total: number;
        };
        ArtistPatch: {
            /** @description `null` removes it. */
            musicbrainz_id?: string | null;
            /** @description The name shown. */
            name?: string | null;
        };
        ArtistRef: {
            /** Format: int64 */
            id: number;
            name: string;
        };
        ArtistSuggestion: {
            artist: components["schemas"]["ArtistRef"];
            /** Format: int64 */
            id: number;
            other: components["schemas"]["ArtistRef"];
            reason: string;
            /** @description `names` or `musicbrainz`. */
            source: string;
        };
        /** @description A fill built before an exact time, as the attempts page shows it. */
        Attempt: {
            /**
             * Format: int32
             * @description Its batch of 10, from 1; 0 for the fill kept, played again.
             */
            batch: number;
            ending: components["schemas"]["AttemptEnding"];
            /**
             * Format: int32
             * @description From 1, in the order built.
             */
            number: number;
            /**
             * @description The fill kept by an earlier pick, played again: it competes with
             *     the new ones.
             */
            previous?: boolean;
            /**
             * Format: int32
             * @description Its rank among the calculation's attempts, from 1 (the best).
             */
            rank: number;
            search?: components["schemas"]["SearchStats"] | null;
            /** @description Its seed: the same seed builds the same fill. */
            seed: string;
            tracks: components["schemas"]["AttemptTrack"][];
        };
        /** @description How an attempt meets the exact time: the criteria fills are ranked by. */
        AttemptEnding: {
            /**
             * Format: int64
             * @description Ages of the tracks' last plays, added up (30 days at most each).
             */
            age_ms: number;
            /** @description They end after the cut: the last one is faded out. */
            faded: boolean;
            /** Format: int32 */
            filling_ms: number;
            in_window: boolean;
            /**
             * Format: int64
             * @description Where the tracks before the exact slot end, from the exact time;
             *     negative when early. Missing when the fill did not reach it.
             */
            offset_ms?: number | null;
            /** Format: int32 */
            relaxed_steps: number;
        };
        /** @description A track of an attempt, from the end of the queue to the exact slot. */
        AttemptTrack: {
            category_id?: components["schemas"]["u64"] | null;
            chosen: components["schemas"]["Chosen"];
            /**
             * Format: int32
             * @description A medley: hooks left out (0: whole), and the parts left out by
             *     their position in it.
             */
            hooks_left_out?: number;
            /**
             * Format: int32
             * @description From its start to the next track's (its mix point).
             */
            next_ms: number;
            parts_left_out?: number[];
            /**
             * Format: int32
             * @description Its pick in the fill, from 0: a linked slot's two tracks share one.
             */
            pick: number;
            /**
             * Format: int32
             * @description Its clock slot, from 0; missing for a gap fill or without a clock.
             */
            slot?: number | null;
            /**
             * Format: int64
             * @description Its planned start (Unix ms).
             */
            start_unix_ms: number;
            /**
             * Format: int32
             * @description Relaxation step of its pick, 0 (none) to 12.
             */
            step: number;
            track_id: components["schemas"]["u64"];
        };
        /**
         * @description The audience figures of a period. Those from sessions are missing
         *     without listener lists.
         */
        Audience: {
            /**
             * Format: double
             * @description Average quarter-hour audience: listeners heard 5 minutes or more in
             *     a clock quarter-hour, on average over the quarter-hours measured.
             */
            aqh?: number | null;
            /**
             * Format: double
             * @description Average time spent listening: TTSL over the sessions, in seconds.
             */
            atsl_s?: number | null;
            /**
             * Format: double
             * @description Distinct listeners per day, on average over the days measured.
             */
            cume?: number | null;
            /**
             * Format: int32
             * @description Days with a minute measured.
             */
            days: number;
            /** @description First day (`YYYY-MM-DD`, station time). */
            from: string;
            /**
             * Format: int32
             * @description Distinct listeners of each day, added up.
             */
            listener_days?: number | null;
            /** Format: double */
            median_session_s?: number | null;
            /**
             * Format: int32
             * @description The most listeners at once.
             */
            peak?: number | null;
            /**
             * Format: int64
             * @description The (first) minute of the peak.
             */
            peak_at_unix_ms?: number | null;
            session_lengths?: components["schemas"]["SessionLengths"] | null;
            /**
             * Format: int32
             * @description Sessions of at least 5 s.
             */
            sessions?: number | null;
            /** @description Last day, included. */
            to: string;
            /**
             * Format: double
             * @description Total time spent listening: the sessions added up, in hours.
             */
            ttsl_hours?: number | null;
        };
        /** @description The figures of a period and of the period of the same length before. */
        AudienceComparison: {
            current: components["schemas"]["Audience"];
            previous: components["schemas"]["Audience"];
        };
        BTreeMap: {
            [key: string]: null | string;
        };
        /**
         * @description Which key opens an encrypted backup.
         * @enum {string}
         */
        BackupKey: "current" | "earlier" | "unknown";
        /** @description The `backups` settings. */
        BackupSettings: {
            /**
             * @description A database dump with each backup.
             * @default true
             */
            database: boolean;
            /**
             * @description The daily backup.
             * @default true
             */
            enabled: boolean;
            /**
             * Format: int32
             * @description Daily backups kept: 1 to 90.
             * @default 7
             */
            keep_days: number;
            /**
             * @description `HH:MM`, in the first station's time zone.
             * @default 03:30
             */
            time: string;
        };
        /** @description What the banners say about backups, for the admin asking. */
        BackupState: {
            /** @description This admin's key check is due. */
            check_due: boolean;
            /** @description Backups that fail their checksums. */
            damaged: number;
            encryption: components["schemas"]["KeyState"];
            /** @description The last test failed, or none passed for 30 days. */
            test_due: boolean;
        };
        /** @description A backup in the folder. */
        BackupView: {
            /**
             * Format: int64
             * @description Bytes.
             */
            config_size: number;
            /** Format: int64 */
            created_at_unix_ms: number;
            /**
             * @description What fails its checksums, at the last check: a file missing, cut
             *     short or changed.
             */
            damaged?: string | null;
            /** @description Why the dump failed. */
            database_error?: string | null;
            /**
             * Format: int64
             * @description Bytes; missing without a dump.
             */
            database_size?: number | null;
            /** @description Its files are encrypted. */
            encrypted: boolean;
            key?: components["schemas"]["BackupKey"] | null;
            kind: components["schemas"]["Kind"];
            /** @description Its time and kind: `2026-11-03T03-30-00Z-daily`. */
            name: string;
            /**
             * @description The public key of that key, `age1…`, when it is known: the key typed
             *     for it must match.
             */
            recipient?: string | null;
        };
        /** @enum {string} */
        BandMode: "compressor" | "expander" | "limiter";
        /** @description One band of the 5-band or the dual-band processor. */
        BandSettings: {
            /**
             * Format: float
             * @description 0.5 to 200 ms.
             * @default 20
             */
            attack_ms: number;
            /**
             * Format: float
             * @description After the dynamics, −12 to +12 dB.
             * @default 0
             */
            gain_db: number;
            /**
             * Format: float
             * @description 0 to 500 ms.
             * @default 0
             */
            hold_ms: number;
            /** @default compressor */
            mode: components["schemas"]["BandMode"];
            /**
             * Format: float
             * @description 1 to 20 (ignored by the limiter).
             * @default 3
             */
            ratio: number;
            /**
             * Format: float
             * @description 10 to 2,000 ms.
             * @default 250
             */
            release_ms: number;
            /**
             * Format: float
             * @description −60 to 0 dBFS.
             * @default -20
             */
            threshold_db: number;
        };
        /** @description The bass EQ: one shelf or peak. */
        BassEqSettings: {
            /** @default false */
            enabled: boolean;
            /**
             * Format: float
             * @description 40 to 250 Hz.
             * @default 100
             */
            frequency_hz: number;
            /**
             * Format: float
             * @description −12 to +12 dB.
             * @default 0
             */
            gain_db: number;
            /** @default shelf */
            shape: components["schemas"]["BassShape"];
        };
        /** @enum {string} */
        BassShape: "shelf" | "peak";
        Batch: {
            /** Format: int64 */
            created_at_unix_ms: number;
            /**
             * Format: int64
             * @description Files moved or re-tagged.
             */
            files: number;
            /**
             * Format: int64
             * @description `None` while it runs, or when it was interrupted.
             */
            finished_at_unix_ms?: number | null;
            /** Format: int64 */
            id: number;
            kind: components["schemas"]["BatchKind"];
            /**
             * Format: int64
             * @description For an undo, the batch it undoes.
             */
            undoes?: number | null;
            /**
             * Format: int64
             * @description The undo of this batch.
             */
            undone_by?: number | null;
        };
        /** @enum {string} */
        BatchKind: "import" | "organize" | "undo" | "review" | "edit" | "delete" | "purge" | "replace";
        /** @description What a batch of file operations did. */
        BatchReport: {
            /** Format: int64 */
            batch_id: number;
            /** Format: int64 */
            done: number;
            /** @description Operations not done, with the reason. */
            skipped: components["schemas"]["SkippedFile"][];
            /**
             * Format: int64
             * @description Files that needed no change (their tags already had the values).
             */
            unchanged?: number;
        };
        Blocked: {
            /**
             * Format: int32
             * @description By the rules across stations (and by none of the station's own).
             */
            across?: number;
            /** Format: int32 */
            album: number;
            /** Format: int32 */
            artist: number;
            /**
             * Format: int32
             * @description By daypart separation. Missing in picks logged before it.
             */
            daypart?: number;
            /**
             * Format: int32
             * @description By the same daypart on the following days (and not by daypart
             *     separation). Missing in picks logged before it.
             */
            daypart_days?: number;
            /** Format: int32 */
            title: number;
            /** Format: int32 */
            track: number;
        };
        /** @description The shares of a period by country, device or player. */
        Breakdown: {
            /**
             * @description The GeoIP country database's type when countries are on (a
             *     database by DB-IP asks to be credited), `null` otherwise.
             */
            geoip?: string | null;
            /** @description The most listened first, then *Unknown* and *Other*. */
            groups: components["schemas"]["Share"][];
        };
        Buffer: {
            /**
             * Format: int64
             * @description Free space on the buffer folder's disk.
             */
            free_bytes?: number | null;
            /** @description Groups with files still to import or discard, newest first. */
            groups: components["schemas"]["StagedGroup"][];
            /** Format: int64 */
            max_upload_bytes: number;
            /**
             * Format: int64
             * @description Uploads are refused below this much free space.
             */
            min_free_bytes: number;
        };
        /**
         * @description An artist per week, from Monday to Sunday, or per day.
         * @enum {string}
         */
        By: "week" | "day";
        /** @description A calculation with its attempts. */
        CalculationDetail: components["schemas"]["CalculationSummary"] & {
            /**
             * @description Its attempts, best first; none for a pick that followed the fill
             *     kept (see `follows_id`).
             */
            attempts: components["schemas"]["Attempt"][];
            /**
             * @description Its attempts landing in the window can be chosen by hand: it is the
             *     latest of the upcoming exact time, and the queue follows it.
             */
            can_choose: boolean;
            categories: components["schemas"]["CategoryLabel"][];
            clock_name?: string | null;
            /** Format: int64 */
            exact_at_unix_ms: number;
            /** Format: int32 */
            exact_slot: number;
            /**
             * Format: int64
             * @description Where the fills start: the end of the queue (Unix ms).
             */
            from_unix_ms: number;
            /** @description The latest calculation of its exact time (followed picks aside). */
            latest: boolean;
            mode: components["schemas"]["ExactMode"];
            /** @description The tracks and categories of the attempts. */
            tracks: components["schemas"]["TrackLabel"][];
            /** Format: int64 */
            window_cut_unix_ms: number;
            /** Format: int64 */
            window_from_unix_ms: number;
        };
        /** @description A calculation, in the list of an exact time's. */
        CalculationSummary: {
            /** Format: int32 */
            batches: number;
            /** @description The fill followed was chosen by hand. */
            by_hand: boolean;
            chosen?: components["schemas"]["ChosenAttempt"] | null;
            /** Format: int64 */
            computed_at_unix_ms: number;
            /** Format: int32 */
            duration_ms: number;
            /** @description How the fill kept (or followed) ends. */
            ending: components["schemas"]["AttemptEnding"];
            /**
             * Format: int32
             * @description New fills built, in batches of 10, and why building stopped.
             */
            fills: number;
            /**
             * Format: int64
             * @description The calculation a followed pick follows.
             */
            follows_id?: number | null;
            /** Format: int64 */
            id: number;
            /**
             * Format: int32
             * @description The attempt kept, by its number.
             */
            kept?: number | null;
            stop: components["schemas"]["Stop"];
            trigger: components["schemas"]["Trigger"];
        };
        /** @description An album whose search was unsure. */
        CandidateAlbum: {
            album?: string | null;
            album_key: string;
            artist?: string | null;
            /** @description Best first. */
            candidates: components["schemas"]["CoverCandidate"][];
            /**
             * Format: int64
             * @description One of its tracks.
             */
            track_id: number;
            /**
             * Format: int64
             * @description Its tracks.
             */
            tracks: number;
        };
        CategoriesChange: {
            /**
             * @description Categories every selected track is put in (with this weight, also
             *     for tracks already in them).
             */
            add?: components["schemas"]["CategoryShare"][];
            /** @description Categories every selected track is taken out of. */
            remove?: number[];
            selection: components["schemas"]["TrackSelection"];
        };
        Category: {
            /** @description `#rrggbb`. */
            color?: string | null;
            /**
             * @description Liners, power intros, voice tracks: the FX player's picker opens on
             *     these categories. Clocks still call them like any other.
             */
            fx_player: boolean;
            /** Format: int64 */
            id: number;
            name: string;
            /**
             * @description Windows this category overrides; the others follow the rotation
             *     settings (clock slots can override them again).
             */
            separation: components["schemas"]["SeparationOverrides"];
            /** @description The stations it is used on, by ID. */
            station_ids: number[];
            /**
             * Format: int64
             * @description How long its tracks last together, in ms: what is played of each
             *     (cue-in to cue-out, overrides applied), or the file's length for a
             *     track not analyzed yet. Over the same tracks as `tracks`.
             */
            total_ms: number;
            /** Format: int64 */
            tracks: number;
            /**
             * Format: int64
             * @description What it holds (`GET /category-types`); none when unset.
             */
            type_id?: number | null;
            type_name?: string | null;
        };
        CategoryAssignment: {
            /** Format: int64 */
            category_id: number;
            /**
             * Format: double
             * @description Relative chance of being picked within the category, 1 by default.
             */
            weight?: number;
        };
        CategoryInput: {
            /** @description `#rrggbb`, or none. */
            color?: string | null;
            /** @description Not for the FX player by default. */
            fx_player?: boolean;
            name: string;
            /** @description None overridden by default. */
            separation?: components["schemas"]["SeparationOverrides"];
            /**
             * @description The stations it is used on, at least one: the station it is made on
             *     when left out on creation, kept when left out on a change.
             */
            station_ids?: number[] | null;
            /**
             * Format: int64
             * @description A category type; none by default.
             */
            type_id?: number | null;
        };
        /** @description A category of an attempt's tracks. */
        CategoryLabel: {
            color?: string | null;
            /** Format: int64 */
            id: number;
            name: string;
        };
        /** @description A category, as the decks and the queue show it. */
        CategoryRef: {
            /** @description `#rrggbb`. */
            color?: string | null;
            /** Format: int64 */
            id: number;
            name: string;
        };
        CategoryShare: {
            /** Format: int64 */
            category_id: number;
            /**
             * Format: double
             * @description Relative chance of being picked within the category, 1 by default.
             */
            weight?: number;
        };
        CategoryType: {
            /**
             * Format: int64
             * @description Categories of this type.
             */
            categories: number;
            /** Format: int64 */
            id: number;
            name: string;
            /**
             * @description Never two tracks of this type in a row: rotation passes a slot
             *     calling it over right after one.
             */
            no_two_in_a_row: boolean;
            /**
             * @description Its tracks play on the FX player over the next track's intro, ending
             *     where the vocals start, when that intro is long enough.
             */
            plays_over_intro: boolean;
            /**
             * @description Its tracks send metadata to the stream servers. Off (jingles, ads):
             *     the stream and the public now-playing keep the last song's, and
             *     webhooks send them only when they include the FX player.
             */
            sends_metadata: boolean;
        };
        CategoryTypeInput: {
            name: string;
            /** @description Kept as it is when missing (off for a new type). */
            no_two_in_a_row?: boolean | null;
            /** @description Kept as it is when missing (off for a new type). */
            plays_over_intro?: boolean | null;
            /** @description Kept as it is when missing (on for a new type). */
            sends_metadata?: boolean | null;
        };
        /** @description A day of a server's log. */
        CertificationDay: {
            /** @description `YYYY-MM-DD`, in the station's time zone. */
            day: string;
            gaps: components["schemas"]["GapView"][];
            /** Format: int64 */
            lines: number;
            /** Format: int64 */
            server_id: number;
            /** Format: int64 */
            sessions: number;
        };
        /** @description A delivery to a certification body, its secrets never sent back. */
        CertificationDelivery: {
            compression: components["schemas"]["DeliveryCompression"];
            /**
             * Format: int32
             * @description The day sent: 1 the day before, up to 7.
             */
            days_back: number;
            enabled: boolean;
            /** @description The file name's pattern (`{station}-{server}-{date}.{ext}`). */
            file_name: string;
            format: components["schemas"]["ExportFormat"];
            host: string;
            /** Format: int64 */
            id: number;
            last?: components["schemas"]["DeliveryRun"] | null;
            /** @description Only this mount; `null` for every mount. */
            mount?: string | null;
            /** @description The body it sends to. */
            name: string;
            password_set: boolean;
            /** Format: int32 */
            port: number;
            protocol: components["schemas"]["DeliveryProtocol"];
            /** @description Empty: the login's folder. */
            remote_dir: string;
            /** @description `HH:MM`, in the station's time zone. */
            send_at: string;
            /** Format: int64 */
            server_id: number;
            server_name: string;
            username: string;
        };
        CertificationDeliveryInput: {
            compression?: components["schemas"]["DeliveryCompression"] | null;
            /**
             * Format: int32
             * @description 1 (the day before, when left out) to 7.
             */
            days_back?: number | null;
            enabled?: boolean;
            file_name?: string | null;
            format?: components["schemas"]["ExportFormat"] | null;
            host: string;
            mount?: string | null;
            name: string;
            /** @description Left out, the stored one is kept; `null` removes it. */
            password?: string | null;
            /**
             * Format: int32
             * @description 21 when left out.
             */
            port?: number | null;
            protocol: components["schemas"]["DeliveryProtocol"];
            remote_dir?: string | null;
            /** @description `HH:MM`, `04:00` when left out. */
            send_at?: string | null;
            /** Format: int64 */
            server_id: number;
            username: string;
        };
        /** @description How long the access logs' lines are kept. */
        CertificationSettings: {
            /**
             * Format: int32
             * @description 1 to 25 months, 13 by default.
             * @default 13
             */
            retention_months: number;
        };
        /** @description dBFS, −120 for silence. */
        ChannelLevels: {
            /** Format: float */
            peak_left: number;
            /** Format: float */
            peak_right: number;
            /** Format: float */
            rms_left: number;
            /** Format: float */
            rms_right: number;
        };
        /** @description A top's chart. */
        Chart: {
            entries: components["schemas"]["ChartEntry"][];
            /** Format: int64 */
            from_unix_ms: number;
            /** @description Frozen and kept; else the chart as it stands now. */
            frozen: boolean;
            /** @description The day it is frozen: `2026-11-08`. */
            key: string;
            /** @description A show was built from it: it does not change any more. */
            locked: boolean;
            /**
             * Format: int64
             * @description The most played eligible track's plays.
             */
            max_plays: number;
            /** Format: int64 */
            min_votes: number;
            new_release?: components["schemas"]["NewRelease"] | null;
            /**
             * @description The tracks below the minimum votes, the best first (the live chart
             *     only).
             */
            not_enough_votes: components["schemas"]["NotRanked"][];
            /** Format: int32 */
            plays_percent: number;
            removed: components["schemas"]["Removed"][];
            /** @description The next ranks after the size (the live chart only). */
            runners_up: components["schemas"]["ChartEntry"][];
            /** Format: int32 */
            size: number;
            /**
             * Format: int64
             * @description When it is frozen.
             */
            to_unix_ms: number;
            /**
             * Format: int64
             * @description The votes on the eligible tracks over the period.
             */
            votes: number;
        };
        /** @description A rank of a chart. */
        ChartEntry: {
            artist?: string | null;
            /**
             * Format: int32
             * @description The top's charts it was in, this one included.
             */
            charts: number;
            /** Format: int64 */
            dislikes: number;
            /** Format: int64 */
            likes: number;
            movement: components["schemas"]["Movement"];
            /**
             * Format: int64
             * @description Its plays over the period, outside the tops' shows (for the Top 30's
             *     charts: its plays with votes).
             */
            plays: number;
            /**
             * Format: double
             * @description Its plays against the most played's, 0 to 1; `null` for the Top
             *     30's charts.
             */
            plays_share?: number | null;
            /**
             * Format: int32
             * @description Its rank in the top's previous chart.
             */
            previous_rank?: number | null;
            /** Format: int32 */
            rank: number;
            /**
             * Format: double
             * @description 0 to 1.
             */
            score: number;
            /**
             * Format: double
             * @description The share of likes, 0 to 1.
             */
            share: number;
            title?: string | null;
            /**
             * Format: int64
             * @description Missing once the track is deleted.
             */
            track_id?: number | null;
        };
        Checked: {
            /**
             * Format: int64
             * @description When this admin's next check is due.
             */
            next_check_unix_ms: number;
            /** @description The backup being tested with the key. */
            testing?: string | null;
        };
        ChoiceRequest: {
            /** @enum {string} */
            kind: "release";
            recording_id: string;
            release_id: string;
        } | {
            /** @enum {string} */
            kind: "own";
        } | {
            album?: string | null;
            artist: string;
            /** @enum {string} */
            kind: "search";
            /** @description The kinds of album to look on; none means studio albums. */
            kinds?: components["schemas"]["AlbumKind"][];
            title: string;
        };
        /**
         * @description How a track of an attempt was chosen.
         * @enum {string}
         */
        Chosen: "slot" | "fit_search" | "kept" | "filler" | "medley";
        /** @description An attempt chosen by hand, as kept with its calculation. */
        ChosenAttempt: {
            /** Format: int64 */
            at_unix_ms: number;
            /** Format: int32 */
            attempt: number;
            /** @description Missing once the user is deleted. */
            username?: string | null;
        };
        ClockInput: {
            /** @description Off by default: the clock starts over at each hour. */
            looping?: boolean;
            name: string;
            slots: components["schemas"]["ClockSlot"][];
        };
        ClockPreview: {
            /**
             * Format: int64
             * @description Expected length of the whole clock.
             */
            duration_ms: number;
            /**
             * Format: double
             * @description How many times the clock runs in an hour: more than 1 when it is
             *     shorter than the hour; under 1 for a looping clock longer than it.
             */
            runs_per_hour: number;
            slots: components["schemas"]["SlotPreview"][];
        };
        /** @description How a slot calls its category. */
        ClockSlot: {
            /** Format: int64 */
            category_id: number;
            /** @description Off, the slot skips the separation rules (restrictions still apply). */
            enforce_rules?: boolean;
            exact?: components["schemas"]["ExactTime"] | null;
            /**
             * @description Plays only if the next slot's track plays right after it (a jingle
             *     announcing it); the next slot of the last one is the first. A
             *     linked slot cannot be followed by another linked slot.
             */
            linked_to_next?: boolean;
            method?: components["schemas"]["Method"];
            /** @description Windows this slot overrides, over its category's. */
            separation?: components["schemas"]["SeparationOverrides"];
        };
        ClockStatus: {
            /**
             * Format: double
             * @description The kernel's estimate of the clock's error, in ms.
             */
            estimated_error_ms?: number | null;
            /**
             * Format: double
             * @description The offset the kernel is correcting, in ms.
             */
            offset_ms?: number | null;
            /** @description `None` where the kernel's state cannot be read (not Linux). */
            synchronized?: boolean | null;
            /**
             * @description Why the clock cannot be trusted, for people. `None` when it is fine
             *     or unknown.
             */
            warning?: string | null;
        };
        ClockView: {
            /** Format: int64 */
            id: number;
            /** @description Carries on from its last slot across hours instead of starting over. */
            looping: boolean;
            name: string;
            /**
             * Format: int64
             * @description Hours of the week it is scheduled at.
             */
            scheduled_hours: number;
            slots: components["schemas"]["ClockSlot"][];
        };
        /**
         * @description What the website shows outside the hours.
         * @enum {string}
         */
        Closed: "message" | "nothing";
        CodeRequest: {
            code: string;
        };
        /** @description A configuration value worth showing. */
        ConfigItem: components["schemas"]["ConfigValue"] & {
            /** @description The setting, as its environment variable. */
            name: string;
        };
        ConfigValue: {
            /** @enum {string} */
            kind: "text";
            /** @description A value that is not secret. */
            value: string;
        } | {
            /** @enum {string} */
            kind: "flag";
            /** @description A feature that is on or off. */
            value: boolean;
        } | {
            /** @enum {string} */
            kind: "secret";
            /** @description A secret: only whether it is set. */
            value: boolean;
        };
        Confirmed: {
            /** @description The backup taken with the new key. */
            backup?: string | null;
            /** @description Backups that were in clear, now encrypted. */
            encrypted: string[];
            key: components["schemas"]["KeyView"];
            /**
             * @description Backups left in clear: their files fail their checksums, or could
             *     not be written.
             */
            left_in_clear: string[];
        };
        CountersReset: {
            /**
             * Format: int64
             * @description Counters that were not at 10.
             */
            reset: number;
        };
        /** @description An image to fetch from an address. */
        CoverAddress: {
            /** @description `http` or `https`. */
            url: string;
        };
        /** @description A release proposed by an unsure search. */
        CoverCandidate: {
            artist?: string | null;
            country?: string | null;
            date?: string | null;
            /** Format: int64 */
            id: number;
            release_id: string;
            /**
             * Format: int32
             * @description MusicBrainz's, 0 to 100.
             */
            score: number;
            /** @description The release's front cover (250 px) on the Cover Art Archive. */
            thumbnail_url: string;
            title?: string | null;
        };
        /** @description Whether a cover is not safe for work. */
        CoverNsfw: {
            nsfw: boolean;
        };
        /** @enum {string} */
        CoverScope: "album" | "track";
        /** @enum {string} */
        CoverSource: "hand" | "embedded" | "file" | "cover_art_archive";
        /** @description What a Cover Art Archive lookup did. */
        CoversReport: {
            /**
             * Format: int64
             * @description Albums looked up.
             */
            albums: number;
            /**
             * Format: int64
             * @description Albums whose search was unsure: their candidates wait for review.
             */
            candidates: number;
            /**
             * Format: int64
             * @description Lookups that failed (MusicBrainz or the Cover Art Archive unreachable).
             */
            failed: number;
            /**
             * Format: int64
             * @description Albums given a cover.
             */
            found: number;
            /** Format: int64 */
            not_found: number;
        };
        CreatedToken: {
            /** Format: int64 */
            id: number;
            name: string;
            /** @description Send it as `Authorization: Bearer <token>`. Shown only once. */
            token: string;
        };
        /** @description A new webhook, with its secret: the only time it is shown. */
        CreatedWebhook: {
            secret: string;
            webhook: components["schemas"]["WebhookView"];
        };
        /**
         * @description Where the next track starts.
         * @enum {string}
         */
        CrossfadeMode: "auto" | "fixed";
        /**
         * @description Per-track crossfade overrides (`track_overrides.crossfade`). Missing fields
         *     use the station settings. The fade-out, mode and fixed time apply to the
         *     transition out of the track; the fade-in to the transition into it.
         */
        CrossfadeOverrides: {
            /**
             * @description `false` plays the transition out of this track back to back, without
             *     overlap; `true` crossfades it at its own point whatever the two
             *     tracks' lengths (the first span of a shortened medley).
             * @default null
             */
            crossfade: boolean | null;
            /** @default null */
            fade_in: components["schemas"]["Fade"] | null;
            /** @default null */
            fade_out: components["schemas"]["Fade"] | null;
            /**
             * Format: int32
             * @default null
             */
            fixed_ms: number | null;
            /** @default null */
            mode: components["schemas"]["CrossfadeMode"] | null;
        };
        /**
         * @description Station-wide crossfade settings, modeled on SAM Broadcaster's
         *     "Cross-Fading" screen. Stored under `playout` in the `settings` table.
         */
        CrossfadeSettings: {
            /**
             * @description Fade-in of the incoming track.
             * @default {
             *       "curve": "linear",
             *       "enabled": false,
             *       "level_pct": 0,
             *       "time_ms": 1000
             *     }
             */
            fade_in: components["schemas"]["Fade"];
            /**
             * @description Fade-out of the outgoing track, from the moment the next one starts.
             * @default {
             *       "curve": "linear",
             *       "enabled": true,
             *       "level_pct": 0,
             *       "time_ms": 2500
             *     }
             */
            fade_out: components["schemas"]["Fade"];
            /**
             * Format: int32
             * @description With [`CrossfadeMode::Fixed`], how long before the cue-out the next track starts.
             * @default 2000
             */
            fixed_ms: number;
            /**
             * Format: int32
             * @description Tracks this long or shorter (jingles, IDs) are never crossfaded: they
             *     start right after the previous track and the next starts right after them.
             * @default 20000
             */
            min_track_ms: number;
            /** @default auto */
            mode: components["schemas"]["CrossfadeMode"];
            /**
             * Format: int32
             * @description Fade-out of the current track when it is skipped.
             * @default 1000
             */
            skip_fade_ms: number;
        };
        Database: {
            /**
             * Format: int64
             * @description Database migrations applied.
             */
            migrations?: number | null;
            /** @description `SELECT VERSION()`, e.g. `12.3.1-MariaDB`. */
            version?: string | null;
        };
        Day: {
            artist?: string | null;
            /** Format: int64 */
            artist_id?: number | null;
            date: string;
            times: components["schemas"]["DayTime"][];
        };
        DayTime: {
            /** Format: int64 */
            at_unix_ms: number;
            jingle?: components["schemas"]["DayTrack"] | null;
            /** @description Why it was passed over, or plays nothing. */
            reason?: string | null;
            /** Format: int64 */
            started_at_unix_ms?: number | null;
            status: components["schemas"]["TimeStatus"];
            track?: components["schemas"]["DayTrack"] | null;
        };
        DayTrack: {
            artist?: string | null;
            /** Format: int64 */
            length_ms?: number | null;
            title?: string | null;
            /** Format: int64 */
            track_id: number;
        };
        /**
         * @description Where a daypart value comes from: the slot's category, or the track's
         *     own, which replaces it.
         * @enum {string}
         */
        DaypartFrom: "category" | "track";
        /** @description The dayparts at a pick, for the rotation log. */
        DaypartLog: {
            /**
             * Format: int32
             * @description The station's division of the day: 4 or 6 dayparts.
             */
            count: number;
            /**
             * Format: int32
             * @description The pick's daypart, from 0 (A).
             */
            daypart: number;
            /**
             * Format: int32
             * @description The days the same daypart is kept out on after a play, before
             *     relaxation: the track's own, else the slot's category's
             *     (`days_from`); `windows.daypart_days` is the one applied. Missing
             *     in picks logged before it.
             */
            days?: number;
            /** @description Whose `days` they are. */
            days_from?: components["schemas"]["DaypartFrom"];
            /**
             * Format: int32
             * @description The daypart the picked track last played in, from 0; missing if
             *     never.
             */
            last_daypart?: number | null;
            /**
             * Format: int32
             * @description The daypart separation of the picked track, before relaxation: its
             *     own, else the slot's category's (`separation_from`);
             *     `windows.dayparts` is the one applied.
             */
            separation: number;
            /**
             * @description Whose `separation` it is. Missing in picks logged before tracks had
             *     their own: the category's.
             */
            separation_from?: components["schemas"]["DaypartFrom"];
        };
        /** @description One deck EQ. Flat and bypassed by default. */
        DeckEq: {
            /** @default false */
            enabled: boolean;
            /**
             * @description Gain of each band in dB, from 60 Hz up, −12 to +12.
             * @default [
             *       0,
             *       0,
             *       0,
             *       0,
             *       0,
             *       0,
             *       0,
             *       0,
             *       0,
             *       0
             *     ]
             */
            gains_db: number[];
        };
        /** @enum {string} */
        DeckName: "a" | "b" | "fx";
        DeckPosition: {
            deck: components["schemas"]["DeckName"];
            /** Format: int64 */
            length_ms: number;
            /** Format: int64 */
            position_ms: number;
        };
        DeckState: {
            deck: components["schemas"]["DeckName"];
            entry?: components["schemas"]["QueueEntry"] | null;
            /** Format: int64 */
            length_ms: number;
            /** @description The track listeners hear as "now playing". */
            on_air: boolean;
            /**
             * Format: int64
             * @description From the cue-in.
             */
            position_ms: number;
        };
        /**
         * @description The time on the decks: what it shows, in that order.
         * @enum {string}
         */
        DeckTime: "elapsed" | "elapsed_total" | "elapsed_remaining" | "elapsed_remaining_total" | "elapsed_total_remaining" | "remaining" | "remaining_total";
        /** @description A request, for operators. */
        Dedication: {
            artist?: string | null;
            /** @description While it waits: what the rules say about it now. */
            checks: components["schemas"]["DedicationCheck"][];
            /** Format: int64 */
            decided_at_unix_ms?: number | null;
            /** @description Who accepted or refused it. */
            decided_by?: string | null;
            from: string;
            /** Format: int64 */
            id: number;
            message: string;
            /** Format: int64 */
            planned_at_unix_ms?: number | null;
            /** Format: int64 */
            play_id?: number | null;
            /** Format: int64 */
            played_at_unix_ms?: number | null;
            reason?: components["schemas"]["DedicationReason"] | null;
            status: components["schemas"]["DedicationStatus"];
            /** Format: int64 */
            submitted_at_unix_ms: number;
            title?: string | null;
            to: string;
            /** Format: int64 */
            track_id?: number | null;
        };
        DedicationCheck: {
            /**
             * Format: int64
             * @description When the track queued already plays.
             */
            at_unix_ms?: number | null;
            /** @description It cannot be accepted: a restriction forbids it, or it cannot play. */
            blocking: boolean;
            kind: components["schemas"]["DedicationCheckKind"];
            /**
             * Format: int64
             * @description How long ago it played (the separation rules).
             */
            minutes_ago?: number | null;
            /** Format: int64 */
            restriction_id?: number | null;
            /**
             * Format: int32
             * @description The rule's window.
             */
            separation_min?: number | null;
        };
        /**
         * @description What the rules say about a waiting request now.
         * @enum {string}
         */
        DedicationCheckKind: "rules_kept" | "artist_played" | "title_played" | "track_played" | "in_queue" | "restriction" | "unplayable";
        /** @description The counts of the range's requests. */
        DedicationCounts: {
            /** Format: int64 */
            accepted: number;
            /** Format: int64 */
            pending: number;
            /** Format: int64 */
            played: number;
            /** Format: int64 */
            received: number;
            /** Format: int64 */
            refused: number;
        };
        /** @description What a listener sends. */
        DedicationFields: {
            from: string;
            message?: string | null;
            to: string;
            /** Format: int64 */
            track_id: number;
        };
        DedicationList: {
            /** Format: int64 */
            closes_at_unix_ms?: number | null;
            counts: components["schemas"]["DedicationCounts"];
            dedications: components["schemas"]["Dedication"][];
            /** Format: int32 */
            max_per_range: number;
            on_air?: components["schemas"]["OnAirDedication"] | null;
            /** Format: int64 */
            opens_at_unix_ms?: number | null;
        };
        /**
         * @description Where an accepted request goes in the queue.
         * @enum {string}
         */
        DedicationPlace: "next" | "hour" | "best";
        /**
         * @description Why a request was refused, or did not play.
         * @enum {string}
         */
        DedicationReason: "just_played" | "unavailable" | "inappropriate" | "closed" | "removed";
        /**
         * @description A station's dedication settings (`station_settings`, `dedications`). Its
         *     hours, website and notifications are its show settings.
         */
        DedicationSettings: {
            /**
             * @description The categories whose tracks can be requested; none: the station's
             *     music.
             * @default []
             */
            category_ids: number[];
            /**
             * Format: int32
             * @description Requests per opening range, every listener together, 1 to 1000.
             * @default 30
             */
            max_per_range: number;
            /**
             * Format: int32
             * @description Characters of a message at most, 20 to 500.
             * @default 140
             */
            message_max: number;
            /**
             * Format: int32
             * @description Requests per device per opening range, 1 to 10.
             * @default 1
             */
            per_device: number;
            /**
             * Format: int32
             * @description Days requests are kept, 1 to 365.
             * @default 30
             */
            retention_days: number;
        };
        /**
         * @description Where a request stands.
         * @enum {string}
         */
        DedicationStatus: "pending" | "accepted" | "played" | "refused";
        /** @description How much a deleted day held. */
        DeletedDay: {
            /** Format: int64 */
            gaps: number;
            /** Format: int64 */
            lines: number;
        };
        /** @description An attempt to send a day. */
        DeliveryAttempt: {
            /** Format: int64 */
            at_unix_ms: number;
            /** Format: int64 */
            bytes?: number | null;
            error?: string | null;
            file_name?: string | null;
            ok: boolean;
        };
        /** @enum {string} */
        DeliveryCompression: "none" | "gzip";
        /** @enum {string} */
        DeliveryProtocol: "ftps";
        /** @description A day sent, at its time or by *Send now*. */
        DeliveryRun: {
            /** @description Oldest first. */
            attempts: components["schemas"]["DeliveryAttempt"][];
            /** Format: int64 */
            bytes?: number | null;
            /** Format: int64 */
            created_at_unix_ms: number;
            /** @description `YYYY-MM-DD`, in the station's time zone. */
            day: string;
            /** @description The last attempt's error. */
            error?: string | null;
            file_name?: string | null;
            /** Format: int64 */
            finished_at_unix_ms?: number | null;
            /** @description The day's gaps, ISO 8601 intervals in UTC: the day was sent with them. */
            gaps: string[];
            /** Format: int64 */
            id: number;
            /** @description Sent by *Send now*, not at its time. */
            manual: boolean;
            /**
             * Format: int64
             * @description While pending: when the next attempt is.
             */
            next_attempt_unix_ms?: number | null;
            state: components["schemas"]["DeliveryRunState"];
        };
        /** @enum {string} */
        DeliveryRunState: "pending" | "sending" | "delivered" | "failed";
        /** @enum {string} */
        DeliveryStatus: "pending" | "delivered" | "failed";
        DeliverySummary: {
            /** Format: int64 */
            created_at_unix_ms: number;
            /** Format: int32 */
            last_status_code?: number | null;
            status: components["schemas"]["DeliveryStatus"];
        };
        /** @description What *Test connection* found. */
        DeliveryTest: {
            error?: string | null;
            ok: boolean;
        };
        DeliveryView: {
            /** Format: int32 */
            attempts: number;
            /** @description What was sent. */
            body: string;
            /** Format: int64 */
            created_at_unix_ms: number;
            /** Format: int64 */
            delivered_at_unix_ms?: number | null;
            event: components["schemas"]["WebhookEvent"];
            /** Format: int64 */
            id: number;
            /** Format: int64 */
            last_attempt_at_unix_ms?: number | null;
            /** @description Why the last attempt failed. */
            last_error?: string | null;
            /** @description The start of the receiver's last answer. */
            last_response?: string | null;
            /**
             * Format: int32
             * @description The receiver's HTTP status.
             */
            last_status_code?: number | null;
            /**
             * Format: int64
             * @description While pending.
             */
            next_attempt_at_unix_ms?: number | null;
            status: components["schemas"]["DeliveryStatus"];
            /** Format: int64 */
            webhook_id: number;
        };
        Dependencies: {
            database: components["schemas"]["Database"];
            /**
             * @description The first line of `ffmpeg -version` of an engine with the external
             *     encoder; missing when the built-in encoders are used.
             */
            ffmpeg?: string | null;
        };
        /**
         * @description The station details an output sends instead of the station's: a field
         *     left out follows the station's; an empty text sends none.
         */
        DetailOverrides: {
            description?: string | null;
            genre?: string | null;
            name?: string | null;
            public?: boolean | null;
            url?: string | null;
        };
        /** @description What a MusicBrainz details lookup did. */
        DetailsReport: {
            /**
             * Format: int64
             * @description Artists looked up for their Wikidata item (one request each).
             */
            artists?: number;
            /**
             * Format: int64
             * @description Lookups that failed (tried again next time).
             */
            failed: number;
            /**
             * Format: int64
             * @description Releases looked up (one request each).
             */
            releases: number;
            /**
             * Format: int64
             * @description Tracks whose details were saved.
             */
            tracks: number;
        };
        DetailsRequest: {
            /**
             * @description Look up every identified track again, not only those never looked up.
             * @default false
             */
            all: boolean;
        };
        /** @description A device's last vote. */
        DeviceVote: {
            /** @description The gateway's hash of the device. */
            device: string;
            fields: components["schemas"]["LikeFields"];
        };
        Discarded: {
            /**
             * Format: int64
             * @description Files removed from the buffer zone.
             */
            discarded: number;
        };
        /**
         * @description A draw depth: where it starts and how far it widens, in percent of the
         *     tracks the restrictions allow.
         */
        DrawDepth: {
            /**
             * Format: int32
             * @description 1 to 100, not below the start.
             * @default 50
             */
            max_pct: number;
            /**
             * Format: int32
             * @description 1 to 100.
             * @default 20
             */
            start_pct: number;
        };
        /** @description The draw a pick was made in. */
        DrawLog: {
            /**
             * @description Of them, held back by each rule at the pick's step (the first rule
             *     that applies counts).
             */
            blocked: components["schemas"]["Blocked"];
            /** Format: int32 */
            max_pct: number;
            /**
             * Format: int32
             * @description The depth the pick was drawn at, in percent.
             */
            pct: number;
            /**
             * Format: int32
             * @description The depth the slot starts at and its maximum.
             */
            start_pct: number;
            /**
             * Format: int32
             * @description Tracks in the draw at that depth.
             */
            tracks: number;
        };
        /** @description The dual-band processor. */
        DualBandSettings: {
            /**
             * @description Low, then high.
             * @default [
             *       {
             *         "attack_ms": 20,
             *         "gain_db": 0,
             *         "hold_ms": 0,
             *         "mode": "compressor",
             *         "ratio": 3,
             *         "release_ms": 250,
             *         "threshold_db": -20
             *       },
             *       {
             *         "attack_ms": 20,
             *         "gain_db": 0,
             *         "hold_ms": 0,
             *         "mode": "compressor",
             *         "ratio": 3,
             *         "release_ms": 250,
             *         "threshold_db": -20
             *       }
             *     ]
             */
            bands: components["schemas"]["BandSettings"][];
            /**
             * Format: float
             * @description 60 to 2,000 Hz.
             * @default 200
             */
            crossover_hz: number;
            /** @default false */
            enabled: boolean;
            /** @default false */
            link: boolean;
        };
        EarlierKey: {
            recipient: string;
            set_by: string;
            /** Format: int64 */
            since_unix_ms: number;
            /** Format: int64 */
            until_unix_ms: number;
        };
        /** @description How the engine will play the track: analysis and overrides combined. */
        EffectivePlayout: {
            /** Format: int32 */
            cue_in_ms: number;
            /** Format: int32 */
            cue_out_ms: number;
            /**
             * Format: double
             * @description Loudness normalization gain with the current playout settings.
             */
            gain_db: number;
            /** Format: int32 */
            mix_point_ms?: number | null;
        };
        EnabledChange: {
            /**
             * @description Off: the tracks do not play at all (rotation, clocks, medleys,
             *     queued by hand), and leave the queue.
             */
            enabled: boolean;
            /**
             * Format: int32
             * @description When enabling: the play ratio of every selected track, in tenths, 1
             *     to 10. Missing: each keeps its own.
             */
            play_ratio?: number | null;
            /** @description Puts their play ratio counters back to 10 on every station. */
            reset_counters?: boolean;
            selection: components["schemas"]["TrackSelection"];
            /**
             * Format: int64
             * @description Disables or enables them on this station only: `play_ratio` is
             *     their ratio there, and `reset_counters` resets their counter there.
             *     Operators and admins of the station.
             */
            station_id?: number | null;
        };
        /** @enum {string} */
        EncoderKind: "mp3" | "aac" | "opus" | "vorbis" | "external_ffmpeg";
        EncoderProfileInput: {
            /** Format: int32 */
            bitrate_kbps?: number | null;
            /** Format: int32 */
            channels: number;
            encoder: components["schemas"]["EncoderKind"];
            name: string;
            options?: Record<string, never>;
            /** Format: int32 */
            sample_rate: number;
        };
        EncoderProfileView: {
            /** Format: int32 */
            bitrate_kbps?: number | null;
            /** Format: int32 */
            channels: number;
            encoder: components["schemas"]["EncoderKind"];
            /** Format: int64 */
            id: number;
            name: string;
            /** @description Encoder-specific options, e.g. MP3: `{"mode": "cbr", "quality": 3}`. */
            options: Record<string, never>;
            /**
             * Format: int32
             * @description Outputs using this profile.
             */
            outputs: number;
            /** Format: int32 */
            sample_rate: number;
        };
        /** @enum {string} */
        EndReason: "finished" | "skipped" | "stopped" | "replaced";
        /** @description Whether the engine is reachable and runs the stored configuration. */
        EngineStatus: {
            /** @description Playout settings and outputs. */
            config: components["schemas"]["SyncStatus"];
            connected: boolean;
            /** Format: int64 */
            started_at_unix_ms?: number | null;
        };
        EnqueueRequest: {
            /**
             * Format: int32
             * @description Where among the waiting tracks, 0 being next. At the end when missing.
             */
            position?: number | null;
            /** @description Library tracks, played in this order. */
            track_ids: number[];
        };
        EnqueueResponse: {
            entry_ids: number[];
        };
        EntryInput: {
            /** Format: int64 */
            artist_id: number;
        };
        EqPreset: {
            /** @description Gain of each band in dB, from 60 Hz up. */
            gains_db: number[];
            /** Format: int64 */
            id: number;
            name: string;
        };
        EqPresetInput: {
            /** @description Gain of each band in dB, from 60 Hz up, −12 to +12. */
            gains_db: number[];
            /** @description Unique, ignoring case. */
            name: string;
        };
        /** @description The two deck EQs. */
        EqSettings: {
            /**
             * @description The FX player.
             * @default {
             *       "enabled": false,
             *       "gains_db": [
             *         0,
             *         0,
             *         0,
             *         0,
             *         0,
             *         0,
             *         0,
             *         0,
             *         0,
             *         0
             *       ]
             *     }
             */
            fx: components["schemas"]["DeckEq"];
            /**
             * @description Decks A and B: they take turns, so they share one EQ.
             * @default {
             *       "enabled": false,
             *       "gains_db": [
             *         0,
             *         0,
             *         0,
             *         0,
             *         0,
             *         0,
             *         0,
             *         0,
             *         0,
             *         0
             *       ]
             *     }
             */
            music: components["schemas"]["DeckEq"];
        };
        Era: {
            /**
             * Format: int32
             * @description First year, open-ended when missing.
             */
            from_year?: number | null;
            name: string;
            /**
             * Format: int32
             * @description Last year, open-ended when missing.
             */
            to_year?: number | null;
        };
        /** @description Body of every error response. */
        ErrorBody: {
            /**
             * @description Machine-readable code: `invalid_request`, `unauthorized`, `forbidden`,
             *     `two_factor_required`, `not_found`, `module_off`, `conflict`, `invalid`, `too_many_requests`,
             *     `engine_unavailable` or `internal`.
             */
            error: string;
            /** @description For people. */
            message: string;
        };
        /** @description One notification event. */
        EventSettings: {
            enabled: boolean;
            /**
             * @description With `{name}`, `{link}`, `{end}`, `{next}` and the show's own
             *     placeholders.
             */
            message: string;
        };
        /** @description An exact slot's pick: its exact time, and how rotation met it. */
        ExactLog: {
            /** Format: int32 */
            after_s: number;
            /**
             * Format: int64
             * @description The exact time (Unix ms).
             */
            at_unix_ms: number;
            /**
             * Format: int32
             * @description The window, in seconds: in hard mode, the early tolerance (10)
             *     and 0.
             */
            before_s: number;
            /**
             * Format: int64
             * @description When the engine fades out what still plays and starts the slot: the
             *     exact time (hard) or the end of the window (soft).
             */
            cut_at_unix_ms: number;
            /** @description What plays before it is faded out at `cut_at_unix_ms`. */
            faded: boolean;
            /** @description The planned start is inside the window (the exact time in hard mode). */
            in_window: boolean;
            met: components["schemas"]["Met"];
            mode: components["schemas"]["ExactMode"];
            /**
             * Format: int64
             * @description Planned start minus the exact time; negative when early.
             */
            offset_ms: number;
        };
        /** @enum {string} */
        ExactMode: "hard" | "soft";
        /** @description A clock slot's exact time. */
        ExactTime: {
            /**
             * Format: int32
             * @description Soft: how late it may start; a track ending later is faded out then.
             */
            after_s?: number;
            /**
             * Format: int32
             * @description Seconds into the station hour, 0 to 3599.
             */
            at_s: number;
            /**
             * Format: int32
             * @description Soft: how early the slot may start, in seconds (0 to 300).
             */
            before_s?: number;
            /**
             * @description The exact time cuts a live DJ (ad breaks). Stored for M11: there is
             *     no live DJ yet.
             */
            cut_live?: boolean;
            /**
             * @description Soft: a gap before the window is filled with a station medley,
             *     shortened from its end when too long.
             */
            medley_fill?: boolean;
            mode?: components["schemas"]["ExactMode"];
        };
        /** @description An exact time of the day. */
        ExactTimeOfDay: {
            /** Format: int64 */
            at_unix_ms: number;
            /** @description Its calculations, in order. */
            calculations: components["schemas"]["CalculationSummary"][];
            /** @description Its clock and slot (from 0). */
            clock_name?: string | null;
            met?: components["schemas"]["ExactLog"] | null;
            mode: components["schemas"]["ExactMode"];
            /** @description Its slot is picked and queued, not played yet: `met` is the plan. */
            planned: boolean;
            /** Format: int32 */
            slot?: number | null;
            /** @description Not reached yet. */
            upcoming: boolean;
            /** Format: int64 */
            window_cut_unix_ms: number;
            /**
             * Format: int64
             * @description Its window (Unix ms): the earliest start, and the cut.
             */
            window_from_unix_ms: number;
        };
        /** @description The station's exact times of a day. */
        ExactTimesDay: {
            choice?: components["schemas"]["HandChoice"] | null;
            /** @description `2026-11-08`, in the station's time zone. */
            date: string;
            exact_times: components["schemas"]["ExactTimeOfDay"][];
            time_zone: string;
            today: string;
        };
        /** @description Why a track was picked: the rotation log. */
        Explanation: {
            /** @description Windows across stations applied at this step. */
            across?: components["schemas"]["AcrossWindows"];
            /**
             * Format: int64
             * @description When the track is planned to start (Unix ms).
             */
            at_unix_ms: number;
            /**
             * @description Tracks of the slot's category held back by each separation rule
             *     with the rules as configured (the first rule that applies counts).
             */
            blocked: components["schemas"]["Blocked"];
            /**
             * Format: int32
             * @description Tracks the method chose among.
             */
            candidates: number;
            category_id?: components["schemas"]["u64"] | null;
            category_name?: string | null;
            clock_id?: components["schemas"]["u64"] | null;
            clock_name?: string | null;
            /**
             * Format: int32
             * @description The picked track's play ratio counter when it was picked, 10 down
             *     to 1. Missing in picks logged before play ratios.
             */
            counter?: number | null;
            daypart?: components["schemas"]["DaypartLog"] | null;
            draw?: components["schemas"]["DrawLog"] | null;
            enforce_rules: boolean;
            exact?: components["schemas"]["ExactLog"] | null;
            fill?: components["schemas"]["FillLog"] | null;
            /**
             * @description Tracks offered before this one and held back by their play ratio,
             *     in the order they were offered.
             */
            held_by_ratio?: components["schemas"]["HeldByRatio"][];
            held_elsewhere?: components["schemas"]["HeldElsewhere"] | null;
            /**
             * Format: int64
             * @description When the picked track last played; missing if never.
             */
            last_played_unix_ms?: number | null;
            /**
             * @description The slot is linked to the next one: the next pick is that slot's
             *     track, picked with this one.
             */
            linked?: boolean;
            lookahead?: components["schemas"]["LookaheadLog"] | null;
            /** @description Applied: least recently played at step 10. */
            method: components["schemas"]["Method"];
            /**
             * @description The jingle queued in front of a new track
             *     (`docs/rotation.md#new-tracks-jingle`), linked to it.
             */
            new_track_jingle?: boolean;
            /**
             * Format: int32
             * @description Tracks in the slot's category.
             */
            pool: number;
            /**
             * Format: int32
             * @description The picked track's play ratio on the station, in tenths, as rotation
             *     used it: the station's own, else the track's default. Missing in
             *     picks logged before play ratios per station.
             */
            ratio?: number | null;
            /**
             * Format: int32
             * @description Of them, forbidden by restrictions.
             */
            restricted: number;
            schedule_id?: components["schemas"]["u64"] | null;
            schedule_name?: string | null;
            /**
             * Format: int64
             * @description A show's pick (its jingle or its track) for its time (Unix ms),
             *     outside the clock: the Featured artist's.
             */
            show_at_unix_ms?: number | null;
            /** @description Slots passed over because nothing could be picked, even relaxed. */
            skipped_slots: components["schemas"]["SkippedSlot"][];
            /**
             * Format: int32
             * @description Index of the slot in the clock, from 0.
             */
            slot?: number | null;
            slot_category_id?: components["schemas"]["u64"] | null;
            /**
             * Format: int32
             * @description Relaxation step, 0 (none) to 12.
             */
            step: number;
            step_description: string;
            /**
             * Format: double
             * @description Weight of the picked track in its category.
             */
            weight: number;
            /** @description Separation windows applied at this step. */
            windows: components["schemas"]["Windows"];
        };
        /** @enum {string} */
        ExportFormat: "raw" | "combined" | "csv" | "json";
        /** @description A factor set up. */
        FactorAdded: {
            /** @description The 10 recovery codes, shown once: when this is your first factor. */
            recovery_codes?: string[] | null;
        };
        /** @description One side of a crossfade. */
        Fade: {
            /** @default linear */
            curve: components["schemas"]["FadeCurve"];
            /** @default true */
            enabled: boolean;
            /**
             * Format: int32
             * @description Level the fade-out goes down to, or the fade-in starts from, in percent.
             * @default 0
             */
            level_pct: number;
            /**
             * Format: int32
             * @default 2500
             */
            time_ms: number;
        };
        /**
         * @description Shape of a fade.
         * @enum {string}
         */
        FadeCurve: "linear" | "s_curve" | "logarithmic" | "exponential";
        /** @description The show's own settings. */
        FeaturedSettings: {
            /** @default week */
            by: components["schemas"]["By"];
            /**
             * Format: int64
             * @description The jingle before the track, a category of the station; `None`:
             *     none.
             * @default null
             */
            jingle_category_id: number | null;
            /**
             * @description Of each hour of its hours: some of 0, 15, 30 and 45.
             * @default [
             *       0
             *     ]
             */
            minutes: number[];
            /**
             * Format: int32
             * @default 30
             */
            window_after_s: number;
            /**
             * Format: int32
             * @description How early and how late the jingle (or the track) may start, in
             *     seconds, 0 to 300.
             * @default 10
             */
            window_before_s: number;
        };
        FetchRequest: {
            /**
             * @description Shows the results as candidates even when one is sure, and looks up
             *     albums that have a cover too.
             */
            candidates?: boolean;
            selection?: components["schemas"]["TrackSelection"] | null;
        };
        FileSelection: {
            file_ids: number[];
        };
        /** @enum {string} */
        FillKind: "medley" | "filler";
        /** @description A pick filling the gap before an exact time, in the rotation log. */
        FillLog: {
            /**
             * Format: int64
             * @description The exact time (Unix ms).
             */
            exact_at_unix_ms: number;
            /**
             * Format: int32
             * @description Hooks left out of the medley (0: whole).
             */
            hooks_left_out?: number;
            kind: components["schemas"]["FillKind"];
            /**
             * Format: int32
             * @description How long it plays.
             */
            length_ms: number;
            /**
             * Format: int64
             * @description The medley's ID.
             */
            medley_id?: number | null;
            /** @description The parts left out, by their position in the medley from 0. */
            parts_left_out?: number[];
            /**
             * Format: int32
             * @description The exact slot it fills the gap before (index in its clock).
             */
            slot: number;
        };
        /** @enum {string} */
        FinalMode: "limiter" | "clipper";
        /** @description The final stage. */
        FinalStageSettings: {
            /**
             * Format: float
             * @description −6 to 0 dBFS.
             * @default -1
             */
            ceiling_db: number;
            /** @default true */
            enabled: boolean;
            /** @default limiter */
            mode: components["schemas"]["FinalMode"];
            /**
             * Format: float
             * @description The limiter's, 10 to 1,000 ms.
             * @default 100
             */
            release_ms: number;
        };
        /** @description The 5-band processor. */
        FiveBandSettings: {
            /**
             * @default [
             *       {
             *         "attack_ms": 20,
             *         "gain_db": 0,
             *         "hold_ms": 0,
             *         "mode": "compressor",
             *         "ratio": 3,
             *         "release_ms": 250,
             *         "threshold_db": -20
             *       },
             *       {
             *         "attack_ms": 20,
             *         "gain_db": 0,
             *         "hold_ms": 0,
             *         "mode": "compressor",
             *         "ratio": 3,
             *         "release_ms": 250,
             *         "threshold_db": -20
             *       },
             *       {
             *         "attack_ms": 20,
             *         "gain_db": 0,
             *         "hold_ms": 0,
             *         "mode": "compressor",
             *         "ratio": 3,
             *         "release_ms": 250,
             *         "threshold_db": -20
             *       },
             *       {
             *         "attack_ms": 20,
             *         "gain_db": 0,
             *         "hold_ms": 0,
             *         "mode": "compressor",
             *         "ratio": 3,
             *         "release_ms": 250,
             *         "threshold_db": -20
             *       },
             *       {
             *         "attack_ms": 20,
             *         "gain_db": 0,
             *         "hold_ms": 0,
             *         "mode": "compressor",
             *         "ratio": 3,
             *         "release_ms": 250,
             *         "threshold_db": -20
             *       }
             *     ]
             */
            bands: components["schemas"]["BandSettings"][];
            /**
             * @description Rising, at least a third of an octave apart, 40 to 16,000 Hz.
             * @default [
             *       100,
             *       400,
             *       1600,
             *       6400
             *     ]
             */
            crossovers_hz: number[];
            /** @default false */
            enabled: boolean;
            /**
             * @description `links[i]` links band `i` and band `i + 1`.
             * @default [
             *       false,
             *       false,
             *       false,
             *       false
             *     ]
             */
            links: boolean[];
            /**
             * Format: float
             * @description 0 to 12 dB.
             * @default 0
             */
            overdrive_db: number;
        };
        /** @description What keeps backups from being written. */
        FolderProblem: {
            /** @description The system's error (`Permission denied`, `No space left on device`…). */
            error: string;
            /** Format: int32 */
            gid: number;
            /** @description The folder is not the API's user's: `chown` fixes it. */
            permission_denied: boolean;
            /**
             * Format: int32
             * @description The user and group the API runs as: the backup folder must be
             *     theirs.
             */
            uid: number;
        };
        /** @description A request, as its follow link gives it to the listener. */
        Followed: {
            artist?: string | null;
            /** Format: int64 */
            decided_at_unix_ms?: number | null;
            /** @description The key of the follow link. */
            follow: string;
            from: string;
            message: string;
            /** Format: int64 */
            planned_at_unix_ms?: number | null;
            /** Format: int64 */
            played_at_unix_ms?: number | null;
            reason?: components["schemas"]["DedicationReason"] | null;
            status: components["schemas"]["DedicationStatus"];
            /** Format: int64 */
            submitted_at_unix_ms: number;
            title?: string | null;
            to: string;
        };
        /** @description When a log could not be read. */
        GapView: {
            /** Format: int64 */
            from_unix_ms: number;
            reason: string;
            /** Format: int64 */
            server_id: number;
            /** Format: int64 */
            to_unix_ms: number;
        };
        /** @description The gated AGC: a slow gain to the station's loudness target. */
        GatedAgcSettings: {
            /** @default false */
            enabled: boolean;
            /**
             * Format: float
             * @description Under this momentary loudness (LUFS) the gain holds: −70 to −20.
             * @default -45
             */
            gate_lufs: number;
            /**
             * Format: float
             * @description The gain stays within ± this, in dB: 0 to 18.
             * @default 6
             */
            max_gain_db: number;
        };
        GatewayState: {
            /** Format: int64 */
            server_time_unix_ms: number;
            /** @description The enabled stations. */
            stations: components["schemas"]["GatewayStation"][];
        };
        /** @description A station as the gateway serves it. */
        GatewayStation: {
            code: string;
            name: string;
            /** @description As `GET /public/now-playing` gives it. */
            now_playing: components["schemas"]["NowPlaying"];
            /** @description The shows on for the station. */
            shows: components["schemas"]["ShowPublic"][];
            /** @description IANA time zone, which the shows' hours follow. */
            timezone: string;
        };
        /** @description A top that takes this one's slot on some days. */
        GivesWay: {
            name: string;
            slot: components["schemas"]["TopSlot"];
            /** Format: int64 */
            top_id: number;
        };
        /** @description A day of the last 30. */
        GridDay: {
            /** @description `2026-10-12`. */
            date: string;
            /** Format: int64 */
            end_unix_ms: number;
            /** @description Its plays, in order. */
            plays: components["schemas"]["GridPlay"][];
            /**
             * Format: int64
             * @description Where the day starts and ends, for the history.
             */
            start_unix_ms: number;
            /**
             * Format: int32
             * @description 1 = Monday to 7 = Sunday.
             */
            weekday: number;
        };
        /** @description An hour of the week the track played in. */
        GridHour: {
            /**
             * Format: int32
             * @description 0 to 23, as the clock shows it.
             */
            hour: number;
            /** @description Its plays, the latest first. */
            plays: components["schemas"]["GridPlay"][];
            /**
             * Format: int32
             * @description 1 = Monday to 7 = Sunday.
             */
            weekday: number;
        };
        /** @description One play, at its local time. */
        GridPlay: {
            /** @description `2026-10-12`, in the grid's time zone. */
            date: string;
            /** Format: int64 */
            dislikes: number;
            /**
             * Format: int64
             * @description Listeners' likes and dislikes of the play.
             */
            likes: number;
            source: components["schemas"]["PlaySource"];
            /** Format: int64 */
            started_at_unix_ms: number;
            /** Format: int64 */
            station_id: number;
            /** @description `08:12`, in the grid's time zone. */
            time: string;
        };
        /** @enum {string} */
        GroupSource: "upload" | "incoming";
        /** @description An attempt chosen by hand that the queue follows. */
        HandChoice: {
            /** Format: int64 */
            at_unix_ms: number;
            /**
             * Format: int32
             * @description The attempt's number.
             */
            attempt: number;
            /** Format: int64 */
            calculation_id: number;
            /** @description How the chosen attempt ends, as when it was chosen. */
            ending: components["schemas"]["AttemptEnding"];
            /** Format: int64 */
            exact_at_unix_ms: number;
            /** Format: int64 */
            user_id: number;
            username: string;
        };
        /** @description A track rotation offered and its ratio held back. */
        HeldByRatio: {
            /**
             * Format: int32
             * @description Where its counter was, 10 down to 1: it plays again in this many
             *     offers.
             */
            counter: number;
            /**
             * Format: int32
             * @description In tenths, 1 to 9.
             */
            ratio: number;
            track_id: components["schemas"]["u64"];
        };
        /** @description A track another station's play or planned track held back. */
        HeldElsewhere: {
            /**
             * Format: int64
             * @description When the other station played it, or plans to (Unix ms).
             */
            at_unix_ms: number;
            /** @description In the other station's queue, not played yet. */
            planned: boolean;
            rule: components["schemas"]["SeparationRule"];
            station_id: components["schemas"]["u64"];
            track_id: components["schemas"]["u64"];
        };
        HookInput: {
            /**
             * Format: int32
             * @description Where the hook starts and ends, in ms on the file's timeline; both
             *     `null` remove it.
             */
            hook_in_ms?: number | null;
            /** Format: int32 */
            hook_out_ms?: number | null;
        };
        /**
         * @description The order of the hooks.
         * @enum {string}
         */
        HookOrder: "picked" | "year" | "bpm";
        /** @description An hour of the day, over the days of a period. */
        HourOfDay: {
            /**
             * Format: double
             * @description Mean of the listeners over the minutes measured.
             */
            average: number;
            /**
             * Format: int32
             * @description Days with a minute measured in that hour.
             */
            days: number;
            /**
             * Format: int32
             * @description 0 to 23, station time.
             */
            hour: number;
            /**
             * Format: double
             * @description Listening hours, on average per day.
             */
            listening_hours: number;
            /**
             * Format: int32
             * @description The highest peak.
             */
            peak: number;
            /**
             * Format: double
             * @description Sessions of at least 5 s started in that hour, on average per day;
             *     missing without listener lists.
             */
            tune_in?: number | null;
            /**
             * Format: double
             * @description Sessions that ended in that hour (not at midnight), on average per
             *     day.
             */
            tune_out?: number | null;
        };
        /** @description Days and whole hours: Monday to Friday, 17:00 to 18:00. */
        HourRange: {
            /** @description 1 (Monday) to 7 (Sunday). */
            days: number[];
            /**
             * Format: int32
             * @description After `start_hour`, up to 24.
             */
            end_hour: number;
            /**
             * Format: int32
             * @description 0 to 23.
             */
            start_hour: number;
        };
        ImportApplyRequest: {
            categories?: components["schemas"]["ImportCategoryChoice"][];
            problems?: components["schemas"]["ImportProblemChoice"][];
            /** @description The values to set on each track, conflicts settled. */
            rows: components["schemas"]["ImportApplyRow"][];
        };
        ImportApplyRow: {
            /** Format: int64 */
            track_id: number;
            values: components["schemas"]["ImportValues"];
        };
        /** @description A category of the export. */
        ImportCategory: {
            /** @description The other software never schedules it. */
            can_schedule: boolean;
            /**
             * Format: int64
             * @description The Heron category of the same name, if there is one.
             */
            heron_category_id?: number | null;
            /** Format: int64 */
            id: number;
            is_jingle: boolean;
            name: string;
            /** Format: int64 */
            parent_id?: number | null;
            /**
             * Format: int64
             * @description Rows in it.
             */
            rows: number;
        };
        /** @description What an export's category becomes in Heron. */
        ImportCategoryChoice: {
            /** @description Its tracks are disabled: rotation never picks them. */
            disable_tracks?: boolean;
            /** @description Offered by the FX player (set when the category is created). */
            fx_player?: boolean;
            /**
             * Format: int64
             * @description The export's category.
             */
            id: number;
            /**
             * @description The Heron category its tracks go in, created if missing; none leaves
             *     them out of any category.
             */
            name?: string | null;
            /**
             * Format: int64
             * @description Its type (`GET /category-types`), set when the category is created.
             */
            type_id?: number | null;
        };
        /**
         * @description A value Heron may already have, set in Heron: a conflict when the
         *     import's differs.
         * @enum {string}
         */
        ImportField: "title" | "artist" | "year" | "fade_in" | "fade_out" | "intro" | "intro2" | "hook_in" | "hook_out" | "next_soft" | "next_hard";
        ImportPreview: {
            categories: components["schemas"]["ImportCategory"][];
            problems: components["schemas"]["ImportProblem"][];
            rows: components["schemas"]["ImportRow"][];
        };
        ImportPreviewRequest: {
            /** @description The export's rows, in order. */
            rows: components["schemas"]["ImportSourceRow"][];
        };
        /** @description A problem of the export. */
        ImportProblem: {
            /** Format: int64 */
            id: number;
            name: string;
            /** Format: int64 */
            rows: number;
        };
        /** @enum {string} */
        ImportProblemAction: "ignore" | "label" | "label_and_disable";
        /** @description What an export's problem becomes in Heron. */
        ImportProblemChoice: {
            action: components["schemas"]["ImportProblemAction"];
            /** Format: int64 */
            id: number;
            /** @description The label's name, created if missing. */
            label?: string | null;
        };
        ImportRow: {
            /** @description Fields set in Heron that the import would change. */
            conflicts: components["schemas"]["ImportField"][];
            /** @description What Heron has set itself, for the same fields. */
            current: components["schemas"]["ImportValues"];
            filename: string;
            /** @description The lengths differ by more than 2 s: probably another edit. */
            length_mismatch: boolean;
            /** Format: int32 */
            length_ms?: number | null;
            /**
             * Format: int32
             * @description 1 for the first row of the export.
             */
            line: number;
            /** @description The library file it matched. */
            path?: string | null;
            /**
             * Format: int32
             * @description The export's length of the file.
             */
            source_length_ms?: number | null;
            status: components["schemas"]["ImportRowStatus"];
            /** Format: int64 */
            track_id?: number | null;
            /** @description What the import would set. */
            values: components["schemas"]["ImportValues"];
            /** @description Values of the export left out, and why. */
            warnings: string[];
        };
        /** @enum {string} */
        ImportRowStatus: "matched" | "not_found" | "duplicate_in_export" | "duplicate_in_library" | "invalid";
        /**
         * @description One audio file of the other software's export. Times are in seconds, on
         *     the timeline of the file the software measured them on; 0 means "not
         *     set". Unknown fields are ignored.
         */
        ImportSourceRow: {
            /** @default null */
            artist: string | null;
            /**
             * Format: int32
             * @description 0: the software never schedules this category.
             * @default null
             */
            category_can_schedule: number | null;
            /**
             * Format: int64
             * @default null
             */
            category_id: number | null;
            /**
             * Format: int32
             * @description 1: a category of jingles.
             * @default null
             */
            category_is_jingle: number | null;
            /** @default null */
            category_name: string | null;
            /**
             * Format: int64
             * @default null
             */
            category_parent_id: number | null;
            /**
             * @description When the track was added: `2022-03-11 09:35:38`.
             * @default null
             */
            created_at: string | null;
            /**
             * Format: double
             * @description Where the file was cut; the other times are shifted by it.
             * @default null
             */
            cue_in: number | null;
            /**
             * Format: double
             * @description Length of the fade-in.
             * @default null
             */
            fade_in: number | null;
            /**
             * Format: double
             * @description Length of the fade-out.
             * @default null
             */
            fade_out: number | null;
            /**
             * @description The file's name; a folder in front of it is ignored.
             * @default
             */
            filename: string;
            /**
             * Format: double
             * @description Length of the file the export describes, to check it is the same.
             * @default null
             */
            final_duration: number | null;
            /**
             * Format: double
             * @default null
             */
            hook_in: number | null;
            /**
             * Format: double
             * @default null
             */
            hook_out: number | null;
            /**
             * Format: double
             * @default null
             */
            intro: number | null;
            /**
             * Format: double
             * @default null
             */
            intro2: number | null;
            /**
             * Format: int64
             * @description 0: no problem.
             * @default null
             */
            problem_id: number | null;
            /** @default null */
            problem_name: string | null;
            /**
             * Format: double
             * @default null
             */
            start_next_hard: number | null;
            /**
             * Format: double
             * @default null
             */
            start_next_soft: number | null;
            /** @default null */
            title: string | null;
            /**
             * @description `1997`, as text or as a number.
             * @default null
             */
            year: string | null;
        };
        ImportSummary: {
            categories_created: string[];
            /** Format: int64 */
            disabled: number;
            labels_created: string[];
            /** Format: int64 */
            tracks: number;
        };
        /**
         * @description Values an import sets on a track; a missing value leaves Heron's alone.
         *     Times in ms on the track's file.
         */
        ImportValues: {
            /**
             * @description When the track was added: `2022-03-11 09:35:38`, station time.
             * @default null
             */
            added_at: string | null;
            /** @default null */
            artist: string | null;
            /**
             * Format: int64
             * @description The export's category (see `ImportCategoryChoice`).
             * @default null
             */
            category: number | null;
            /**
             * Format: int32
             * @default null
             */
            fade_in_ms: number | null;
            /**
             * Format: int32
             * @default null
             */
            fade_out_ms: number | null;
            /**
             * Format: int32
             * @default null
             */
            hook_in_ms: number | null;
            /**
             * Format: int32
             * @default null
             */
            hook_out_ms: number | null;
            /**
             * Format: int32
             * @default null
             */
            intro2_ms: number | null;
            /**
             * Format: int32
             * @default null
             */
            intro_ms: number | null;
            /**
             * Format: int32
             * @default null
             */
            next_hard_ms: number | null;
            /**
             * Format: int32
             * @default null
             */
            next_soft_ms: number | null;
            /**
             * Format: int64
             * @description The export's problem (see `ImportProblemChoice`).
             * @default null
             */
            problem: number | null;
            /** @default null */
            title: string | null;
            /** @default null */
            year: string | null;
        };
        Integrity: {
            /**
             * Format: int64
             * @description Checked since their file last changed.
             */
            checked: number;
            /**
             * Format: int64
             * @description Damaged.
             */
            damaged: number;
            /**
             * Format: int64
             * @description Tracks of the library (the trash and missing files left out).
             */
            tracks: number;
        };
        IntroInput: {
            /**
             * Format: int32
             * @description Where the vocals start, in ms on the file's timeline; `null` removes it.
             */
            intro_ms?: number | null;
        };
        InvalidValue: {
            column: string;
            line: number;
            value: string;
        };
        /** @description An item of a show's programme. */
        Item: {
            artist?: string | null;
            kind: components["schemas"]["ItemKind"];
            /**
             * Format: int32
             * @description What is played of it.
             */
            length_ms: number;
            /** Format: int64 */
            planned_at_unix_ms: number;
            /** @description Sent to the queue. */
            queued?: boolean;
            /**
             * Format: int32
             * @description The rank of a track, and of the jingle before it.
             */
            rank?: number | null;
            /** @description Why it is passed over (a restriction, a track that cannot play). */
            skipped?: string | null;
            title?: string | null;
            /** Format: int64 */
            track_id: number;
        };
        /**
         * @description What an item of the show is.
         * @enum {string}
         */
        ItemKind: "jingle" | "track" | "new_release";
        KeyRecord: {
            /** @description The public key, `age1…`. */
            recipient: string;
            /** @description Who set it. */
            set_by: string;
            /** Format: int64 */
            since_unix_ms: number;
        };
        KeyRequest: {
            /** @description The secret key, `AGE-SECRET-KEY-1…`, or the contents of its file. */
            key: string;
        };
        /** @enum {string} */
        KeyState: "off" | "pending" | "on";
        KeyView: {
            current?: components["schemas"]["KeyRecord"] | null;
            /** @description The public key waiting to be typed back. */
            pending_recipient?: string | null;
            /** @description The keys used before, oldest first. */
            previous: components["schemas"]["EarlierKey"][];
            state: components["schemas"]["KeyState"];
        };
        /**
         * @description Why a backup was taken.
         * @enum {string}
         */
        Kind: "daily" | "manual" | "before_restore" | "uploaded";
        Label: {
            /** @description `#rrggbb`. */
            color?: string | null;
            /** Format: int64 */
            id: number;
            name: string;
            /** Format: int64 */
            tracks: number;
        };
        LabelInput: {
            /** @description `#rrggbb`, or none. */
            color?: string | null;
            /** @description Unique, ignoring case. */
            name: string;
        };
        LabelMerge: {
            /**
             * Format: int64
             * @description The label that stays.
             */
            into_id: number;
        };
        LabelRef: {
            color?: string | null;
            /** Format: int64 */
            id: number;
            name: string;
        };
        LabelsChange: {
            /** @description Labels added to every selected track. */
            add?: number[];
            /** @description Labels removed from every selected track. */
            remove?: number[];
            selection: components["schemas"]["TrackSelection"];
        };
        /**
         * @description The medley as it will sound: each part where it goes, in the parts'
         *     order. Saved with a medley when it is rendered, so its timeline is the
         *     file's.
         */
        Layout: {
            duck_attack_at?: components["schemas"]["MedleyDuckPlace"];
            /**
             * Format: int32
             * @description How the music went down and came back up; a layout saved before
             *     these were set went down before the liners over 150 ms, and came
             *     back up during them.
             */
            duck_attack_ms?: number;
            /**
             * Format: double
             * @description How much the music goes down under a liner over it.
             */
            duck_db?: number;
            duck_release_at?: components["schemas"]["MedleyDuckPlace"];
            /** Format: int32 */
            duck_release_ms?: number;
            fade_in_curve?: components["schemas"]["MedleyFadeCurve"];
            /**
             * Format: int32
             * @description The recipe's fade-in.
             */
            fade_in_ms?: number;
            fade_out_curve?: components["schemas"]["MedleyFadeCurve"];
            /**
             * Format: int32
             * @description The recipe's fade-out.
             */
            fade_out_ms?: number;
            /**
             * Format: int32
             * @description How long the medley lasts.
             */
            length_ms: number;
            /**
             * Format: int32
             * @description Where the music (the hooks) ends: the fade-out ends there.
             */
            music_end_ms: number;
            /**
             * Format: int32
             * @description Where the music (the hooks) starts: the fade-in starts there.
             */
            music_start_ms?: number;
            parts: components["schemas"]["Placed"][];
        };
        Levels: {
            agc?: components["schemas"]["AgcLevels"] | null;
            deck_a: components["schemas"]["ChannelLevels"];
            deck_b: components["schemas"]["ChannelLevels"];
            fx: components["schemas"]["ChannelLevels"];
            /** @description After the AGC chain: what the listeners hear. */
            master: components["schemas"]["ChannelLevels"];
        };
        /** @description Changes to the library settings: missing fields are kept. */
        LibrarySettingsPatch: {
            /** @description The station's AcoustID application key; `null` removes it. */
            acoustid_key?: string | null;
            embed_cover?: boolean | null;
            /**
             * @description Look albums without a cover up on the Cover Art Archive in the
             *     background.
             */
            fetch_covers?: boolean | null;
            /** @description Look the tracks without a MusicBrainz match up in the background. */
            identify_library?: boolean | null;
            /** @description See `docs/library.md#layout`. */
            layout?: string | null;
            /**
             * Format: int64
             * @description 1 or more.
             */
            max_upload_mb?: number | null;
            /** Format: int64 */
            min_free_mb?: number | null;
            /**
             * Format: double
             * @description Lowest AcoustID score (0 to 1) accepted as a match.
             */
            min_score?: number | null;
            save_cover?: boolean | null;
            /**
             * Format: int32
             * @description 1 to 3650.
             */
            trash_days?: number | null;
            /**
             * @description Write tags edited from the browser into the files (true), or keep
             *     them in Heron's database (false).
             */
            write_tags?: boolean | null;
        };
        /** @description Library settings as shown: the AcoustID key is never sent back. */
        LibrarySettingsView: {
            /** @description Whether the station has set its AcoustID key (identification is off without one). */
            acoustid_key_set: boolean;
            embed_cover: boolean;
            /**
             * @description Albums without a cover are looked up on the Cover Art Archive in
             *     the background.
             */
            fetch_covers: boolean;
            /**
             * @description Tracks without a MusicBrainz match are looked up in the background;
             *     what is found waits on *To identify*.
             */
            identify_library: boolean;
            layout: string;
            /**
             * Format: int64
             * @description Largest file accepted by upload, in MiB.
             */
            max_upload_mb: number;
            /**
             * Format: int64
             * @description Uploads are refused when they would leave less free space on the
             *     buffer zone's disk, in MiB.
             */
            min_free_mb: number;
            /** Format: double */
            min_score: number;
            save_cover: boolean;
            /**
             * Format: int32
             * @description Days deleted tracks stay in the trash.
             */
            trash_days: number;
            /**
             * @description Tags edited from the browser are written into the files; off, they
             *     are kept in Heron's database and the files are left alone.
             */
            write_tags: boolean;
        };
        /** @description Library and analysis progress, served by `/api/v1/library/status`. */
        LibraryStatus: {
            analysis_queue: components["schemas"]["AnalysisQueueStatus"];
            /**
             * Format: int64
             * @description Present tracks with an up-to-date analysis.
             */
            analyzed: number;
            last_scan?: components["schemas"]["ScanReport"] | null;
            /** Format: int64 */
            missing: number;
            /**
             * Format: int64
             * @description Analyzed tracks with nothing audible.
             */
            silent: number;
            /**
             * Format: int64
             * @description Tracks whose file is present.
             */
            tracks: number;
        };
        LibraryTask: {
            covers?: components["schemas"]["CoversReport"] | null;
            /** Format: int64 */
            created_at_unix_ms: number;
            details?: components["schemas"]["DetailsReport"] | null;
            /** @description Why it failed. */
            error?: string | null;
            /** Format: int64 */
            finished_at_unix_ms?: number | null;
            /** Format: int64 */
            id: number;
            plan?: components["schemas"]["OrganizePlan"] | null;
            preview?: components["schemas"]["ReleasePreview"] | null;
            purge?: components["schemas"]["PurgeReport"] | null;
            relations?: components["schemas"]["RelationsReport"] | null;
            report?: components["schemas"]["BatchReport"] | null;
            request: components["schemas"]["TaskRequest"];
            requested_by?: string | null;
            /** Format: int64 */
            started_at_unix_ms?: number | null;
            status: components["schemas"]["TaskStatus"];
        };
        /** @description What a listener sent. */
        LikeFields: {
            /** Format: int64 */
            play_id: number;
            vote: components["schemas"]["Vote"];
        };
        /** @description The play on air that listeners can vote on. */
        LikesNow: {
            /** Format: int64 */
            dislikes: number;
            /** Format: int64 */
            likes: number;
            /**
             * Format: int64
             * @description None while nothing can be voted on (a jingle, nothing on air).
             */
            play_id?: number | null;
            /** Format: int64 */
            track_id?: number | null;
        };
        /** @enum {string} */
        LinerMode: "between" | "over";
        /**
         * @description Where a liner goes in a medley: its liners come from a category of
         *     their own at the start and at the end, when the settings have one.
         * @enum {string}
         */
        LinerSlot: "start" | "between" | "end";
        ListenersNow: {
            /** @description Each enabled output read at the last minute. */
            outputs: components["schemas"]["OutputListeners"][];
            record?: components["schemas"]["ListenersRecord"] | null;
            /**
             * @description Each server's listeners (master and relays), its outputs' parts
             *     added up; missing when it could not be read.
             */
            servers: components["schemas"]["ServerListeners"][];
            /**
             * Format: int32
             * @description The outputs' listeners added up; missing before the first reading or
             *     when no server could be read.
             */
            total?: number | null;
        };
        /** @description The highest peak of a station's days. */
        ListenersRecord: {
            /**
             * @description The day it was reached (station time, `YYYY-MM-DD`), the first one
             *     on a tie.
             */
            day: string;
            /** Format: int32 */
            listeners: number;
        };
        /** @description A message on the live WebSocket. */
        LiveMessage: {
            player?: components["schemas"]["PlayerState"] | null;
            /** @enum {string} */
            type: "state";
        } | {
            /** Format: int64 */
            at_unix_ms: number;
            decks: components["schemas"]["DeckPosition"][];
            /** @enum {string} */
            type: "positions";
        } | {
            levels: components["schemas"]["Levels"];
            /** @enum {string} */
            type: "levels";
        } | {
            event: components["schemas"]["TrackEvent"];
            /** @enum {string} */
            type: "track";
        } | {
            settings: components["schemas"]["EqSettings"];
            /** @enum {string} */
            type: "eq";
        } | {
            settings: components["schemas"]["AgcSettings"];
            /** @enum {string} */
            type: "agc";
        } | (components["schemas"]["SystemLoad"] & {
            /** @enum {string} */
            type: "system";
        }) | {
            /** Format: int64 */
            at_unix_ms: number;
            stations: components["schemas"]["StationSummary"][];
            /** @enum {string} */
            type: "stations";
        };
        /** @enum {string} */
        LogSource: "file" | "url";
        LoginRequest: {
            password: string;
            username: string;
        };
        /** @description How a pick's fill was chosen before an exact time, in the rotation log. */
        LookaheadLog: {
            /** @description The fill it follows was chosen by hand on the attempts page. */
            by_hand?: boolean;
            /**
             * Format: int64
             * @description The calculation it comes from, on the attempts page: set by the
             *     queue manager once stored.
             */
            calculation_id?: number | null;
            /**
             * Format: int32
             * @description Fills built for this pick: 0 when it follows the fill kept.
             */
            draws: number;
            /**
             * Format: int64
             * @description The exact time ahead (Unix ms).
             */
            exact_at_unix_ms: number;
            /**
             * @description The best fill fades out the track before the exact slot: it ends
             *     after the cut (the end of the window, the exact time in hard mode).
             *     Fading nothing comes first: every fill did.
             */
            faded: boolean;
            /**
             * Format: int32
             * @description Time filled before the exact slot (medley or filler track).
             */
            filling_ms: number;
            /**
             * @description The best fill: the tracks before the exact slot end inside its
             *     window (the 10 s before the exact time in hard mode).
             */
            in_window: boolean;
            /** @description The pick follows the best fill of an earlier pick, played again. */
            kept?: boolean;
            /**
             * Format: int64
             * @description Where they end, from the exact time; negative when early. Missing
             *     when no fill reached the exact slot.
             */
            offset_ms?: number | null;
            /**
             * Format: int32
             * @description Relaxation steps of its picks, added up.
             */
            relaxed_steps: number;
            /** @description The fit search found the best fill's ending. */
            search?: boolean;
        };
        /** @description Loudness normalization from the analyzed integrated loudness (EBU R128). */
        LoudnessSettings: {
            /** @default true */
            enabled: boolean;
            /**
             * Format: double
             * @description Quiet tracks are boosted by at most this much.
             * @default 12
             */
            max_gain_db: number;
            /**
             * Format: double
             * @description Boosts never push the track's true peak above this. There is no
             *     limiter before M10, so a boost that clips would distort.
             * @default -1
             */
            peak_ceiling_dbtp: number;
            /**
             * Format: double
             * @default -16
             */
            target_lufs: number;
        };
        /** @description One of the two tracks, with its votes. */
        MatchChoice: {
            artist?: string | null;
            choice: components["schemas"]["MatchSide"];
            /**
             * Format: int32
             * @description Its share of the votes, 0 to 100.
             */
            percent: number;
            title?: string | null;
            /** Format: int64 */
            track_id?: number | null;
            /** Format: int32 */
            votes: number;
        };
        /**
         * @description How the winner was decided.
         * @enum {string}
         */
        MatchDecision: "votes" | "tie" | "no_votes" | "early";
        /** @description A device's last vote. */
        MatchDeviceVote: {
            /** @description The gateway's hash of the device. */
            device: string;
            fields: components["schemas"]["MatchVoteFields"];
        };
        MatchHistory: {
            /** @description Decided or cancelled, the latest first. */
            matches: components["schemas"]["MatchView"][];
            week: components["schemas"]["MatchWeek"];
        };
        /**
         * @description A station's match settings (`station_settings`, `match`). Its hours,
         *     website and notifications are its show settings.
         */
        MatchSettings: {
            /**
             * Format: int32
             * @description The announcement every X matches, 1 to 20.
             * @default 1
             */
            announce_every: number;
            /**
             * Format: int64
             * @description The category the two tracks come from, the station's (from the
             *     clock: in the hours without one); none: no match (then).
             * @default null
             */
            category_id: number | null;
            /**
             * Format: int32
             * @description Seconds before the next transition the vote closes, 5 to 60.
             * @default 10
             */
            close_before_s: number;
            /**
             * Format: int32
             * @description A winner every N tracks, 1 to 20: the vote runs during the track
             *     before it; 1: every track, each winner carrying the next vote.
             * @default 4
             */
            every_tracks: number;
            /**
             * Format: int64
             * @description The announcement over the intro of the vote's track; none: no
             *     jingle.
             * @default null
             */
            jingle_category_id: number | null;
            /**
             * @description The votes on the website as they come; off: the result only.
             * @default true
             */
            live_results: boolean;
            /**
             * @description A loser can be one of the two tracks again the same day.
             * @default false
             */
            loser_same_day: boolean;
            /**
             * @description Where the two tracks come from.
             * @default category
             */
            tracks_from: components["schemas"]["TracksFrom"];
        };
        /**
         * @description One of the two tracks.
         * @enum {string}
         */
        MatchSide: "a" | "b";
        /** @enum {string} */
        MatchStatus: "queued" | "open" | "closed" | "cancelled";
        /** @description A track of a match. */
        MatchTrack: {
            artist?: string | null;
            title?: string | null;
            /** Format: int64 */
            track_id?: number | null;
        };
        /** @description A match waiting for its vote or open, for operators. */
        MatchView: {
            /** Format: int64 */
            category_id?: number | null;
            category_name?: string | null;
            /** @description A, then B. */
            choices: components["schemas"]["MatchChoice"][];
            /** Format: int64 */
            closed_at_unix_ms?: number | null;
            /** Format: int64 */
            closes_at_unix_ms?: number | null;
            decided_by?: components["schemas"]["MatchDecision"] | null;
            /**
             * @description The queue entries of the vote's track and of A and B, for the
             *     engine started then: locked in the queue while the match waits or
             *     its vote is open, with the announcement linked to the vote's track.
             */
            entry_ids: number[];
            /** Format: int64 */
            id: number;
            jingle?: components["schemas"]["MatchTrack"] | null;
            /**
             * @description What else it locks: what the clock put between the vote's track and
             *     the winner, and the announcement queued before a vote's track queued
             *     already (every track).
             */
            locked_entry_ids: number[];
            /**
             * Format: int64
             * @description When the vote's track started.
             */
            opened_at_unix_ms?: number | null;
            status: components["schemas"]["MatchStatus"];
            /**
             * Format: int64
             * @description The next transition, as planned when the vote opened.
             */
            transition_at_unix_ms?: number | null;
            /** @description The track the vote runs during. */
            vote_track: components["schemas"]["MatchTrack"];
            /** Format: int32 */
            votes: number;
            winner?: components["schemas"]["MatchSide"] | null;
        };
        /** @description Each device's last vote since the last batch. */
        MatchVoteBatch: {
            writes: components["schemas"]["MatchDeviceVote"][];
        };
        /** @description What a listener sent. */
        MatchVoteFields: {
            choice: components["schemas"]["MatchSide"];
            /** Format: int64 */
            match_id: number;
        };
        MatchVotesTaken: {
            /**
             * Format: int64
             * @description The votes counted.
             */
            counted: number;
            /**
             * Format: int64
             * @description Those dropped: for a match that is not open, or another station's.
             */
            dropped: number;
        };
        /** @description The week's matches and votes. */
        MatchWeek: {
            /**
             * Format: int64
             * @description Monday 00:00, in the station's time zone.
             */
            from_unix_ms: number;
            /** Format: int64 */
            matches: number;
            /** Format: int64 */
            votes: number;
        };
        Medley: {
            /** Format: int64 */
            id: number;
            /** @description Given at each render, from its hooks; none until rendered. */
            name?: string | null;
            /** @description Its current version, in order (empty until rendered once). */
            parts: components["schemas"]["PartView"][];
            /** @description The rendered file, relative to the library root. */
            path?: string | null;
            recipe: components["schemas"]["Recipe"];
            /** Format: int64 */
            rendered_at_unix_ms?: number | null;
            rendered_layout?: components["schemas"]["Layout"] | null;
            /** @description The stations it plays on; the first is the one its liners come from. */
            station_ids: number[];
            task_error?: string | null;
            /**
             * Format: int64
             * @description The last render asked: its library task.
             */
            task_id?: number | null;
            /** @description `pending`, `running`, `done` or `failed`. */
            task_status?: string | null;
            /**
             * Format: int64
             * @description The rendered file's track, once the scanner found it.
             */
            track_id?: number | null;
        };
        /** @description A recipe without its songs: the defaults of a new medley. */
        MedleyDefaults: {
            /**
             * Format: int32
             * @default 500
             */
            crossfade_ms: number;
            /** @default inside */
            duck_attack_at: components["schemas"]["MedleyDuckPlace"];
            /**
             * Format: int32
             * @description The music down over 0.3 s from a liner's start, and back up over
             *     0.3 s across its end, by default.
             * @default 300
             */
            duck_attack_ms: number;
            /**
             * Format: double
             * @default -10
             */
            duck_db: number;
            /** @default across */
            duck_release_at: components["schemas"]["MedleyDuckPlace"];
            /**
             * Format: int32
             * @default 300
             */
            duck_release_ms: number;
            /** @default linear */
            fade_in_curve: components["schemas"]["MedleyFadeCurve"];
            /**
             * Format: int32
             * @description No fade-in by default.
             * @default 0
             */
            fade_in_ms: number;
            /** @default linear */
            fade_out_curve: components["schemas"]["MedleyFadeCurve"];
            /**
             * Format: int32
             * @description No fade-out by default.
             * @default 0
             */
            fade_out_ms: number;
            /**
             * Format: int32
             * @default 8000
             */
            hook_max_ms: number;
            /**
             * Format: int32
             * @default 4000
             */
            hook_min_ms: number;
            /**
             * Format: int32
             * @default 3
             */
            hooks: number;
            /** @default true */
            liner_at_end: boolean;
            /** @default true */
            liner_at_start: boolean;
            /**
             * Format: int32
             * @default 1
             */
            liner_every: number;
            /** @default between */
            liner_mode: components["schemas"]["LinerMode"];
        };
        /**
         * @description Where the music goes down, or comes back up, around a liner over it.
         * @enum {string}
         */
        MedleyDuckPlace: "outside" | "across" | "inside";
        /**
         * @description How the music fades in at the start of a medley, or out at its end.
         *     For a fade-in, "fast then slow" comes up quickly at first.
         * @enum {string}
         */
        MedleyFadeCurve: "linear" | "fast_then_slow" | "slow_then_fast" | "s_curve";
        MedleyInput: {
            recipe?: components["schemas"]["Recipe"];
            /**
             * @description The stations it plays on, the first one first: the station it is
             *     made on when left out on creation, kept when left out on a change.
             */
            station_ids?: number[] | null;
        };
        /** @description Parts picked from the recipe, not saved. */
        MedleyPlan: {
            parts: components["schemas"]["PartView"][];
            /**
             * Format: int64
             * @description Songs that can give a hook: fewer than the recipe's hooks means a
             *     shorter medley.
             */
            qualified: number;
        };
        /**
         * @description A station's medley settings: its own categories, and what every medley
         *     shares (naming and the recipe of a new one).
         */
        MedleySettings: {
            /**
             * Format: int64
             * @description The category rendered medleys go in (their track's), usually a
             *     Jingle-type one.
             * @default null
             */
            category_id: number | null;
            /**
             * Format: int64
             * @description Where the liner at the end comes from; the liner category when unset.
             * @default null
             */
            closing_liner_category_id: number | null;
            /**
             * @description The recipe of a new medley; each medley can change it.
             * @default {
             *       "crossfade_ms": 500,
             *       "duck_attack_at": "inside",
             *       "duck_attack_ms": 300,
             *       "duck_db": -10,
             *       "duck_release_at": "across",
             *       "duck_release_ms": 300,
             *       "fade_in_curve": "linear",
             *       "fade_in_ms": 0,
             *       "fade_out_curve": "linear",
             *       "fade_out_ms": 0,
             *       "hook_max_ms": 8000,
             *       "hook_min_ms": 4000,
             *       "hooks": 3,
             *       "liner_at_end": true,
             *       "liner_at_start": true,
             *       "liner_every": 1,
             *       "liner_mode": "between"
             *     }
             */
            defaults: components["schemas"]["MedleyDefaults"];
            /**
             * Format: int64
             * @description Where the liners come from.
             * @default null
             */
            liner_category_id: number | null;
            /**
             * @description Medleys are named after their hooks' artists, or titles.
             * @default artists
             */
            name_from: components["schemas"]["NameFrom"];
            /**
             * Format: int64
             * @description Where the liner at the start comes from; the liner category when unset.
             * @default null
             */
            opening_liner_category_id: number | null;
        };
        MergeRequest: {
            /**
             * Format: int64
             * @description The artist merged into this one, then deleted.
             */
            artist_id: number;
        };
        /**
         * @description How an exact time was met, in the rotation log.
         * @enum {string}
         */
        Met: "on_time" | "early" | "late";
        /**
         * @description How a clock slot picks among the tracks its category allows.
         * @enum {string}
         */
        Method: "least_recently_played" | "random" | "weighted";
        MinuteSample: {
            /**
             * Format: int64
             * @description The start of the minute.
             */
            at_unix_ms: number;
            /** Format: int32 */
            listeners: number;
        };
        /** @enum {string} */
        Mode: "allow" | "ban";
        /**
         * @description A module.
         * @enum {string}
         */
        Module: "medleys" | "cover_art" | "listener_statistics" | "webhooks" | "restrictions" | "eq" | "processing" | "trash" | "review" | "artists" | "labels" | "dedications" | "match" | "top30" | "likes" | "certification" | "status_bar" | "featured_artist";
        /**
         * @description Which modules are on. Stored as the `modules` settings (the
         *     installation) and the `station_modules` settings of each station; a
         *     module never stored takes its default: for the installation, the
         *     modules that existed before they could be turned off are on, and the
         *     shows off but Likes, and certification off; for a station, everything is on ([`Modules::ALL_ON`]), so a
         *     station only turns off what the installation has on.
         */
        Modules: {
            /** @default true */
            artists: boolean;
            /** @default false */
            certification: boolean;
            /** @default true */
            cover_art: boolean;
            /** @default false */
            dedications: boolean;
            /** @default true */
            eq: boolean;
            /** @default false */
            featured_artist: boolean;
            /** @default true */
            labels: boolean;
            /** @default true */
            likes: boolean;
            /** @default true */
            listener_statistics: boolean;
            /** @default false */
            match: boolean;
            /** @default true */
            medleys: boolean;
            /** @default true */
            processing: boolean;
            /** @default true */
            restrictions: boolean;
            /** @default true */
            review: boolean;
            /** @default true */
            status_bar: boolean;
            /** @default false */
            top30: boolean;
            /** @default true */
            trash: boolean;
            /** @default true */
            webhooks: boolean;
        };
        /**
         * @description The sound sent.
         * @enum {string}
         */
        MonitorCodec: "opus" | "pcm";
        /** @description The text messages of the monitor; the sound comes as binary messages. */
        MonitorMessage: {
            /**
             * Format: int32
             * @description With Opus only.
             */
            bitrate?: number | null;
            /** Format: int32 */
            channels: number;
            codec: components["schemas"]["MonitorCodec"];
            /** Format: int32 */
            frame_ms: number;
            /** Format: int32 */
            sample_rate: number;
            tap: components["schemas"]["MonitorTap"];
            /** @enum {string} */
            type: "ready";
        } | {
            tap: components["schemas"]["MonitorTap"];
            /** @enum {string} */
            type: "tap";
        } | {
            /** Format: int64 */
            chunks: number;
            /** @enum {string} */
            type: "lost";
        } | {
            reachable: boolean;
            /** @enum {string} */
            type: "engine";
        } | {
            /** @enum {string} */
            type: "too_old";
        };
        /**
         * @description Where in the chain the sound is taken.
         * @enum {string}
         */
        MonitorTap: "processed" | "raw";
        MoveName: {
            /**
             * Format: int64
             * @description The artist the name now belongs to; missing to make it an artist
             *     of its own.
             */
            artist_id?: number | null;
        };
        MoveRequest: {
            /**
             * Format: int32
             * @description New place among the waiting tracks, 0 being next.
             */
            position: number;
        };
        /**
         * @description How a track moved against the top's previous chart.
         * @enum {string}
         */
        Movement: "up" | "down" | "same" | "new" | "reentry";
        /**
         * @description A track's MusicBrainz identifiers, as its tags and its MusicBrainz
         *     details give them. Each is `null` when unknown.
         */
        MusicBrainzIds: {
            /** @description The first credited artist. */
            artist_id?: string | null;
            /** @description The artist's Wikidata item (`Q42`). */
            artist_wikidata_id?: string | null;
            /**
             * Format: int32
             * @description From the MusicBrainz details, else the year tag.
             */
            first_release_year?: number | null;
            recording_id?: string | null;
            release_group_id?: string | null;
            release_id?: string | null;
        };
        /** @enum {string} */
        NameFrom: "artists" | "titles";
        NewGroup: {
            /** @description What the files are, for people (`Album 2024`, the dropped folder). */
            name: string;
        };
        NewKey: {
            /**
             * @description The secret key, `AGE-SECRET-KEY-1…`: shown this once, never stored.
             *     Missing for the admin's own key.
             */
            key?: string | null;
            /** @description `heron-backup-key.txt`, an age identity file, with the secret key. */
            key_file?: string | null;
            recipient: string;
        };
        NewKeyRequest: {
            /** @description The admin's own public key, `age1…`; left out: Heron generates one. */
            recipient?: string | null;
        };
        NewPasskey: {
            /** @description What it is: "MacBook (Touch ID)", "Blue security key"… */
            name: string;
            /** @description Your password, asked again. */
            password: string;
        };
        /** @description The new release at the end of the show. */
        NewRelease: {
            artist?: string | null;
            /** @description Proposed by Heron, not chosen by hand. */
            proposed: boolean;
            title?: string | null;
            /** Format: int64 */
            track_id: number;
        };
        /** @description The new release chosen by hand; `null` goes back to the proposed one. */
        NewReleaseChoice: {
            /** Format: int64 */
            track_id?: number | null;
        };
        NewSchedule: {
            /**
             * Format: int64
             * @description A schedule of the station whose hours the new one starts with.
             */
            copy_from?: number | null;
            name: string;
        };
        NewToken: {
            /**
             * Format: int32
             * @description Never expires when missing.
             */
            expires_in_days?: number | null;
            /** @description What the token is for. */
            name: string;
        };
        /** @description The jingle queued in front of a new track. */
        NewTracks: {
            /**
             * Format: int32
             * @description At most one of its jingles in this many minutes, 0 to
             *     [`NewTracks::MAX_MINUTES`] (0: in front of every new track).
             * @default 30
             */
            every_minutes: number;
            /** @default null */
            jingle_category_id: components["schemas"]["u64"] | null;
        };
        NewUpload: {
            /** Format: int64 */
            group_id: number;
            /** @description The file's path in what was dropped (`Album/01 Song.flac`). */
            name: string;
            /**
             * Format: int64
             * @description The track whose file it is to replace.
             */
            replaces_track_id?: number | null;
            /**
             * Format: int64
             * @description Size in bytes.
             */
            size: number;
        };
        NewUser: {
            /** @description At least 8 characters. */
            password: string;
            role: components["schemas"]["Role"];
            /**
             * @description Roles on stations (left out: `none`); the shared role on every
             *     station when left out.
             */
            station_roles?: components["schemas"]["StationRole"][] | null;
            username: string;
        };
        /** @description When the schedule playing changes next. */
        NextChange: {
            /**
             * @description Station time.
             * @example 2026-12-01T00:00:00
             */
            at: string;
            /** Format: int64 */
            schedule_id: number;
        };
        /** @description The next show of a top. */
        NextShow: {
            /** Format: int64 */
            closes_at_unix_ms: number;
            /** Format: int64 */
            opens_at_unix_ms: number;
        };
        /** @description A track below the minimum votes, with the rank its score would give it. */
        NotRanked: {
            artist?: string | null;
            /** Format: int64 */
            dislikes: number;
            /** Format: int64 */
            likes: number;
            /** Format: int64 */
            plays: number;
            /** Format: double */
            plays_share: number;
            /** Format: double */
            score: number;
            /** Format: double */
            share: number;
            title?: string | null;
            /** Format: int64 */
            track_id: number;
            /** Format: int32 */
            would_rank: number;
        };
        /** @description Notifications through the station's webhooks. */
        NotificationSettings: {
            /**
             * @description Each event by name (`show.started`).
             * @default {}
             */
            events: {
                [key: string]: components["schemas"]["EventSettings"];
            };
            /**
             * @description The language of the dates: `en`, `fr`, `es` or `de`.
             * @default en
             */
            language: string;
            /**
             * Format: int32
             * @description When `show.upcoming` is sent before the show opens, 1 to 1440.
             * @default 60
             */
            lead_minutes: number;
            /**
             * @description Webhooks of the station that receive the show's events.
             * @default []
             */
            webhook_ids: number[];
        };
        NowPlaying: {
            now?: components["schemas"]["PublicTrack"] | null;
            /**
             * Format: int64
             * @description To tell how far the track has gone since.
             */
            server_time_unix_ms: number;
        };
        /** @description The dedication of a track on air. */
        OnAirDedication: {
            from: string;
            message: string;
            to: string;
        };
        /** @description What `now-playing` says of a track the listeners chose. */
        OnAirMatch: {
            /** @description The show's name on the website. */
            name: string;
            /**
             * Format: int32
             * @description Its share of the votes, 0 to 100.
             */
            percent: number;
            /** Format: int32 */
            votes: number;
        };
        /** @description The deck on air of another station. */
        OnAirSummary: {
            artist?: string | null;
            deck: components["schemas"]["DeckName"];
            /**
             * Format: int64
             * @description Where the next track starts, from the cue-in; the track's length
             *     when the engine does not say.
             */
            next_start_ms: number;
            path: string;
            /**
             * Format: int64
             * @description From the cue-in, at the message's `at_unix_ms`.
             */
            position_ms: number;
            title?: string | null;
        };
        /**
         * @description An opening of a show set by dates rather than weekly hours (a top's
         *     show).
         */
        Opening: {
            /** Format: int64 */
            closes_at_unix_ms: number;
            /** Format: int64 */
            opens_at_unix_ms: number;
        };
        /** @description The dry run of an organization. */
        OrganizePlan: {
            moves: components["schemas"]["PlannedMove"][];
            /**
             * Format: int64
             * @description Tracks already where the layout puts them.
             */
            unchanged: number;
            /** @description Tracks whose file cannot be read (left where they are). */
            unreadable: string[];
        };
        /** @enum {string} */
        OutputConnection: "stopped" | "connecting" | "connected" | "reconnecting";
        OutputInput: {
            /**
             * @description Its own settings: Icecast's `mount`; HLS's `folder`, `segment_s` and
             *     `playlist_segments`. Credentials left out keep their stored value.
             */
            config: Record<string, never>;
            /**
             * @description The station details it overrides; left out, it follows the
             *     station's.
             */
            details?: components["schemas"]["DetailOverrides"];
            enabled?: boolean;
            /** Format: int64 */
            encoder_profile_id: number;
            /** @description The other bitrates, for HLS only. */
            extra_encoder_profile_ids?: number[];
            kind: components["schemas"]["OutputKind"];
            metadata_enabled?: boolean;
            name: string;
            /**
             * Format: int64
             * @description The stream server, required for Icecast: one of the station's, not
             *     a relay.
             */
            server_id?: number | null;
        };
        /** @enum {string} */
        OutputKind: "icecast" | "shoutcast_v1" | "shoutcast_v2" | "hls" | "file" | "pipe";
        /** @description An output's listeners at the last minute. */
        OutputListeners: {
            /** @description Why a server, or its listener list, could not be read. */
            error?: string | null;
            /**
             * Format: int32
             * @description Its servers' parts added up; missing when none could be read.
             */
            listeners?: number | null;
            name: string;
            /** Format: int64 */
            output_id: number;
            /** Format: int64 */
            sampled_at_unix_ms: number;
            /** @description Each server's part: the master's first, then the relays'. */
            servers: components["schemas"]["ServerPart"][];
            /** @description Whether every listener list was read: sessions are up to date. */
            sessions: boolean;
        };
        /** @description The live state of an output, as the engine reports it. */
        OutputStatus: {
            /** Format: int64 */
            bytes_sent: number;
            /** Format: int64 */
            connected_since_unix_ms?: number | null;
            /** Format: int64 */
            dropped_chunks: number;
            enabled: boolean;
            /** @description Why the last connection failed, while reconnecting. */
            error?: string | null;
            /** Format: int64 */
            id: number;
            name: string;
            state: components["schemas"]["OutputConnection"];
        };
        OutputView: {
            /** @description Its own settings (Icecast: the mount), without credentials. */
            config: Record<string, never>;
            /** @description The station details it sends instead of the station's. */
            details: components["schemas"]["DetailOverrides"];
            enabled: boolean;
            /** Format: int64 */
            encoder_profile_id: number;
            /** @description An HLS output's other bitrates. */
            extra_encoder_profile_ids: number[];
            /** Format: int64 */
            id: number;
            kind: components["schemas"]["OutputKind"];
            /**
             * @description Where listeners can play the stream (Icecast, and HLS once
             *     `HERON_HLS_PUBLIC_URL` is set).
             */
            listen_url?: string | null;
            metadata_enabled: boolean;
            name: string;
            /** @description Credentials set in the settings (e.g. `password`), never sent back. */
            secrets_set: string[];
            /**
             * Format: int64
             * @description The stream server it sends to (Icecast).
             */
            server_id?: number | null;
            status?: components["schemas"]["OutputStatus"] | null;
        };
        /** @description A span of a track's file in the medley. */
        Part: {
            /**
             * Format: int32
             * @description On the file's timeline.
             */
            from_ms: number;
            kind: components["schemas"]["PartKind"];
            /**
             * Format: int32
             * @description How far the part was moved in the medley from where the recipe puts
             *     it, negative for earlier. See [`layout`].
             */
            move_ms?: number;
            /**
             * Format: int32
             * @description A liner over the music: where in its gap the music passes from the
             *     hook before to the hook after, from the middle; positive for more of
             *     the liner over the hook before. See [`layout`].
             */
            shift_ms?: number;
            /** Format: int32 */
            to_ms: number;
            /** Format: int64 */
            track_id: number;
        };
        /** @enum {string} */
        PartKind: "hook" | "liner";
        /** @description A part, with what its track is. */
        PartView: {
            artist?: string | null;
            /**
             * Format: int32
             * @description The file's length, to keep the part within it.
             */
            duration_ms?: number | null;
            /**
             * Format: int32
             * @description On the file's timeline.
             */
            from_ms: number;
            kind: components["schemas"]["PartKind"];
            /**
             * Format: int32
             * @description How far it was moved in the medley, see `Part`.
             */
            move_ms: number;
            path: string;
            /**
             * Format: int32
             * @description A liner over the music: how its gap is shared, see `Part`.
             */
            shift_ms: number;
            title?: string | null;
            /** Format: int32 */
            to_ms: number;
            /** Format: int64 */
            track_id: number;
        };
        PasskeyRename: {
            name: string;
        };
        PasskeyView: {
            /** Format: int64 */
            created_at_unix_ms: number;
            /** Format: int64 */
            id: number;
            /** Format: int64 */
            last_used_at_unix_ms?: number | null;
            name: string;
        };
        PasswordChange: {
            current_password: string;
            new_password: string;
        };
        PasswordCheck: {
            /** @description Your password, asked again. */
            password: string;
        };
        /** @description A frozen chart in the list of past charts. */
        PastChart: {
            /** Format: int64 */
            from_unix_ms: number;
            key: string;
            number_one?: components["schemas"]["PastNumberOne"] | null;
            /**
             * Format: int32
             * @description Its tracks.
             */
            size: number;
            /** Format: int64 */
            to_unix_ms: number;
        };
        PastNumberOne: {
            artist?: string | null;
            title?: string | null;
            /** Format: int64 */
            track_id?: number | null;
        };
        /** @description When a schedule other than the default one plays. */
        Period: {
            /**
             * @description Station time, on the hour, excluded.
             * @example 2027-01-01T00:00:00
             */
            end: string;
            /**
             * @description Every year on these days and hours (the years are ignored); the
             *     range may run over the new year.
             */
            every_year?: boolean;
            /**
             * @description Station time, on the hour.
             * @example 2026-12-01T00:00:00
             */
            start: string;
        };
        /** @description The totals of a period. */
        PeriodTotals: {
            /**
             * Format: double
             * @description Mean of the listeners over the minutes measured.
             */
            average: number;
            /** Format: double */
            average_session_s?: number | null;
            /** @description The first day of the period (`YYYY-MM-DD`). */
            day: string;
            /**
             * Format: int32
             * @description Days with a minute measured.
             */
            days: number;
            /**
             * Format: double
             * @description Distinct listeners; for weeks and months, the average per day.
             */
            distinct_listeners?: number | null;
            /**
             * Format: int32
             * @description The hour (0 to 23), with `group=hour`.
             */
            hour?: number | null;
            /**
             * Format: int32
             * @description Distinct listeners of each day, added up.
             */
            listener_days?: number | null;
            /**
             * Format: double
             * @description Total listening hours.
             */
            listening_hours: number;
            /**
             * Format: int32
             * @description Minutes measured.
             */
            minutes: number;
            /** Format: int32 */
            peak: number;
            /**
             * Format: int32
             * @description Sessions of the minimum length started in the period; missing
             *     without listener lists.
             */
            sessions?: number | null;
        };
        PickRequest: {
            /** @description Tracks not to pick (those already in the plan). */
            exclude?: number[];
            kind: components["schemas"]["PartKind"];
            /** @description Where the liner goes, for a liner. */
            slot?: components["schemas"]["LinerSlot"];
        };
        /** @description Where a part goes in the medley, in ms on the medley's timeline. */
        Placed: {
            /**
             * Format: int32
             * @description Where it starts in the medley.
             */
            at_ms: number;
            /** Format: int32 */
            fade_in_ms: number;
            /** Format: int32 */
            fade_out_ms: number;
            /**
             * Format: int32
             * @description The span of its file played: the part's own, with the extensions
             *     under liners over the music.
             */
            from_ms: number;
            kind: components["schemas"]["PartKind"];
            /** @description A liner over the music: the music is lowered while it plays. */
            over: boolean;
            /** Format: int32 */
            to_ms: number;
        };
        PlannedMove: {
            /** @description Relative to the library root. */
            from: string;
            to: string;
            /** Format: int64 */
            track_id: number;
        };
        Planning: {
            by: components["schemas"]["By"];
            entries: components["schemas"]["PlanningEntry"][];
        };
        /** @description A week or a day of the planning. */
        PlanningEntry: {
            artist?: string | null;
            /** Format: int64 */
            artist_id?: number | null;
            /** @description The week or day of today. */
            current: boolean;
            /** @description The Monday of the week, or the day (`YYYY-MM-DD`). */
            date: string;
        };
        /** @description One play. */
        Play: {
            album?: string | null;
            artist?: string | null;
            /** @description The track's cover, as in track summaries. */
            cover_url?: string | null;
            deck: components["schemas"]["DeckName"];
            end_reason?: components["schemas"]["EndReason"] | null;
            /**
             * Format: int64
             * @description Missing while the track plays.
             */
            ended_at_unix_ms?: number | null;
            /** Format: int64 */
            id: number;
            /** Format: int32 */
            played_ms?: number | null;
            source: components["schemas"]["PlaySource"];
            /** Format: int64 */
            started_at_unix_ms: number;
            title?: string | null;
            /**
             * Format: int64
             * @description Missing for files outside the library, and tracks deleted since.
             */
            track_id?: number | null;
        };
        PlayFxRequest: {
            /** Format: int64 */
            track_id: number;
        };
        PlayFxResponse: {
            /** Format: int64 */
            entry_id: number;
        };
        /** @description When a track played, by day and by hour of the week. */
        PlayGrid: {
            /** @description The 30 days ending today, oldest first. */
            days: components["schemas"]["GridDay"][];
            /** @description The hours of the week with plays, by weekday then hour. */
            hours: components["schemas"]["GridHour"][];
            /** @description The first day of the hours' period. */
            hours_from: string;
            /** @description The IANA time zone of the dates and times. */
            time_zone: string;
            /** @description `2026-11-05`. */
            today: string;
        };
        /**
         * @description Why a track is played (`play_history.source`).
         * @enum {string}
         */
        PlaySource: "rotation" | "request" | "fallback" | "manual";
        /** @description A play's votes. */
        PlayVotes: {
            /** Format: int64 */
            dislikes: number;
            /** Format: int64 */
            likes: number;
            /** Format: int64 */
            play_id: number;
            /** Format: int64 */
            started_at_unix_ms: number;
        };
        /** @description Decks, queue and outputs of the engine. */
        PlayerState: {
            cued?: components["schemas"]["QueueEntry"] | null;
            cued_jingle?: components["schemas"]["QueueEntry"] | null;
            decks: components["schemas"]["DeckState"][];
            /** Format: int64 */
            engine_started_at_unix_ms: number;
            outputs: components["schemas"]["OutputStatus"][];
            paused: boolean;
            pending_jingle?: components["schemas"]["QueueEntry"] | null;
            /** @description After the cued track. */
            queue: components["schemas"]["QueueEntry"][];
            /**
             * Format: int64
             * @description Audio rendered since the engine started.
             */
            rendered_ms: number;
            /** Format: int64 */
            underruns: number;
        };
        /**
         * @description Playout settings, stored under `playout` in the `settings` table and
         *     pushed to the engine.
         */
        PlayoutSettings: {
            /**
             * @default {
             *       "fade_in": {
             *         "curve": "linear",
             *         "enabled": false,
             *         "level_pct": 0,
             *         "time_ms": 1000
             *       },
             *       "fade_out": {
             *         "curve": "linear",
             *         "enabled": true,
             *         "level_pct": 0,
             *         "time_ms": 2500
             *       },
             *       "fixed_ms": 2000,
             *       "min_track_ms": 20000,
             *       "mode": "auto",
             *       "skip_fade_ms": 1000
             *     }
             */
            crossfade: components["schemas"]["CrossfadeSettings"];
            /**
             * @default {
             *       "enabled": true,
             *       "max_gain_db": 12,
             *       "peak_ceiling_dbtp": -1,
             *       "target_lufs": -16
             *     }
             */
            loudness: components["schemas"]["LoudnessSettings"];
            /**
             * @default {
             *       "enabled": true,
             *       "timeout_ms": 20000
             *     }
             */
            silence_watchdog: components["schemas"]["SilenceWatchdogSettings"];
        };
        /** @description Plays that count of a track or an artist: on every station, and on each. */
        Plays: {
            /** Format: int64 */
            last_played_at_unix_ms?: number | null;
            /** Format: int64 */
            play_count: number;
            /** @description The stations it played on, by ID. */
            stations: components["schemas"]["StationPlays"][];
        };
        /** @description What to change; what is left out stays as it is. */
        Preferences: {
            /**
             * @description A language tag (`en`, `fr`…) or `system`. The API does not know which
             *     languages the web UI has: it falls back on the browser's for one it
             *     lacks.
             */
            language?: string | null;
            /** @description The On air page shows the whole queue, editable there. */
            on_air_whole_queue?: boolean | null;
            status_bar?: components["schemas"]["StatusBarSettings"] | null;
            theme?: components["schemas"]["Theme"] | null;
            width?: components["schemas"]["Width"] | null;
        };
        Preparation: {
            /**
             * @description Categories the files are put in (with this weight, also for files
             *     already in them).
             */
            add_categories?: components["schemas"]["CategoryShare"][];
            add_labels?: number[];
            file_ids: number[];
            /** @description A value of the mood scale, or `null` to clear it. Missing: kept. */
            mood?: string | null;
            /** @description Whether their tracks are new tracks (docs/api.md#new-tracks). */
            new?: boolean | null;
            /** @description Categories the files are taken out of. */
            remove_categories?: number[];
            remove_labels?: number[];
            /** @description A value of the sound code scale, or `null` to clear it. */
            sound_code?: string | null;
        };
        Prepared: {
            /**
             * Format: int64
             * @description Files prepared.
             */
            files: number;
        };
        PreviewRequest: {
            /** @description Whether the clock loops across hours. */
            looping?: boolean;
            /** @description The slots as edited, saved or not. */
            slots: components["schemas"]["ClockSlot"][];
        };
        ProgrammingChange: {
            /**
             * Format: double
             * @description The tempo, replacing the measured one; `null` goes back to it.
             */
            bpm?: number | null;
            /**
             * Format: int32
             * @description Their own same daypart on the following days, 0 to 7; `null` goes
             *     back to their categories'.
             */
            daypart_days?: number | null;
            /**
             * Format: int32
             * @description Their own daypart separation, 0 to 10 (0: off for them), in place
             *     of their categories', on every station; `null` goes back to their
             *     categories'. Missing: kept.
             */
            dayparts?: number | null;
            /**
             * @description Flags them for a careful check by hand, with what to check (at most
             *     500 characters, may be empty); `null` removes the flag.
             */
            flag_comment?: string | null;
            /** @description A value of the mood scale, or `null` to clear it. Missing: kept. */
            mood?: string | null;
            /** @description Marks them as new tracks, or not (docs/api.md#new-tracks). */
            new?: boolean | null;
            /**
             * Format: int32
             * @description The play ratio, in tenths, 1 to 10; 0 disables the tracks, which keep
             *     their ratio.
             */
            play_ratio?: number | null;
            selection: components["schemas"]["TrackSelection"];
            /** @description A value of the sound code scale, or `null` to clear it. */
            sound_code?: string | null;
            /**
             * Format: int64
             * @description `play_ratio` is their ratio on this station (0 disables them there),
             *     not their default. Operators and admins of the station.
             */
            station_id?: number | null;
        };
        /** @description What music programmers sort and separate tracks by. */
        ProgrammingSettings: {
            /**
             * @description Eras by year of first release, the first matching one applies.
             *     Empty: decades (`70s`, `80s`, `2000s`).
             * @default []
             */
            eras: components["schemas"]["Era"][];
            /**
             * Format: int32
             * @description A play counts (play counts, last played) when it lasted at least
             *     this long, so skipped tracks do not count. 0 counts every start.
             * @default 30
             */
            min_play_s: number;
            /**
             * @description The mood scale, in order (an energy from 1 to 5 by default).
             * @default [
             *       "1",
             *       "2",
             *       "3",
             *       "4",
             *       "5"
             *     ]
             */
            moods: string[];
            /**
             * @description The sound code scale, in order.
             * @default [
             *       "soft",
             *       "medium",
             *       "hard"
             *     ]
             */
            sound_codes: string[];
        };
        /** @description One play. */
        PublicPlay: {
            album?: string | null;
            artist?: string | null;
            /**
             * @description Whether that cover is a sexual or violent image, to blur or hide
             *     (docs/library.md#nsfw-covers).
             */
            cover_nsfw: boolean;
            /** @description Its cover, else the station's logo. */
            cover_url?: string | null;
            /**
             * Format: int64
             * @description Missing while the track plays.
             */
            ended_at_unix_ms?: number | null;
            musicbrainz?: components["schemas"]["MusicBrainzIds"] | null;
            /** @description Marked as new by the station, now. */
            new: boolean;
            /** Format: int64 */
            started_at_unix_ms: number;
            title?: string | null;
        };
        PublicQueue: {
            /** Format: int64 */
            server_time_unix_ms: number;
            /** @description In airing order; empty while the engine is unreachable. */
            upcoming: components["schemas"]["UpcomingTrack"][];
        };
        /** @description What plays on air. */
        PublicTrack: {
            album?: string | null;
            artist?: string | null;
            /**
             * @description Whether that cover is a sexual or violent image, to blur or hide
             *     (docs/library.md#nsfw-covers).
             */
            cover_nsfw: boolean;
            /** @description Its cover, else the station's logo (docs/api.md#public-endpoints). */
            cover_url?: string | null;
            dedication?: components["schemas"]["OnAirDedication"] | null;
            /**
             * Format: int64
             * @description From the cue-in to the cue-out.
             */
            duration_ms: number;
            match?: components["schemas"]["OnAirMatch"] | null;
            musicbrainz?: components["schemas"]["MusicBrainzIds"] | null;
            /** @description Marked as new by the station (docs/api.md#new-tracks). */
            new: boolean;
            /** Format: int64 */
            position_ms: number;
            /** Format: int64 */
            started_at_unix_ms: number;
            title?: string | null;
        };
        /** @description What a purge of the trash did. */
        PurgeReport: {
            /**
             * Format: int64
             * @description `None` when there was nothing to purge.
             */
            batch_id?: number | null;
            /**
             * Format: int64
             * @description Files removed from the trash (tracks' files and the files that
             *     went with them).
             */
            files: number;
            /**
             * Format: int64
             * @description Tracks removed for good.
             */
            tracks: number;
        };
        QueueEntry: {
            /**
             * Format: int64
             * @description Assigned by the engine. Never reused: a restarted engine resumes its
             *     saved queue with the same IDs and goes on from there.
             */
            entry_id: number;
            /**
             * Format: int64
             * @description A jingle of a clock slot linked to the next one: the entry of the
             *     track it announces, right after it. Removing that track removes the
             *     jingle, and moving either moves both.
             */
            linked_to?: number | null;
            /**
             * Format: int32
             * @description Where the next track starts, in ms from this entry's cue-in: the
             *     engine's transition into the entry after it. Missing from engines
             *     before it, and for the jingle over the cued track's intro: at its
             *     end.
             */
            next_start_ms?: number | null;
            track: components["schemas"]["QueuedTrack"];
        };
        /**
         * @description The queue manager. Until rotation and clockwheels (M6), it keeps the
         *     engine's queue filled with the least recently played tracks.
         */
        QueueSettings: {
            /**
             * @description Add tracks when the queue runs low. Off, the station plays silence
             *     once the queue is empty.
             * @default true
             */
            autofill: boolean;
            /**
             * Format: int32
             * @description Tracks kept waiting (cued and queued), 1 to 50.
             * @default 3
             */
            min_queued: number;
        };
        /** @description A track as the engine holds it. */
        QueuedTrack: {
            album?: string | null;
            artist?: string | null;
            /**
             * @description The rest of the entry before it (the second part of a shortened
             *     medley): not a new play.
             */
            continues: boolean;
            /**
             * Format: int32
             * @description Cue points the engine plays between, overrides applied.
             */
            cue_in_ms: number;
            /** Format: int32 */
            cue_out_ms: number;
            /** Format: int32 */
            duration_ms: number;
            /**
             * Format: int32
             * @description Where the intro ends (the vocals start), on the file's timeline.
             */
            intro_ms?: number | null;
            /** @description Sends no metadata (a jingle): the stream keeps the last track's. */
            no_metadata: boolean;
            /**
             * @description Plays on the FX player over the next track's intro, when it is long
             *     enough (a jingle).
             */
            over_intro: boolean;
            /** @description Relative to the library root. */
            path: string;
            source: components["schemas"]["PlaySource"];
            /**
             * Format: int64
             * @description An exact time (Unix ms): if it still waits then, the engine fades
             *     out what plays and starts it, dropping the entries before it.
             */
            start_at_unix_ms?: number | null;
            title?: string | null;
            /**
             * Format: int64
             * @description Library track, when the track comes from the library.
             */
            track_id?: number | null;
        };
        /** @description A gain ramp, in ms on its track's own timeline. */
        RampView: {
            curve: components["schemas"]["FadeCurve"];
            /** Format: int32 */
            length_ms: number;
            /**
             * Format: float
             * @description Level at the quiet end of the ramp, 0 to 1.
             */
            level: number;
            /** Format: int32 */
            start_ms: number;
        };
        /** @description A track in the week's ranking. */
        RankedTrack: {
            artist?: string | null;
            /** Format: int64 */
            dislikes: number;
            /** Format: int64 */
            likes: number;
            /**
             * Format: int64
             * @description Its plays with votes.
             */
            plays: number;
            /**
             * Format: double
             * @description The share of likes, 0 to 1.
             */
            share: number;
            title?: string | null;
            /** Format: int64 */
            track_id: number;
        };
        /** @description What an import of ratios found, and did. */
        RatioImport: {
            /**
             * Format: int64
             * @description Ratios set to another value, tracks disabled or enabled (none in a
             *     dry run).
             */
            changed: number;
            /** @description The columns of ratios: station codes, and `default`. */
            columns: string[];
            dry_run: boolean;
            /** @description The first 500. */
            invalid: components["schemas"]["InvalidValue"][];
            /** Format: int64 */
            invalid_total: number;
            /**
             * Format: int64
             * @description Rows matching one track.
             */
            matched: number;
            /** @description `path` or `filename`. */
            matched_by: string;
            /**
             * Format: int64
             * @description Rows read, the header aside.
             */
            rows: number;
            /** @description Columns that are neither a station's code nor `default`. */
            unknown_columns: string[];
            /** @description The first 500. */
            unmatched: components["schemas"]["UnmatchedRow"][];
            /** Format: int64 */
            unmatched_total: number;
            /**
             * Format: int64
             * @description Valid ratios in the rows matched.
             */
            values: number;
        };
        /** @description The calculation *Recalculate now* stored. */
        Recalculated: {
            /** Format: int64 */
            id: number;
        };
        /** @description How a medley is built. */
        Recipe: {
            /**
             * @description Categories the songs come from; none: every category the medley's
             *     stations can use.
             * @default []
             */
            category_ids: number[];
            /**
             * Format: int32
             * @description Overlap between two parts.
             * @default 500
             */
            crossfade_ms: number;
            /** @default inside */
            duck_attack_at: components["schemas"]["MedleyDuckPlace"];
            /**
             * Format: int32
             * @description How long the music takes to go down under a liner over it, and
             *     where.
             * @default 300
             */
            duck_attack_ms: number;
            /**
             * Format: double
             * @description How much the music goes down under a liner played over it.
             * @default -10
             */
            duck_db: number;
            /** @default across */
            duck_release_at: components["schemas"]["MedleyDuckPlace"];
            /**
             * Format: int32
             * @description How long the music takes to come back up, and where.
             * @default 300
             */
            duck_release_ms: number;
            /** @default linear */
            fade_in_curve: components["schemas"]["MedleyFadeCurve"];
            /**
             * Format: int32
             * @description How long the music fades in at the start; 0 for no fade-in.
             * @default 0
             */
            fade_in_ms: number;
            /** @default linear */
            fade_out_curve: components["schemas"]["MedleyFadeCurve"];
            /**
             * Format: int32
             * @description How long the music fades out at the end; 0 for no fade-out.
             * @default 0
             */
            fade_out_ms: number;
            /**
             * Format: int32
             * @description Hooks longer than this are left out too: a hook is never cut.
             * @default 8000
             */
            hook_max_ms: number;
            /**
             * Format: int32
             * @description Hooks shorter than this are left out.
             * @default 4000
             */
            hook_min_ms: number;
            /**
             * Format: int32
             * @description How many hooks.
             * @default 3
             */
            hooks: number;
            /**
             * Format: int64
             * @description Only the songs with this label, when set.
             * @default null
             */
            label_id: number | null;
            /** @default true */
            liner_at_end: boolean;
            /** @default true */
            liner_at_start: boolean;
            /**
             * Format: int32
             * @description A liner after every this many hooks.
             * @default 1
             */
            liner_every: number;
            /** @default between */
            liner_mode: components["schemas"]["LinerMode"];
            /**
             * @description Liners between or over the hooks, from the categories of the medley
             *     settings; off for none.
             * @default true
             */
            liners: boolean;
            /** @default picked */
            order: components["schemas"]["HookOrder"];
        };
        RecoveryCodes: {
            /** @description Shown once. */
            recovery_codes: string[];
        };
        RefuseDedication: {
            reason?: components["schemas"]["DedicationReason"] | null;
        };
        RefuseRequest: {
            album_key: string;
        };
        /** @description What a MusicBrainz relationships lookup found. */
        RelationsReport: {
            /**
             * Format: int64
             * @description Artists with a MusicBrainz ID looked up.
             */
            artists: number;
            /**
             * Format: int64
             * @description Lookups that failed (tried again next time).
             */
            failed: number;
            /**
             * Format: int64
             * @description New suggestions, between two artists of the station.
             */
            suggestions: number;
        };
        /** @description A mount a relay repeats. */
        RelayMount: {
            /** @description The mount on the master. */
            mount: string;
            /** @description Its name on the relay, when it differs. */
            relay_mount?: string | null;
        };
        ReleaseChoice: {
            /**
             * @description Fields corrected by hand (title, artist, album, album_artist, year,
             *     track, disc), written over the release's tags; `null` removes one.
             */
            fixes?: {
                [key: string]: string | null;
            };
            recording_id: string;
            release_id: string;
        };
        /** @description A track's tags, and those a release would give it. */
        ReleasePreview: {
            applied: components["schemas"]["StagedTags"];
            own: components["schemas"]["StagedTags"];
        };
        /** @description A track taken out of a chart. */
        Removed: {
            artist?: string | null;
            /** Format: int64 */
            removed_at_unix_ms: number;
            /** @description Who took it out; missing once the user is deleted. */
            removed_by?: string | null;
            title?: string | null;
            /** Format: int64 */
            track_id: number;
        };
        RenderRequest: {
            parts: components["schemas"]["Part"][];
        };
        ReplaceSelection: {
            /** @description Replace even the files whose audio is not their track's. */
            confirm?: boolean;
            file_ids: number[];
        };
        /** @description A track a listener can request. */
        RequestableTrack: {
            artist?: string | null;
            title?: string | null;
            /** Format: int64 */
            track_id: number;
        };
        /** @description What a restore did. */
        RestoreReport: {
            /** @description The backup taken just before. */
            before_restore: string;
            /**
             * @description Rows left out, by table: they name a track or an artist the library
             *     does not have.
             */
            left_out: {
                [key: string]: number;
            };
            /** @description The artists that were not found (the first 100). */
            missing_artists: string[];
            missing_artists_total: number;
            /** @description The library paths that were not found (the first 100). */
            missing_tracks: string[];
            missing_tracks_total: number;
            /** @description Rows written, by table. */
            restored: {
                [key: string]: number;
            };
        };
        RestrictionInput: {
            enabled?: boolean;
            note?: string | null;
            rule: components["schemas"]["Rule"];
            /**
             * @description The stations it applies to, empty for every station: every station
             *     when left out on creation, kept when left out on a change.
             */
            station_ids?: number[] | null;
            target: components["schemas"]["Target"];
        };
        RestrictionView: {
            enabled: boolean;
            /** Format: int64 */
            id: number;
            note?: string | null;
            rule: components["schemas"]["Rule"];
            /** @description The stations it applies to; empty: every station. */
            station_ids: number[];
            target: components["schemas"]["Target"];
            /** @description The track (`artist – title`), artist or category, for people. */
            target_name?: string | null;
        };
        /** @description A release a track may be on, from AcoustID. */
        ReviewCandidate: {
            /** @description The album's earliest release date among the editions found. */
            album_date?: string | null;
            album_kind?: components["schemas"]["AlbumKind"] | null;
            artist?: string | null;
            country?: string | null;
            /** @description `YYYY-MM-DD`, `YYYY-MM` or `YYYY`. */
            date?: string | null;
            /** Format: int32 */
            disc?: number | null;
            /**
             * Format: int32
             * @description How many editions of the album were found with the recording.
             */
            editions?: number | null;
            /** @description The release's medium format ("CD", "Digital Media"…). */
            format?: string | null;
            /**
             * Format: int32
             * @description The recording's length, when known.
             */
            length_ms?: number | null;
            recording_id: string;
            release_group_id?: string | null;
            release_group_title?: string | null;
            release_id: string;
            release_title?: string | null;
            /** Format: double */
            score: number;
            /** @description The recording's title and artist, when known. */
            title?: string | null;
            /** Format: int32 */
            track?: number | null;
            /** Format: int32 */
            track_count?: number | null;
        };
        ReviewItem: {
            /** @description Best first. */
            candidates: components["schemas"]["ReviewCandidate"][];
            /** @description Why the identification was not applied. */
            reason?: string | null;
            /** Format: double */
            score?: number | null;
            track: components["schemas"]["TrackSummary"];
        };
        ReviewPage: {
            items: components["schemas"]["ReviewItem"][];
            /** Format: int64 */
            total: number;
        };
        /**
         * @description What a user may do. Each role can do everything the previous one can.
         * @enum {string}
         */
        Role: "viewer" | "operator" | "admin";
        /** @description A track rotation queued, and why. */
        RotationPick: {
            artist?: string | null;
            explanation: components["schemas"]["Explanation"];
            /** @description The tracks its play ratio held back (`explanation.held_by_ratio`). */
            held_tracks: components["schemas"]["TrackLabel"][];
            /** Format: int64 */
            id: number;
            /** Format: int64 */
            planned_at_unix_ms: number;
            /**
             * Format: int64
             * @description When it started; missing until then, or if it never played.
             */
            played_at_unix_ms?: number | null;
            title?: string | null;
            /**
             * Format: int64
             * @description Missing once the track is deleted.
             */
            track_id?: number | null;
        };
        /** @description Station-wide rotation settings, stored under the `rotation` settings name. */
        RotationSettings: {
            /**
             * @description Rules across stations: off by default.
             * @default {
             *       "artist_min": 0,
             *       "station_ids": [],
             *       "title_min": 0,
             *       "track_min": 0
             *     }
             */
            across: components["schemas"]["AcrossStations"];
            /**
             * Format: int32
             * @description The station's division of the day for daypart separation: 4
             *     dayparts of 6 hours, or 6 of 4 hours. The separation itself is each
             *     category's.
             * @default 4
             */
            daypart_count: number;
            /**
             * @description The draw depth of the categories and slots that set none of their
             *     own, and of hours without a clock.
             * @default {
             *       "max_pct": 50,
             *       "start_pct": 20
             *     }
             */
            draw: components["schemas"]["DrawDepth"];
            /** @default null */
            fallback_category_id: components["schemas"]["u64"] | null;
            /** @default null */
            filler_category_id: components["schemas"]["u64"] | null;
            /**
             * @description Categories whose tracks are kept out of the station's library (hours
             *     without a clock, the fallback without a category), even when another
             *     of their categories is the station's: tracks set aside.
             * @default []
             */
            kept_out_category_ids: components["schemas"]["u64"][];
            /**
             * @description The jingle in front of new tracks (`docs/rotation.md#new-tracks-jingle`).
             * @default {
             *       "every_minutes": 30,
             *       "jingle_category_id": null
             *     }
             */
            new_tracks: components["schemas"]["NewTracks"];
            /**
             * @default {
             *       "album_min": 60,
             *       "artist_min": 120,
             *       "title_min": 240,
             *       "track_min": 240
             *     }
             */
            separation: components["schemas"]["StationWindows"];
            /**
             * @default {
             *       "play_factor": 1,
             *       "request_factor": 1
             *     }
             */
            weights: components["schemas"]["WeightSettings"];
        };
        Rule: {
            /** @description ISO 8601: 1 = Monday … 7 = Sunday. */
            days: number[];
            /**
             * Format: int32
             * @description 1 to 24, excluded. At or before `start_hour`, the hours run past
             *     midnight and belong to the day they start on: Friday 22 to 2
             *     covers Saturday 01:30.
             */
            end_hour: number;
            /** @enum {string} */
            kind: "daypart";
            mode: components["schemas"]["Mode"];
            /**
             * Format: int32
             * @description 0 to 23.
             */
            start_hour: number;
        } | {
            /** Format: date */
            end: string;
            /**
             * @description Every year on these days and months (the years are ignored);
             *     the range may run over the new year.
             */
            every_year: boolean;
            /** @enum {string} */
            kind: "date_range";
            mode: components["schemas"]["Mode"];
            /** Format: date */
            start: string;
        } | {
            category_id: components["schemas"]["u64"];
            /** @enum {string} */
            kind: "not_after";
        };
        Runtime: {
            clock: components["schemas"]["ClockStatus"];
            /**
             * Format: int32
             * @description Logical cores of the machine the API runs on.
             */
            cpu_cores: number;
            hosts: components["schemas"]["ServiceHost"][];
            /**
             * Format: int64
             * @description Its memory, in MiB.
             */
            memory_mib: number;
            /** @description The `TZ` of the API's environment. */
            timezone?: string | null;
        };
        /** @description Outcome of one scan, logged and served by `/api/v1/library/status`. */
        ScanReport: {
            /** Format: int64 */
            added: number;
            /**
             * Format: int64
             * @description Files modified too recently (probably still being copied).
             */
            deferred: number;
            /** Format: int64 */
            duration_ms: number;
            /**
             * Format: int64
             * @description Analysis jobs queued.
             */
            enqueued: number;
            /**
             * Format: int64
             * @description Files that could not be read.
             */
            failed: number;
            /**
             * Format: int64
             * @description Audio files found on disk.
             */
            files: number;
            /** Format: int64 */
            finished_at_unix: number;
            /**
             * Format: int64
             * @description Tracks newly marked missing.
             */
            missing: number;
            /**
             * Format: int64
             * @description Files found under a new path (same content as a missing track).
             */
            moved: number;
            /**
             * Format: int64
             * @description Unchanged files read again for details an older scanner did not
             *     read (bitrate, genre, …), without being analyzed again.
             */
            refreshed: number;
            /**
             * Format: int64
             * @description Missing tracks whose file is back.
             */
            restored: number;
            /** Format: int64 */
            unchanged: number;
            /** Format: int64 */
            updated: number;
        };
        /** @description A schedule, without its hours. */
        ScheduleSummary: {
            /**
             * Format: int32
             * @description Hours of the week it paints with a clock.
             */
            hours: number;
            /** Format: int64 */
            id: number;
            is_default: boolean;
            /** @description Empty for the default schedule. */
            name: string;
            /** @description When it plays; empty for the default schedule. */
            periods: components["schemas"]["Period"][];
        };
        ScheduleUpdate: {
            hours: components["schemas"]["ScheduledHour"][];
            /** @description Ignored for the default schedule. */
            name?: string | null;
            /** @description Refused on the default schedule. */
            periods?: components["schemas"]["Period"][];
        };
        ScheduleView: {
            hours: components["schemas"]["ScheduledHour"][];
            /** Format: int64 */
            id: number;
            is_default: boolean;
            name: string;
            periods: components["schemas"]["Period"][];
        };
        ScheduledHour: {
            /** Format: int64 */
            clock_id: number;
            /**
             * Format: int32
             * @description ISO 8601: 1 = Monday … 7 = Sunday.
             */
            day_of_week: number;
            /**
             * Format: int32
             * @description 0 to 23, station time.
             */
            hour: number;
        };
        Schedules: {
            /**
             * Format: int64
             * @description The schedule playing now.
             */
            active_id: number;
            next_change?: components["schemas"]["NextChange"] | null;
            /** @description The default schedule first, then the others by name. */
            schedules: components["schemas"]["ScheduleSummary"][];
        };
        /** @description What the fit search did at the end of an attempt. */
        SearchStats: {
            /**
             * @description Too many combinations (over 200 000): only the first tracks of
             *     each slot were tried.
             */
            capped: boolean;
            /**
             * Format: int64
             * @description Combinations tried, and of them those landing in the window.
             */
            combinations: number;
            /** @description One of them replaced the attempt's ending. */
            found: boolean;
            /** Format: int64 */
            landing: number;
            options: number[];
            /**
             * Format: int32
             * @description The best combinations played again with the real rules.
             */
            played_again: number;
            /**
             * @description The slots searched (from 0, in their clock), and the tracks each
             *     could play.
             */
            slots: number[];
        };
        /**
         * @description A way to finish signing in.
         * @enum {string}
         */
        SecondFactor: "totp" | "webauthn" | "recovery";
        /** @description A sign-in waiting for its second factor. */
        SecondFactorNeeded: {
            /** @description The factors the user can finish signing in with. */
            second_factor: components["schemas"]["SecondFactor"][];
        };
        /** @description What an action on a selection did. */
        SelectionResult: {
            /**
             * Format: int64
             * @description Changes made (a label added to a track counts once).
             */
            changed: number;
            /**
             * Format: int64
             * @description Tracks selected.
             */
            tracks: number;
        };
        SendDay: {
            /** @description `YYYY-MM-DD`, in the station's time zone, today at the latest. */
            day: string;
        };
        /**
         * @description Separation windows overridden by a category or a clock slot; missing
         *     ones are inherited.
         */
        SeparationOverrides: {
            /** Format: int32 */
            album_min?: number | null;
            /** Format: int32 */
            artist_min?: number | null;
            /**
             * Format: int32
             * @description The same daypart on the following days: a category's own (none or
             *     0: off), never a clock slot's.
             */
            daypart_days?: number | null;
            /**
             * Format: int32
             * @description Daypart separation: a category's own (none or 0: off), never a
             *     clock slot's.
             */
            dayparts?: number | null;
            /**
             * Format: int32
             * @description The draw depth's maximum, in percent, 1 to 100.
             */
            draw_max_pct?: number | null;
            /**
             * Format: int32
             * @description The draw depth's start, in percent, 1 to 100.
             */
            draw_start_pct?: number | null;
            /** Format: int32 */
            title_min?: number | null;
            /** Format: int32 */
            track_min?: number | null;
        };
        /**
         * @description A separation rule.
         * @enum {string}
         */
        SeparationRule: "track" | "title" | "artist" | "album" | "daypart" | "daypart_days";
        /** @enum {string} */
        ServerKind: "icecast";
        /** @description A stream server's listeners at the last minute. */
        ServerListeners: {
            error?: string | null;
            /** Format: int32 */
            listeners?: number | null;
            name: string;
            /**
             * Format: int64
             * @description The master it relays, for a relay.
             */
            relay_of?: number | null;
            /** Format: int64 */
            server_id: number;
        };
        /**
         * @description A server's part of an output's listeners at the last minute: its
         *     master, or a relay.
         */
        ServerPart: {
            error?: string | null;
            /**
             * Format: int32
             * @description Missing when the server could not be read.
             */
            listeners?: number | null;
            name: string;
            /**
             * Format: int64
             * @description The master it relays, for a relay.
             */
            relay_of?: number | null;
            /** Format: int64 */
            server_id: number;
            /** @description Whether its listener list was read. */
            sessions: boolean;
        };
        /** @description An output or a relay using a server. */
        ServerUse: {
            /** Format: int64 */
            id: number;
            name: string;
        };
        ServiceConfig: {
            instance?: string | null;
            items: components["schemas"]["ConfigItem"][];
            service: string;
        };
        /** @description The machine a service runs on (admins). */
        ServiceHost: {
            arch?: string | null;
            container: boolean;
            instance?: string | null;
            kernel?: string | null;
            os?: string | null;
            service: string;
            /**
             * Format: int64
             * @description How long it has been running, in seconds.
             */
            uptime_seconds?: number | null;
        };
        /** @description A Heron service and whether it runs. */
        ServiceInfo: {
            build_date?: string | null;
            /** @description The station's code for an engine, the host name for the others. */
            instance?: string | null;
            revision?: string | null;
            /** @description Answering now: the engine reachable, a worker's heartbeat recent. */
            running: boolean;
            /** @description `heron-api`, `heron-engine`, `heron-analyzer` or `heron-librarian`. */
            service: string;
            /** @description Missing when the service was never seen or does not say. */
            version?: string | null;
        };
        /** @description Sessions by length. */
        SessionLengths: {
            /** Format: int32 */
            from_1_to_5_min: number;
            /** Format: int32 */
            from_30_min_to_2_h: number;
            /** Format: int32 */
            from_5_to_30_min: number;
            /** Format: int32 */
            over_2_h: number;
            /** Format: int32 */
            under_1_min: number;
        };
        /** @description A country, device or player over a period. */
        Share: {
            kind: components["schemas"]["ShareKind"];
            /**
             * Format: double
             * @description Its share of the listeners, 0 to 1.
             */
            listener_share: number;
            /**
             * Format: int32
             * @description Distinct listeners of each day, added up.
             */
            listeners: number;
            /**
             * @description The country code (`FR`), the device (`mobile`, `desktop`,
             *     `smart_speaker`, `car`, `tv`) or the player family; missing for
             *     *Unknown* and *Other*.
             */
            name?: string | null;
            /** Format: int32 */
            sessions: number;
            /**
             * Format: double
             * @description Time spent listening, in hours.
             */
            ttsl_hours: number;
            /**
             * Format: double
             * @description Its share of the time spent listening, 0 to 1.
             */
            ttsl_share: number;
        };
        /** @enum {string} */
        ShareKind: "named" | "unknown" | "other";
        /** @description A top's show on now, or its next one. */
        ShowPlan: {
            /** @description Its programme is built: the one on air. Else what would be built now. */
            built: boolean;
            /** Format: int64 */
            closes_at_unix_ms: number;
            items: components["schemas"]["Item"][];
            /** Format: int64 */
            jingles_ms: number;
            /** @description The chart it plays; `null` without one. */
            key?: string | null;
            /** @description The ranks left out to fit the slot. */
            left_out: number[];
            /** Format: int64 */
            music_ms: number;
            /** Format: int64 */
            new_release_ms: number;
            /** Format: int64 */
            opens_at_unix_ms: number;
            /** Format: int64 */
            total_ms: number;
        };
        /** @description What the gateway and the widgets know of a show on a station. */
        ShowPublic: {
            closed: components["schemas"]["Closed"];
            /** @description `null`: the widget's own sentence. */
            closed_message?: string | null;
            color: string;
            /** @description Off: closed whatever its hours. */
            enabled: boolean;
            hours: components["schemas"]["HourRange"][];
            /**
             * @description Its name in the gateway's routes: the module's key, or `top-{id}`
             *     for a top. Empty from an older API: the module's key.
             */
            key?: string;
            module: components["schemas"]["Module"];
            /**
             * @description Its openings, for a show set by dates (a top): they replace
             *     `hours`.
             */
            openings?: components["schemas"]["Opening"][] | null;
            page_url?: string | null;
            small_widget: boolean;
            /**
             * @description The show's own live data (the current match, the day's dedications);
             *     `null` until the show adds it.
             */
            state: Record<string, never>;
            /** @description The station's time zone (IANA). */
            timezone: string;
            /**
             * @description The title on the website; `null`: the show's name in the listener's
             *     language.
             */
            title?: string | null;
        };
        /** @description A show's settings on a station. */
        ShowSettings: {
            /**
             * @description Open during its hours; off, it stays closed.
             * @default true
             */
            enabled: boolean;
            /**
             * @description In the station's time zone.
             * @default []
             */
            hours: components["schemas"]["HourRange"][];
            /**
             * @default {
             *       "events": {},
             *       "language": "en",
             *       "lead_minutes": 60,
             *       "webhook_ids": []
             *     }
             */
            notifications: components["schemas"]["NotificationSettings"];
            /**
             * @default {
             *       "closed": "message",
             *       "closed_message": "",
             *       "color": "#c62828",
             *       "page_url": null,
             *       "small_widget": true,
             *       "title": ""
             *     }
             */
            website: components["schemas"]["WebsiteSettings"];
        };
        /** @description Whether a show is open now, and its next change. */
        ShowStatus: {
            /**
             * Format: int64
             * @description While open: when it closes.
             */
            closes_at_unix_ms?: number | null;
            /**
             * Format: int64
             * @description When it opens next (after it closes, while open); none within a week.
             */
            next_opening_unix_ms?: number | null;
            open: boolean;
        };
        /** @description A show on a station. */
        ShowView: {
            module: components["schemas"]["Module"];
            settings: components["schemas"]["ShowSettings"];
            /** @description Now. */
            status: components["schemas"]["ShowStatus"];
            /** @description The station's time zone (IANA), which the hours follow. */
            timezone: string;
            /** @description The station's webhooks, by name, to choose from. */
            webhooks: components["schemas"]["WebhookChoice"][];
        };
        /**
         * @description The engine's silence watchdog: after this long of silence on the master
         *     bus (below −50 dBFS), it skips to the next track, then to the fallback
         *     directory if the silence goes on.
         */
        SilenceWatchdogSettings: {
            /** @default true */
            enabled: boolean;
            /**
             * Format: int32
             * @description Longer than the analysis' longest silence inside a track (15 s), so
             *     it never cuts a track the analysis kept whole.
             * @default 20000
             */
            timeout_ms: number;
        };
        SimulatedPick: {
            explanation: components["schemas"]["Explanation"];
            /** Format: int32 */
            length_ms: number;
            /** Format: int64 */
            start_unix_ms: number;
            track_id: components["schemas"]["u64"];
        };
        Simulation: {
            /** Format: int64 */
            end_unix_ms: number;
            /**
             * Format: int32
             * @description Minutes nothing could be picked (restrictions forbade every track):
             *     the engine's fallback directory would play.
             */
            gap_minutes: number;
            picks: components["schemas"]["SimulatedPick"][];
            /** Format: int64 */
            start_unix_ms: number;
            /**
             * @description Picks per relaxation step, 0 to 12: every pick past step 0 is a
             *     logged relaxation.
             */
            steps: number[];
            violations: components["schemas"]["Violation"][];
        };
        SimulationReport: {
            /** Format: int64 */
            seed: number;
            simulation: components["schemas"]["Simulation"];
            /** @description The tracks picked. */
            tracks: components["schemas"]["TrackLabel"][];
        };
        SimulationRequest: {
            /**
             * Format: int64
             * @description Runs this clock at every hour instead of the schedule.
             */
            clock_id?: number | null;
            /**
             * Format: int32
             * @description 1 to 168 (a week, the default).
             */
            hours?: number | null;
            /**
             * Format: int64
             * @description To replay a simulation; random by default.
             */
            seed?: number | null;
            /**
             * Format: int64
             * @description Now by default, after the plays so far.
             */
            start_unix_ms?: number | null;
        };
        /**
         * @description Why a slot was passed over.
         * @enum {string}
         */
        SkipReason: "nothing_allowed" | "same_type_in_a_row" | "module_off" | "linked_track_after_hour" | "linked_track_not_found" | "exact_time_due" | "no_longer_fits" | "exact_time_passed";
        SkippedFile: {
            path: string;
            reason: string;
        };
        SkippedSlot: {
            category_id: components["schemas"]["u64"];
            /** @description Missing in picks logged before reasons were (nothing allowed). */
            reason?: components["schemas"]["SkipReason"];
            /** Format: int32 */
            slot: number;
        };
        /**
         * @description How often a top's show comes.
         * @enum {string}
         */
        SlotEvery: "day" | "week" | "month";
        /**
         * @description Which of the month's days: the 1st Sunday, the last.
         * @enum {string}
         */
        SlotNth: "first" | "second" | "third" | "fourth" | "last";
        /** @description A slot as it will sound. */
        SlotPreview: {
            /**
             * Format: int32
             * @description Their average playable length; missing for an empty category.
             */
            average_ms?: number | null;
            /**
             * @description Expected to start after the hour ends: it will not play (never for
             *     a looping clock).
             */
            beyond_hour: boolean;
            /**
             * Format: double
             * @description Times an hour of this clock calls the category.
             */
            calls_per_hour: number;
            /** Format: int64 */
            category_id: number;
            category_name?: string | null;
            color?: string | null;
            /**
             * Format: int64
             * @description When the slot is expected to start, from the top of the hour.
             */
            expected_start_ms: number;
            /**
             * Format: int32
             * @description Tracks the category needs so its tracks are not repeated within
             *     the track window without relaxation.
             */
            needed_tracks: number;
            /** @description The category has fewer tracks than it needs: expect relaxations. */
            short: boolean;
            /**
             * Format: int32
             * @description Tracks of the category rotation may pick (playable).
             */
            tracks: number;
            /** @description Windows the slot applies (rotation settings, category, slot). */
            windows: components["schemas"]["Windows"];
        };
        /**
         * @description What a file of the buffer zone is imported as, when not its
         *     identification (as stored in `staged_files.choice`).
         */
        StagedChoice: {
            /** Format: int32 */
            disc?: number | null;
            /** @enum {string} */
            kind: "release";
            recording_id: string;
            release_id: string;
            /** Format: int32 */
            track?: number | null;
        } | {
            /** @enum {string} */
            kind: "own";
        } | {
            album?: string | null;
            artist: string;
            /** @enum {string} */
            kind: "search";
            /** @description The kinds of album to look on; none means studio albums. */
            kinds?: components["schemas"]["AlbumKind"][];
            title: string;
        };
        StagedFile: {
            /** @description Releases it may be on, best first. */
            candidates: components["schemas"]["ReviewCandidate"][];
            /** @description Categories the track is put in when imported. */
            categories: components["schemas"]["TrackCategory"][];
            choice?: components["schemas"]["StagedChoice"] | null;
            /** Format: int64 */
            created_at_unix_ms: number;
            /** Format: int64 */
            duplicate_of_file_id?: number | null;
            /** Format: int64 */
            duplicate_of_track_id?: number | null;
            /** Format: int32 */
            duration_ms?: number | null;
            error?: string | null;
            /** @description Why it should be looked at before it is imported. */
            flags: components["schemas"]["StagedFlag"][];
            /** Format: int64 */
            group_id: number;
            /** Format: int64 */
            id: number;
            identification?: components["schemas"]["StagedIdentificationView"] | null;
            /** @description Labels the track gets when imported. */
            labels: components["schemas"]["LabelRef"][];
            mood?: string | null;
            /** @description Its path in the upload, or in the incoming folder. */
            name: string;
            /** @description Its track is a new track (docs/api.md#new-tracks). */
            new: boolean;
            own_tags?: components["schemas"]["StagedTags"] | null;
            /** @description Where the layout would file it in the library today. */
            planned_path?: string | null;
            /**
             * Format: int64
             * @description Bytes received so far, while it is uploaded.
             */
            received?: number | null;
            /** @description The release it is imported as (its cover is on the Cover Art Archive). */
            release_id?: string | null;
            replacement?: components["schemas"]["StagedReplacement"] | null;
            /**
             * Format: int64
             * @description The track whose file it is to replace, when uploaded for one.
             */
            replaces_track_id?: number | null;
            /** Format: int64 */
            size: number;
            sound_code?: string | null;
            status: components["schemas"]["StagedStatus"];
            /** @description Fields edited by hand, on top of the tags it gets otherwise. */
            tag_edits: {
                [key: string]: string | null;
            };
            tags?: components["schemas"]["StagedTags"] | null;
            /**
             * Format: int64
             * @description The track it became.
             */
            track_id?: number | null;
            uploaded_by?: string | null;
        };
        /**
         * @description Why a file of the buffer zone should be looked at before it is imported.
         * @enum {string}
         */
        StagedFlag: "duplicate_in_library" | "duplicate_in_buffer" | "same_recording_in_library" | "undecodable" | "too_short" | "unsupported_format" | "broken_seek_table" | "damaged_audio" | "mixed_streams";
        StagedGroup: {
            /** Format: int64 */
            created_at_unix_ms: number;
            created_by?: string | null;
            files: components["schemas"]["StagedFile"][];
            /** Format: int64 */
            id: number;
            name: string;
            source: components["schemas"]["GroupSource"];
        };
        /**
         * @description The outcome of identifying a file of the buffer zone.
         * @enum {string}
         */
        StagedIdentificationStatus: "identified" | "needs_review" | "off";
        StagedIdentificationView: {
            /** @description Why it needs review. */
            reason?: string | null;
            recording_id?: string | null;
            release_id?: string | null;
            /** Format: double */
            score?: number | null;
            status: components["schemas"]["StagedIdentificationStatus"];
        };
        /**
         * @description How a buffer file's audio compares with the track whose file it is to
         *     replace (`staged_files.replacement`).
         */
        StagedReplacement: {
            /**
             * Format: int32
             * @description Milliseconds to add to a time in the track's file to get the same
             *     sound in this one.
             */
            offset_ms?: number | null;
            /** @description Why they could not be compared, when they could not. */
            reason?: string | null;
            /**
             * @description Whether the audio is the track's: its points then move by
             *     `offset_ms`. Otherwise a replacement needs a confirmation.
             */
            same_audio: boolean;
            /**
             * Format: double
             * @description The correlation of the two files' loudness, −1 to 1.
             */
            score: number;
            /**
             * Format: int64
             * @description The track compared with.
             */
            track_id: number;
        };
        /** @enum {string} */
        StagedStatus: "receiving" | "identifying" | "ready" | "importing" | "imported" | "discarded" | "failed" | "replacing" | "replaced";
        StagedTagEdit: {
            file_ids: number[];
            /** @description Fields given back the value they had before they were edited. */
            reset?: components["schemas"]["TagField"][];
            /**
             * @description Fields set to the same value on every file; `null` removes the
             *     field. Fields left out keep each file's value.
             */
            set?: {
                [key: string]: string | null;
            };
        };
        /** @description The tags of a file, as read or as they would be written. */
        StagedTags: {
            album?: string | null;
            album_artist?: string | null;
            artist?: string | null;
            compilation: boolean;
            date?: string | null;
            /** Format: int32 */
            disc?: number | null;
            /** Format: int32 */
            disc_total?: number | null;
            title?: string | null;
            /** Format: int32 */
            track?: number | null;
            /** Format: int32 */
            track_total?: number | null;
        };
        StationAudience: components["schemas"]["StationRef"] & {
            current: components["schemas"]["Audience"];
            previous: components["schemas"]["Audience"];
        };
        StationDays: components["schemas"]["StationRef"] & {
            periods: components["schemas"]["PeriodTotals"][];
        };
        StationHours: components["schemas"]["StationRef"] & {
            hours: components["schemas"]["HourOfDay"][];
        };
        /** @description A station as stored. */
        StationInfo: {
            /**
             * @description Short and unique: lowercase letters and digits. Set once for the
             *     stations after the first: it names their engine's variable.
             */
            code: string;
            /**
             * @description A disabled station is not fed: its engine plays what it has
             *     queued, then its fallback directory.
             */
            enabled: boolean;
            /** @description Whether that variable is set: a station without it is off the air. */
            engine_configured: boolean;
            /**
             * @description The code of the station that already has this station's engine
             *     address: two stations never share an engine, so this one is off
             *     the air.
             */
            engine_taken_by?: string | null;
            /**
             * @description The variable of `heron-api`'s environment that holds its engine's
             *     gRPC address: `HERON_ENGINE_URL` for the first station,
             *     `HERON_ENGINE_URL_<CODE>` for the others.
             */
            engine_variable: string;
            /** Format: int64 */
            id: number;
            name: string;
            /** Format: int32 */
            position: number;
        };
        /** @description A station's modules. */
        StationModules: {
            /** @description The installation's switches: off here is off for every station. */
            installation: components["schemas"]["Modules"];
            /** @description What is on for the station: on at both levels. */
            on: components["schemas"]["Modules"];
            /** @description The station's own switches. */
            station: components["schemas"]["Modules"];
        };
        /** @description A station's listeners at the last minute. */
        StationNow: components["schemas"]["StationRef"] & {
            /**
             * Format: int32
             * @description Its outputs' listeners added up; missing when none could be read.
             */
            total?: number | null;
        };
        StationPlays: {
            /** Format: int64 */
            last_played_at_unix_ms?: number | null;
            /** Format: int64 */
            play_count: number;
            /** Format: int64 */
            station_id: number;
        };
        /** @description A track's play ratio on a station. */
        StationRatio: {
            /**
             * Format: int32
             * @description Its counter there, 10 down to 1 (the track's page only).
             */
            counter?: number | null;
            /** Format: int64 */
            disabled_at_unix_ms?: number | null;
            /** @description Who disabled it there (a username), while it is. */
            disabled_by?: string | null;
            /** @description Off: disabled on this station only. */
            enabled: boolean;
            /**
             * Format: int32
             * @description The station's own, in tenths, 1 to 10, kept while the track is
             *     disabled there; `null`: the track's default.
             */
            play_ratio?: number | null;
            /**
             * Format: int32
             * @description What rotation uses there: 0 when the track is disabled there or
             *     everywhere.
             */
            ratio: number;
            /** Format: int64 */
            station_id: number;
        };
        /** @description A station of the answer. */
        StationRef: {
            code: string;
            name: string;
            /** Format: int64 */
            station_id: number;
        };
        StationRequest: {
            code: string;
            /**
             * @description Set once for the stations after the first: their engine's variable
             *     is `HERON_ENGINE_URL_<CODE>`.
             */
            enabled?: boolean;
            name: string;
            /** Format: int32 */
            position?: number;
        };
        StationRole: {
            role: components["schemas"]["StationRoleName"];
            /** Format: int64 */
            station_id: number;
        };
        /**
         * @description A role on a station; `none`: the user does not see it.
         * @enum {string}
         */
        StationRoleName: "none" | "viewer" | "operator" | "admin";
        StationSamples: components["schemas"]["StationRef"] & {
            samples: components["schemas"]["MinuteSample"][];
        };
        /** @description The station itself. */
        StationSettings: {
            /**
             * @description The address `heron-public`, the shows' gateway, is reached at from
             *     the station's website (`https://public.radio.example.org`): the
             *     lines of the shows' widgets start with it.
             */
            gateway_url?: string | null;
            /**
             * Format: int32
             * @description Upcoming songs `GET /public/queue` gives, 0 (none) to 10.
             */
            public_next?: number;
            /**
             * Format: int32
             * @description Latest songs `GET /public/history` gives, the one on air included,
             *     0 (none) to 50.
             */
            public_previous?: number;
            /**
             * @description The address `heron-web` is reached at from outside
             *     (`https://radio.example.org`): cover addresses of the public
             *     endpoints and webhooks start with it. Paths only when missing.
             */
            public_url?: string | null;
            /**
             * @description IANA time zone the clocks and restrictions follow, e.g.
             *     `Europe/Paris`. By default the server's (`TZ`), or UTC.
             */
            timezone: string;
        };
        StationShares: components["schemas"]["StationRef"] & {
            groups: components["schemas"]["Share"][];
        };
        /** @description Another station, in short: what its status bar needs. */
        StationSummary: {
            code: string;
            /** Format: int64 */
            id: number;
            on_air?: components["schemas"]["OnAirSummary"] | null;
            /** @description The names of its enabled outputs that are not connected. */
            outputs_down: string[];
            paused: boolean;
            /** @description Its engine answers. */
            reachable: boolean;
        };
        /**
         * @description The station's separation windows, in minutes (`rotation` settings); 0
         *     turns a rule off. Daypart separation is not among them: it is each
         *     category's.
         */
        StationWindows: {
            /**
             * Format: int32
             * @description Do not play the same album within.
             * @default 60
             */
            album_min: number;
            /**
             * Format: int32
             * @description Do not play the same artist (or a similar one) within.
             * @default 120
             */
            artist_min: number;
            /**
             * Format: int32
             * @description Do not play the same title (any version) within.
             * @default 240
             */
            title_min: number;
            /**
             * Format: int32
             * @description Do not play the same track within.
             * @default 240
             */
            track_min: number;
        };
        StationsAudience: {
            stations: components["schemas"]["StationAudience"][];
            /**
             * @description The stations together: the peak and AQH on their minutes added up,
             *     a listener of two stations once.
             */
            total: components["schemas"]["AudienceComparison"];
        };
        StationsBreakdown: {
            /**
             * @description The GeoIP country database's type when countries are on, `null`
             *     otherwise.
             */
            geoip?: string | null;
            stations: components["schemas"]["StationShares"][];
            /** @description The stations together: a listener of two stations once. */
            total: components["schemas"]["Share"][];
        };
        StationsDays: {
            stations: components["schemas"]["StationDays"][];
            /** @description The stations together, in the first one's time zone. */
            total: components["schemas"]["PeriodTotals"][];
        };
        StationsHours: {
            stations: components["schemas"]["StationHours"][];
            /** @description The stations together, in the first one's time zone. */
            total: components["schemas"]["HourOfDay"][];
        };
        StationsNow: {
            stations: components["schemas"]["StationNow"][];
            /**
             * Format: int32
             * @description The stations' listeners added up; missing when none could be read.
             */
            total?: number | null;
        };
        StationsSamples: {
            stations: components["schemas"]["StationSamples"][];
            /** @description The stations' listeners added up, minute by minute. */
            total: components["schemas"]["MinuteSample"][];
        };
        /** @description Listener statistics. See `docs/statistics.md#settings`. */
        StatisticsSettings: {
            /**
             * Format: int32
             * @description Shortest session that counts as a listener, in seconds (0 counts
             *     every one), at most 3600.
             * @default 60
             */
            min_session_s: number;
            /**
             * Format: int32
             * @description How long sessions and minute samples are kept, 7 to 3650 days.
             * @default 90
             */
            retention_days: number;
        };
        Status: {
            backups?: components["schemas"]["FolderProblem"] | null;
            /** @description The server clock's synchronization (the host's: containers share it). */
            clock: components["schemas"]["ClockStatus"];
            /** @description `ok` or `unavailable`. */
            database: string;
            /** @description `ok` or `unavailable`. */
            engine: string;
            /**
             * @description The commit the published image was built from (`HERON_REVISION`);
             *     missing in a local build.
             */
            revision?: string | null;
            /**
             * Format: int64
             * @description The server's time, to compare with the browser's.
             */
            server_time_unix_ms: number;
            service: string;
            version: string;
        };
        /**
         * @description A user's status bar. Sent whole: a field left out takes its default,
         *     so `{}` restores them all.
         */
        StatusBarSettings: {
            /**
             * @description The decks part.
             * @default true
             */
            decks: boolean;
            /** @default false */
            end_blink: boolean;
            /**
             * @description The time left before the next track, on the deck on air, in its last
             *     seconds.
             * @default true
             */
            end_countdown: boolean;
            /**
             * Format: int32
             * @description Its last seconds: 1 to 60.
             * @default 10
             */
            end_seconds: number;
            /**
             * @description The stations the station button does not open, by ID: a station
             *     added later shows.
             * @default []
             */
            hidden_stations: number[];
            /**
             * @description The last track played to its end.
             * @default false
             */
            history: boolean;
            /**
             * Format: int64
             * @description Of this category type only; `null`: of any type. *Song* (1) by
             *     default.
             * @default 1
             */
            history_type_id: number | null;
            /**
             * @description Its last seconds blink, rather than only turn to the alert colour.
             * @default true
             */
            intro_blink: boolean;
            /**
             * @description The intro's colour on the decks' progress (`#rrggbb`); `null`: the
             *     intro colour of the theme.
             * @default null
             */
            intro_color: string | null;
            /**
             * @description `intro −0:07` on the deck on air until the vocals start.
             * @default true
             */
            intro_countdown: boolean;
            /**
             * Format: int32
             * @description Its last seconds: 1 to 60. On air's *vocals in* turns to the warning
             *     colour from there too.
             * @default 5
             */
            intro_seconds: number;
            /**
             * @description The listeners and their record (with listener statistics on).
             * @default true
             */
            listeners: boolean;
            /**
             * @description The next show to open, or track at an exact time.
             * @default true
             */
            next_fixed: boolean;
            /**
             * @description The deck on air only, rather than A and B.
             * @default false
             */
            on_air_only: boolean;
            /**
             * @description How many outputs are connected.
             * @default false
             */
            outputs: boolean;
            /**
             * @description How long the waiting tracks last.
             * @default false
             */
            queue: boolean;
            /**
             * @description The bar at the bottom of every page.
             * @default true
             */
            show: boolean;
            /**
             * @description The station's clock.
             * @default false
             */
            station_time: boolean;
            /**
             * @description A station in trouble shows on the station button, even hidden.
             * @default true
             */
            station_trouble: boolean;
            /**
             * @description The machine's load (operators and admins only).
             * @default true
             */
            system: boolean;
            /** @default elapsed */
            time: components["schemas"]["DeckTime"];
            /**
             * @description The track's colour on the decks' progress, past the intro
             *     (`#rrggbb`); `null`: each deck's own colour.
             * @default null
             */
            track_color: string | null;
        };
        /** @description The stereo expander: widens programmes close to mono. */
        StereoExpanderSettings: {
            /**
             * Format: float
             * @description How much of the missing width is made up, 0 to 100 %.
             * @default 50
             */
            depth: number;
            /** @default false */
            enabled: boolean;
            /**
             * Format: float
             * @description Most boost of the side, 0 to 100 % of 6 dB.
             * @default 50
             */
            level: number;
            /**
             * Format: float
             * @description Programme level (dBFS) under which nothing is boosted: −60 to 0.
             * @default -40
             */
            threshold_db: number;
        };
        /**
         * @description Why building fills stopped.
         * @enum {string}
         */
        Stop: "followed" | "landed" | "max_fills" | "time";
        /** @description How many stopped workers `DELETE /about/stopped` took off the list. */
        StoppedCleared: {
            /** Format: int64 */
            removed: number;
        };
        /**
         * @description What the station tells the stream servers about itself, shown in stream
         *     directories. Each output can override each of them.
         */
        StreamDetails: {
            /** @default null */
            description: string | null;
            /** @default null */
            genre: string | null;
            /** @default null */
            name: string | null;
            /**
             * @description List the streams in public directories.
             * @default false
             */
            public: boolean;
            /**
             * @description The station's website.
             * @default null
             */
            url: string | null;
        };
        StreamServerInput: {
            /** @description Left out, the stored one is kept; `null` removes it. */
            admin_password?: string | null;
            admin_username?: string | null;
            host: string;
            kind?: components["schemas"]["ServerKind"];
            name: string;
            /**
             * Format: int32
             * @description 8000 when left out.
             */
            port?: number | null;
            public_url?: string | null;
            relay_mounts?: components["schemas"]["RelayMount"][] | null;
            /**
             * Format: int64
             * @description Makes it a relay of this server of the station.
             */
            relay_of?: number | null;
            relay_subtract_one?: boolean;
            /**
             * @description Left out, the stored one is kept; `null` removes it. Required for a
             *     server outputs send to.
             */
            source_password?: string | null;
            source_username?: string | null;
            /** @description Relays only for now: the engine does not send over TLS yet. */
            tls?: boolean;
        };
        StreamServerView: {
            /** @description Never sent back: without it, only concurrent listeners are counted. */
            admin_password_set: boolean;
            /** @description For the listener statistics; `admin` when missing. */
            admin_username?: string | null;
            host: string;
            /** Format: int64 */
            id: number;
            kind: components["schemas"]["ServerKind"];
            name: string;
            /** @description Outputs streaming to it. */
            outputs: components["schemas"]["ServerUse"][];
            /** Format: int32 */
            port: number;
            /** @description As listeners reach the server; `http://host:port` when missing. */
            public_url?: string | null;
            /** @description The mounts a relay repeats; missing: all of the master's. */
            relay_mounts?: components["schemas"]["RelayMount"][] | null;
            /**
             * Format: int64
             * @description The master server, for a relay.
             */
            relay_of?: number | null;
            /** @description The relay's connection to the master counts as 1 listener per mount. */
            relay_subtract_one: boolean;
            /** @description Relays repeating it. */
            relays: components["schemas"]["ServerUse"][];
            /** @description Never sent back. */
            source_password_set: boolean;
            /** @description `source` when missing. */
            source_username?: string | null;
            tls: boolean;
        };
        SuggestionReview: {
            /** @description `true` marks the artists similar; `false` dismisses the suggestion. */
            accept: boolean;
        };
        /** @enum {string} */
        SyncState: "unknown" | "synced" | "pending" | "failed";
        /** @description Whether the engine runs with the configuration stored in the database. */
        SyncStatus: {
            /** Format: int64 */
            checked_at_unix_ms?: number | null;
            error?: string | null;
            state: components["schemas"]["SyncState"];
        };
        /** @description What the status bar shows of the machine. */
        SystemLoad: {
            /**
             * Format: int32
             * @description Logical cores, to read the load average against.
             */
            cores: number;
            /**
             * Format: float
             * @description CPU in use, 0 to 100, over all cores.
             */
            cpu_percent: number;
            /** @description The load average over 1, 5 and 15 minutes. */
            load_avg: number[];
            /**
             * Format: float
             * @description Memory in use (not counting what the system can give back), 0 to 100.
             */
            mem_percent: number;
        };
        TagEdit: {
            /**
             * @description Programming details written from each track's own values (ISRC,
             *     record label, BPM, mood); tracks without the value keep the file's.
             */
            from_details?: components["schemas"]["TagField"][];
            selection: components["schemas"]["TrackSelection"];
            /**
             * @description Fields set to the same value on every track; `null` removes the
             *     field. Fields left out keep each track's value.
             */
            set?: {
                [key: string]: string | null;
            };
        };
        /**
         * @description A tag Heron edits in the files, besides those identification writes.
         * @enum {string}
         */
        TagField: "title" | "artist" | "album" | "album_artist" | "year" | "genre" | "track" | "disc" | "isrc" | "record_label" | "bpm" | "mood";
        TagOverrides: {
            selection: components["schemas"]["TrackSelection"];
            /**
             * @description Fields set to the same value on every track; `null` removes the
             *     field. Fields left out keep each track's value. Title, artist,
             *     album, album artist, year, genre, track and disc only.
             */
            set: {
                [key: string]: string | null;
            };
        };
        TagOverridesCount: {
            /**
             * Format: int64
             * @description Tracks with tags kept in Heron's database (the trash left out).
             */
            tracks: number;
        };
        TagValue: {
            /**
             * @description For an album: its album artist (else its artist). An album of the
             *     same name by another artist is another value.
             */
            album_artist?: string | null;
            /**
             * Format: int64
             * @description The library's tracks with this value.
             */
            tracks: number;
            value: string;
            /**
             * Format: int64
             * @description For an album: the earliest year of its tracks.
             */
            year?: number | null;
        };
        TagValues: {
            values: components["schemas"]["TagValue"][];
        };
        Target: {
            id: components["schemas"]["u64"];
            /** @enum {string} */
            kind: "track";
        } | {
            id: components["schemas"]["u64"];
            /** @enum {string} */
            kind: "artist";
        } | {
            id: components["schemas"]["u64"];
            /** @enum {string} */
            kind: "category";
        };
        /** @description A task, as stored in `library_tasks.params`. The tag is also its `kind`. */
        TaskRequest: {
            /** @enum {string} */
            kind: "organize_plan";
        } | {
            /** @enum {string} */
            kind: "organize_apply";
            /** Format: int64 */
            plan_task_id: number;
        } | {
            /** Format: int64 */
            batch_id: number;
            /** @enum {string} */
            kind: "undo";
        } | {
            /** Format: int32 */
            disc?: number | null;
            /** @description Fields corrected by hand, written over the release's tags. */
            fixes?: components["schemas"]["BTreeMap"];
            /** @enum {string} */
            kind: "review_apply";
            recording_id: string;
            release_id: string;
            /** Format: int32 */
            track?: number | null;
            /** Format: int64 */
            track_id: number;
        } | {
            /** Format: int32 */
            disc?: number | null;
            /** @enum {string} */
            kind: "review_preview";
            recording_id: string;
            release_id: string;
            /** Format: int32 */
            track?: number | null;
            /** Format: int64 */
            track_id: number;
        } | {
            album?: string | null;
            artist: string;
            /** @enum {string} */
            kind: "review_search";
            /** @description The kinds of album to look on; none means studio albums. */
            kinds?: components["schemas"]["AlbumKind"][];
            title: string;
            /** Format: int64 */
            track_id: number;
        } | {
            /** @enum {string} */
            kind: "artist_relations";
        } | {
            from_details?: components["schemas"]["TagField"][];
            /** @enum {string} */
            kind: "edit_tags";
            set?: {
                [key: string]: string | null;
            };
            track_ids: number[];
        } | {
            /** @enum {string} */
            kind: "write_tag_overrides";
        } | {
            all?: boolean;
            /** @enum {string} */
            kind: "musicbrainz_details";
        } | {
            file_ids: number[];
            /** @enum {string} */
            kind: "staging_import";
        } | {
            confirm?: boolean;
            file_ids: number[];
            /** @enum {string} */
            kind: "staging_replace";
        } | {
            /** @enum {string} */
            kind: "delete";
            track_ids: number[];
        } | {
            /** @enum {string} */
            kind: "empty_trash";
        } | {
            /** @enum {string} */
            kind: "render_medley";
            /** Format: int64 */
            medley_id: number;
        } | {
            /** @enum {string} */
            kind: "preview_medley";
            /** Format: int64 */
            medley_id: number;
            parts: components["schemas"]["Part"][];
        } | {
            candidates?: boolean;
            /** @enum {string} */
            kind: "fetch_covers";
            track_ids?: number[];
        } | {
            /** Format: int64 */
            candidate_id: number;
            /** @enum {string} */
            kind: "apply_cover";
            /** Format: int64 */
            track_id?: number | null;
        };
        /** @enum {string} */
        TaskStatus: "pending" | "running" | "done" | "failed";
        /** @description A backup read back to its end, nothing restored. */
        TestRecord: {
            /** Format: int64 */
            at_unix_ms: number;
            /** @description Who gave the key; none: Heron, for a backup in clear. */
            by?: string | null;
            /** @description What failed, and in which file. */
            error?: string | null;
            name: string;
            ok: boolean;
        };
        Testing: {
            /** @description The backup being tested. */
            testing: string;
        };
        TestsView: {
            last?: components["schemas"]["TestRecord"] | null;
            last_ok?: components["schemas"]["TestRecord"] | null;
            /** @description The backup being tested. */
            testing?: string | null;
        };
        /**
         * @description The web UI's theme.
         * @enum {string}
         */
        Theme: "system" | "light" | "dark";
        /** @enum {string} */
        TimeStatus: "planned" | "queued" | "played" | "passed_over" | "none";
        /** @description What there is to do on the library: the counts of the *To do* page. */
        TodoCounts: {
            /**
             * Format: int64
             * @description Tracks whose file is damaged (`GET /tracks?filter=damaged`).
             */
            damaged: number;
            /**
             * Format: int64
             * @description Active songs with no cover; `null` while cover art is turned off.
             */
            no_cover?: number | null;
            /**
             * Format: int64
             * @description Active songs with no hook.
             */
            no_hook: number;
            /**
             * Format: int64
             * @description Active songs (`GET /tracks?active_songs=true`) with no intro point.
             */
            no_intro: number;
            /**
             * Format: int64
             * @description Tracks waiting for review (`GET /library/review`'s `total`).
             */
            to_identify: number;
        };
        /**
         * @description What a top's chart counts.
         * @enum {string}
         */
        TopPeriod: "rolling_7_days" | "week" | "month";
        /** @description A top's settings. */
        TopSettings: {
            /**
             * @description The categories whose tracks can enter the chart; none: the
             *     station's music.
             * @default []
             */
            category_ids: number[];
            /**
             * @description Off: it plays nothing, its page on the website stays closed and it
             *     sends nothing; its charts are still frozen.
             * @default true
             */
            enabled: boolean;
            /**
             * @description The ranks still to come hidden on the website during the show.
             * @default true
             */
            hide_unplayed: boolean;
            /**
             * Format: int64
             * @description The jingles between the tracks of the show.
             * @default null
             */
            jingle_category_id: number | null;
            /**
             * Format: int64
             * @description Votes a track needs over the period to be ranked, 0 to 1000.
             * @default 10
             */
            min_votes: number;
            /**
             * @description 1 to 60 characters: its title on the website unless the website
             *     gives another.
             * @default Top 30
             */
            name: string;
            /**
             * Format: int64
             * @description Where the new release at the end of the show comes from.
             * @default null
             */
            new_release_category_id: number | null;
            /**
             * @default {
             *       "events": {},
             *       "language": "en",
             *       "lead_minutes": 60,
             *       "webhook_ids": []
             *     }
             */
            notifications: components["schemas"]["NotificationSettings"];
            /** @default week */
            period: components["schemas"]["TopPeriod"];
            /**
             * Format: int32
             * @description The score's share of plays, 0 to 100 by steps of 10; the rest is
             *     the share of likes.
             * @default 0
             */
            plays_percent: number;
            /**
             * Format: int32
             * @description The reset of a month, 1 to 28.
             * @default 1
             */
            reset_day: number;
            /**
             * @description `HH:MM`, 00:00 to 23:59.
             * @default 17:00
             */
            reset_time: string;
            /**
             * Format: int32
             * @description The reset of a week, 1 (Monday) to 7.
             * @default 7
             */
            reset_weekday: number;
            /**
             * Format: int32
             * @description 3, 5, 10, 20, 30, 40 or 50.
             * @default 30
             */
            size: number;
            /** @default null */
            slot: components["schemas"]["TopSlot"] | null;
            /**
             * @default {
             *       "closed": "message",
             *       "closed_message": "",
             *       "color": "#c62828",
             *       "page_url": null,
             *       "small_widget": true,
             *       "title": ""
             *     }
             */
            website: components["schemas"]["WebsiteSettings"];
        };
        /** @description A top's show: a recurrence and hours, in the station's time zone. */
        TopSlot: {
            /** @description `HH:MM`, after `start`, up to `24:00`. */
            end: string;
            every: components["schemas"]["SlotEvery"];
            nth?: components["schemas"]["SlotNth"] | null;
            /** @description `HH:MM`. */
            start: string;
            /**
             * Format: int32
             * @description Settings saved before: a single day, read as `weekdays`.
             */
            weekday?: number | null;
            /**
             * @description Its days, 1 (Monday) to 7, at least one: every week, or the `nth`
             *     of each in the month.
             */
            weekdays?: number[];
        };
        /** @description A top, as the pages show it. */
        TopView: {
            /**
             * @description Why its stored settings cannot be read (they are shown as the
             *     defaults); `null` when they can.
             */
            error?: string | null;
            /** @description The tops that take its slot on some days. */
            gives_way: components["schemas"]["GivesWay"][];
            /** Format: int64 */
            id: number;
            /** @description Its page and widget on the website: `top-{id}`. */
            key: string;
            next_show?: components["schemas"]["NextShow"] | null;
            /** Format: int32 */
            position: number;
            settings: components["schemas"]["TopSettings"];
            /** @description Whether its show is on now, when it closes, and when the next opens. */
            status: components["schemas"]["ShowStatus"];
            /** @description The station's time zone (IANA), which its times follow. */
            timezone: string;
            /** @description The station's webhooks, by name, to choose from. */
            webhooks: components["schemas"]["WebhookChoice"][];
        };
        /** @description An authenticator app to set up. */
        TotpSetup: {
            /** @description The QR code, as an SVG image. */
            qr_svg: string;
            /** @description The secret in base32, to type into the app. */
            secret: string;
            /** @description The `otpauth://` URI the QR code holds. */
            uri: string;
        };
        TotpView: {
            /** Format: int64 */
            created_at_unix_ms: number;
            /** Format: int64 */
            last_used_at_unix_ms?: number | null;
        };
        TrackAnalysis: {
            /** Format: int64 */
            analyzed_at_unix_ms: number;
            /**
             * Format: double
             * @description The measured tempo.
             */
            bpm?: number | null;
            /** Format: int32 */
            cue_in_ms: number;
            /** Format: int32 */
            cue_out_ms: number;
            /**
             * Format: int32
             * @description The crossfade point: where the next track starts.
             */
            fade_out_start_ms?: number | null;
            has_internal_silence: boolean;
            /** Format: double */
            integrated_lufs?: number | null;
            /** Format: double */
            true_peak_db?: number | null;
        };
        TrackCategories: {
            /** @description By name; empty for none. */
            categories: components["schemas"]["CategoryRef"][];
            /** Format: int64 */
            track_id: number;
        };
        TrackCategory: {
            /** Format: int64 */
            category_id: number;
            color?: string | null;
            name: string;
            /** Format: double */
            weight: number;
        };
        /** @description A track's cover, as its page shows it. */
        TrackCover: {
            /** @description The file's name (`file`), the release ID (`cover_art_archive`). */
            detail?: string | null;
            /** Format: int32 */
            height: number;
            /**
             * @description Marked by hand as a sexual or violent image
             *     (docs/library.md#nsfw-covers).
             */
            nsfw: boolean;
            scope: components["schemas"]["CoverScope"];
            source: components["schemas"]["CoverSource"];
            /** @description `/api/v1/public/covers/…`; `?size=96` for the thumbnail. */
            url: string;
            /**
             * Format: int32
             * @description Of the image as found.
             */
            width: number;
        };
        TrackDetail: components["schemas"]["TrackSummary"] & {
            analysis?: components["schemas"]["TrackAnalysis"] | null;
            /**
             * Format: double
             * @description The tempo set by hand, replacing the measured one.
             */
            bpm_by_hand?: number | null;
            categories: components["schemas"]["TrackCategory"][];
            cover?: components["schemas"]["TrackCover"] | null;
            /** @description Its album's Cover Art Archive candidates, waiting for an operator. */
            cover_candidates: components["schemas"]["CoverCandidate"][];
            /**
             * @description What the check of its file found (`broken_seek_table`,
             *     `damaged_audio`, `mixed_streams`); empty for a sound file, or one
             *     not checked yet.
             */
            damage: string[];
            /**
             * Format: int64
             * @description In the trash since then (purged after `trash_days`).
             */
            deleted_at_unix_ms?: number | null;
            file: components["schemas"]["TrackFile"];
            identification?: components["schemas"]["TrackIdentification"] | null;
            /** @description The releases its identification found, best first. */
            identification_candidates: components["schemas"]["ReviewCandidate"][];
            markers?: components["schemas"]["TrackMarkers"] | null;
            musicbrainz?: components["schemas"]["TrackMusicBrainz"] | null;
            overrides: components["schemas"]["TrackOverrides"];
            playout: components["schemas"]["EffectivePlayout"];
            /** @description Plays and last play in total and per station. */
            plays: components["schemas"]["Plays"];
            /**
             * @description Its file was replaced and a point dropped or no offset measured:
             *     its points want a look, until they are saved.
             */
            points_to_check: boolean;
            /** @description Its play ratio and counter on each station, in the stations' order. */
            station_ratios: components["schemas"]["StationRatio"][];
            /**
             * @description Tags kept in Heron's database (library setting `write_tags` off),
             *     shown instead of the file's: `POST /library/tag-overrides/write`
             *     writes them into the files.
             */
            tag_overrides: components["schemas"]["TagField"][];
        };
        /** @description A track change reported by the engine. */
        TrackEvent: {
            /** Format: int64 */
            at_unix_ms: number;
            deck: components["schemas"]["DeckName"];
            entry: components["schemas"]["QueueEntry"];
            /** @enum {string} */
            kind: "started";
            /**
             * @description The track on air going on in a restarted engine, or one taking
             *     over from another: the same play, not a new one.
             */
            resumed: boolean;
        } | {
            /** Format: int64 */
            at_unix_ms: number;
            deck: components["schemas"]["DeckName"];
            entry: components["schemas"]["QueueEntry"];
            /** @enum {string} */
            kind: "ended";
            /** Format: int64 */
            played_ms: number;
            reason: components["schemas"]["EndReason"];
        };
        /** @description The file and its tags, as the scanner read them. */
        TrackFile: {
            /**
             * @description The artist's Wikidata item (`Q42`), looked up with the MusicBrainz
             *     details.
             */
            artist_wikidata_id?: string | null;
            /** Format: int32 */
            channels?: number | null;
            /** Format: int32 */
            disc_number?: number | null;
            /** Format: int64 */
            missing_since_unix_ms?: number | null;
            musicbrainz_artist_id?: string | null;
            musicbrainz_recording_id?: string | null;
            musicbrainz_release_group_id?: string | null;
            musicbrainz_release_id?: string | null;
            /** Format: int32 */
            sample_rate?: number | null;
            /** Format: int64 */
            size?: number | null;
            /** Format: int32 */
            track_number?: number | null;
            /**
             * Format: int32
             * @description The year tag.
             */
            year_tag?: number | null;
        };
        /** @enum {string} */
        TrackFilter: "playable" | "missing" | "unanalyzed" | "silent" | "disabled" | "needs_review" | "flagged" | "no_cover" | "no_intro" | "no_hook" | "damaged";
        TrackIdentification: {
            /** @description Why the track needs review. */
            reason?: string | null;
            recording_mbid?: string | null;
            release_mbid?: string | null;
            /** Format: double */
            score?: number | null;
            /** @description `identified` or `needs_review`. */
            status: string;
        };
        TrackImport: {
            /** Format: int64 */
            created_at_unix_ms: number;
            created_by?: string | null;
            /** Format: int64 */
            id: number;
            summary: components["schemas"]["ImportSummary"];
            /** Format: int64 */
            undone_at_unix_ms?: number | null;
        };
        TrackLabel: {
            artist?: string | null;
            /** Format: int64 */
            id: number;
            title?: string | null;
        };
        /** @description A track's votes on a station. */
        TrackLikes: {
            /** @description The last 30 days. */
            days_30: components["schemas"]["Votes"];
            /**
             * Format: int64
             * @description Votes a track needs to be ranked.
             */
            min_votes: number;
            /** @description Its latest plays with votes, the latest first. */
            plays: components["schemas"]["PlayVotes"][];
            total: components["schemas"]["Votes"];
            /** @description Since Monday 00:00, in the station's time zone. */
            week: components["schemas"]["Votes"];
        };
        /** @description A track's listeners over its plays of a period. */
        TrackListeners: {
            artist?: string | null;
            /**
             * Format: double
             * @description Departures over the listeners at the start.
             */
            departure_rate?: number | null;
            /**
             * Format: int32
             * @description Sessions of the minimum length that ended during its plays; missing
             *     without listener lists.
             */
            departures?: number | null;
            /**
             * Format: double
             * @description When it ended, on average.
             */
            listeners_end: number;
            /**
             * Format: double
             * @description The station's listeners when it started, on average.
             */
            listeners_start: number;
            /**
             * Format: int32
             * @description Plays with listeners measured when they started.
             */
            plays: number;
            title?: string | null;
            /** Format: int64 */
            track_id: number;
        };
        /** @description Intro, hook and next-track points of a track (`track_markers`). */
        TrackMarkers: {
            /** Format: int32 */
            hook_in_ms?: number | null;
            /** Format: int32 */
            hook_out_ms?: number | null;
            /** Format: int32 */
            intro2_ms?: number | null;
            /** Format: int32 */
            intro_ms?: number | null;
            /** Format: int32 */
            next_hard_ms?: number | null;
            /** Format: int32 */
            next_soft_ms?: number | null;
        };
        /** @description What MusicBrainz says about the track. */
        TrackMusicBrainz: {
            album?: string | null;
            catalog_number?: string | null;
            /** Format: int64 */
            fetched_at_unix_ms: number;
            /** Format: int32 */
            first_release_year?: number | null;
            /** @description Most voted first: suggestions for the genre tag. */
            genres: string[];
            isrc?: string | null;
            record_label?: string | null;
        };
        /**
         * @description Per-track overrides (`track_overrides`). Missing fields use the analysis
         *     and station settings.
         */
        TrackOverrides: {
            /**
             * @default {
             *       "crossfade": null,
             *       "fade_in": null,
             *       "fade_out": null,
             *       "fixed_ms": null,
             *       "mode": null
             *     }
             */
            crossfade: components["schemas"]["CrossfadeOverrides"];
            /**
             * Format: int32
             * @default null
             */
            cue_in_ms: number | null;
            /**
             * Format: int32
             * @default null
             */
            cue_out_ms: number | null;
            /** @default null */
            gap_killer_enabled: boolean | null;
        };
        TrackPage: {
            items: components["schemas"]["TrackSummary"][];
            /**
             * Format: int64
             * @description Matching tracks in all pages.
             */
            total: number;
        };
        TrackPatch: {
            /**
             * @description With `station_id`: the station goes back to the track's default
             *     ratio, and the track is enabled there.
             */
            default_ratio?: boolean;
            /**
             * @description Off: the track does not play at all (rotation, clocks, medleys,
             *     queued by hand), and leaves the queue.
             */
            enabled?: boolean | null;
            /**
             * Format: int32
             * @description In tenths, 1 to 10; 0 disables the track, which keeps its ratio.
             */
            play_ratio?: number | null;
            /** @description Puts its play ratio counters back to 10 on every station. */
            reset_counters?: boolean;
            /**
             * Format: int64
             * @description `enabled`, `play_ratio` and `reset_counters` apply to this station
             *     only: its own ratio for the track, 0 disabling it there. Operators
             *     and admins of the station.
             */
            station_id?: number | null;
        };
        /**
         * @description Which tracks: the filters of `GET /tracks`, also used to select tracks
         *     for the actions on a selection. Lists of IDs are comma-separated.
         */
        TrackQuery: {
            /**
             * @description Only the enabled songs whose file is there: tracks in at least one
             *     category of the Song type (the one that exists from the start,
             *     whatever its name), not disabled, not missing. What *To do* lists.
             */
            active_songs?: boolean | null;
            /**
             * Format: int32
             * @description Tracks added in the last this many days.
             */
            added_days?: number | null;
            /**
             * Format: int64
             * @description Tracks created by this import batch (an import from the buffer zone).
             */
            batch_id?: number | null;
            /**
             * Format: int32
             * @description Tracks whose bitrate is below this many kbps.
             */
            bitrate_below?: number | null;
            /** Format: double */
            bpm_max?: number | null;
            /** Format: double */
            bpm_min?: number | null;
            /** Format: int64 */
            category_id?: number | null;
            /** @description Reverses the order of `sort`. */
            desc?: boolean | null;
            era?: string | null;
            filter?: components["schemas"]["TrackFilter"] | null;
            genre?: string | null;
            /** @description Tracks with every one of these labels (IDs, comma-separated). */
            labels_all?: string | null;
            /** @description Tracks with at least one of these labels. */
            labels_any?: string | null;
            /** @description Tracks with none of these labels. */
            labels_none?: string | null;
            /**
             * Format: int32
             * @description Tracks with at most this share of likes, in percent.
             */
            liked_max?: number | null;
            /**
             * Format: int32
             * @description Tracks with at least this share of likes, in percent (0 to 100);
             *     tracks without votes are left out.
             */
            liked_min?: number | null;
            /**
             * Format: int32
             * @description The period of the likes, in days ending now: 1 to 3650, 30 by
             *     default. On the station of `station_id`, else of `on_station_id`,
             *     every station's when neither is given.
             */
            likes_days?: number | null;
            /**
             * Format: int32
             * @description 1 to 500, 50 by default.
             */
            limit?: number | null;
            mood?: string | null;
            /** @description Tracks never played. */
            never_played?: boolean | null;
            /** @description `true`: the new tracks (docs/api.md#new-tracks); `false`: the others. */
            new?: boolean | null;
            /** @description Tracks in no category. */
            no_category?: boolean | null;
            /**
             * Format: int32
             * @description Tracks not played for this many days (including those never played).
             */
            not_played_days?: number | null;
            /** Format: int32 */
            offset?: number | null;
            /**
             * Format: int64
             * @description Only the tracks on this station: in one of its categories and in
             *     none it keeps out of its library (`kept_out_category_ids` of its
             *     `rotation` settings), what rotation can play there.
             */
            on_station_id?: number | null;
            /**
             * @description `true`: the tracks with their own daypart separation or same
             *     daypart on the following days; `false`: those that follow their
             *     categories'.
             */
            own_dayparts?: boolean | null;
            /** @description Words found in the title, artist, album, album artist, genre or path. */
            q?: string | null;
            /**
             * Format: int32
             * @description Tracks whose play ratio, in tenths, is at most this (0: the disabled
             *     tracks).
             */
            ratio_max?: number | null;
            /**
             * Format: int32
             * @description Tracks whose play ratio, in tenths, is at least this; a disabled
             *     track counts as 0.
             */
            ratio_min?: number | null;
            sort?: components["schemas"]["TrackSort"] | null;
            sound_code?: string | null;
            /**
             * Format: int64
             * @description Count plays on this station only: play counts, last played, their
             *     sort, `never_played` and `not_played_days`. Every station's when
             *     left out.
             */
            station_id?: number | null;
            /**
             * Format: int32
             * @description Tracks with at least this many votes (likes and dislikes).
             */
            votes_min?: number | null;
            /** Format: int32 */
            year_max?: number | null;
            /** Format: int32 */
            year_min?: number | null;
        };
        TrackSearch: {
            album?: string | null;
            artist: string;
            /** @description The kinds of album to look on; none means studio albums. */
            kinds?: components["schemas"]["AlbumKind"][];
            title: string;
        };
        /** @description Some tracks: these IDs, or every track matching the filters. */
        TrackSelection: {
            filters?: components["schemas"]["TrackQuery"] | null;
            track_ids?: number[] | null;
        };
        /** @enum {string} */
        TrackSort: "artist" | "title" | "album" | "added" | "last_played" | "play_count" | "bitrate" | "duration" | "year" | "bpm" | "mood" | "sound_code" | "genre" | "level_min" | "level_max" | "play_ratio" | "liked";
        TrackSummary: {
            /**
             * Format: int64
             * @description When the scanner first found the file.
             */
            added_at_unix_ms: number;
            album?: string | null;
            album_artist?: string | null;
            analyzed: boolean;
            artist?: string | null;
            /** Format: int32 */
            bitrate_kbps?: number | null;
            /** @description `cbr`, `vbr` or `lossless`; unknown for some formats (AAC). */
            bitrate_mode?: string | null;
            /**
             * Format: double
             * @description Set by hand, else measured.
             */
            bpm?: number | null;
            /** @description `MP3`, `AAC`, `FLAC`, … */
            codec?: string | null;
            /**
             * @description Its cover (its own, else its album's), `/api/v1/public/covers/…`:
             *     the address changes with the image. `?size=96` for a thumbnail.
             */
            cover_url?: string | null;
            /**
             * Format: int64
             * @description Where it plays from and to in its file (cue points, overrides
             *     applied), for previews; none for the start or the end of the file.
             */
            cue_in_ms?: number | null;
            /** Format: int64 */
            cue_out_ms?: number | null;
            /**
             * Format: int32
             * @description Its own same daypart on the following days, 0 to 7; none: its
             *     category's.
             */
            daypart_days?: number | null;
            /**
             * Format: int32
             * @description Its own daypart separation, 0 to 10, in place of its categories'
             *     (0: off for it); none: its category's.
             */
            dayparts?: number | null;
            /** Format: int64 */
            disabled_at_unix_ms?: number | null;
            /**
             * @description Who disabled it everywhere (a username; none for a user since
             *     deleted), while it is disabled.
             */
            disabled_by?: string | null;
            /** Format: int64 */
            dislikes: number;
            /** Format: int32 */
            duration_ms?: number | null;
            /** @description Disabled tracks are never picked by autofill or rotation. */
            enabled: boolean;
            /** @description From the year, on the station's eras (decades by default). */
            era?: string | null;
            /**
             * @description Flagged by hand for a careful check: what to check, maybe empty;
             *     none: not flagged (docs/api.md#flagged-tracks).
             */
            flag_comment?: string | null;
            genre?: string | null;
            /** Format: int64 */
            id: number;
            labels: components["schemas"]["LabelRef"][];
            /**
             * Format: int64
             * @description Plays that count (FX player aside, at least the programming
             *     settings' `min_play_s`).
             */
            last_played_at_unix_ms?: number | null;
            /** Format: double */
            level_max_db?: number | null;
            /**
             * Format: double
             * @description The lowest and highest peak between the cue points, in dBFS (−72:
             *     that or below); none until computed from the waveform.
             */
            level_min_db?: number | null;
            /**
             * Format: int64
             * @description Listeners' likes and dislikes over `likes_days`
             *     (`docs/listener-interaction.md#likes`).
             */
            likes: number;
            missing: boolean;
            mood?: string | null;
            /** @description Marked as new by hand, until cleared (docs/api.md#new-tracks). */
            new: boolean;
            /** @description Relative to the library root. */
            path: string;
            /** Format: int64 */
            play_count: number;
            /**
             * Format: int32
             * @description Play ratio in tenths, 1 to 10: plays this many times out of the 10
             *     times rotation picks it. Kept while the track is disabled.
             */
            play_ratio: number;
            silent: boolean;
            sound_code?: string | null;
            station_ratio?: components["schemas"]["StationRatio"] | null;
            title?: string | null;
            /**
             * Format: int32
             * @description Of first release: from MusicBrainz, else the year tag.
             */
            year?: number | null;
        };
        /**
         * @description Where a match's two tracks come from.
         * @enum {string}
         */
        TracksFrom: "clock" | "category";
        TransitionPreview: {
            fade_in?: components["schemas"]["RampView"] | null;
            fade_out?: components["schemas"]["RampView"] | null;
            incoming: components["schemas"]["EffectivePlayout"];
            /**
             * Format: int32
             * @description When the incoming track starts, on the outgoing track's timeline.
             */
            next_start_ms: number;
            outgoing: components["schemas"]["EffectivePlayout"];
            /**
             * Format: int32
             * @description How long both tracks play at once (0: back to back).
             */
            overlap_ms: number;
        };
        TransitionRequest: {
            from_overrides?: components["schemas"]["TrackOverrides"] | null;
            /** Format: int64 */
            from_track_id: number;
            settings?: components["schemas"]["PlayoutSettings"] | null;
            to_overrides?: components["schemas"]["TrackOverrides"] | null;
            /** Format: int64 */
            to_track_id: number;
        };
        TrashItem: {
            /**
             * Format: int64
             * @description The `delete` batch: restoring undoes it.
             */
            batch_id?: number | null;
            /** Format: int64 */
            deleted_at_unix_ms: number;
            /** @description Where it was in the library, and goes back to when restored. */
            original_path: string;
            /**
             * Format: int64
             * @description When it is purged for good.
             */
            purge_at_unix_ms: number;
            track: components["schemas"]["TrackSummary"];
        };
        TrashPage: {
            items: components["schemas"]["TrashItem"][];
            /** Format: int64 */
            total: number;
            /**
             * Format: int32
             * @description Days deleted tracks are kept.
             */
            trash_days: number;
        };
        /**
         * @description Why fills were built, or that a pick followed the fill kept.
         * @enum {string}
         */
        Trigger: "first" | "restart" | "queue_changed" | "hand_dropped" | "automatic" | "by_hand" | "followed";
        /**
         * @description Which roles require a second factor. With several stations, a user's
         *     highest role counts.
         */
        TwoFactorSettings: {
            /** @default false */
            admin: boolean;
            /** @default false */
            operator: boolean;
            /** @default false */
            viewer: boolean;
        };
        /** @description A user's second factors, as `GET /users` and `GET /auth/me` show them. */
        TwoFactorStatus: {
            /**
             * Format: int32
             * @description How many passkeys.
             */
            passkeys: number;
            /** @description Their role requires a second factor. */
            required: boolean;
            /** @description An authenticator app is set up. */
            totp: boolean;
        };
        /** @description Your second factors. */
        TwoFactorView: {
            passkeys: components["schemas"]["PasskeyView"][];
            /**
             * Format: int32
             * @description Recovery codes not used yet.
             */
            recovery_codes_left: number;
            required_by?: components["schemas"]["Role"] | null;
            totp?: components["schemas"]["TotpView"] | null;
        };
        /**
         * @description Why a row matches no track.
         * @enum {string}
         */
        Unmatched: "not_found" | "several" | "empty";
        UnmatchedRow: {
            /** @description Its line in the file, from 1 (the header). */
            line: number;
            /** @description The path or file name it gives. */
            name: string;
            reason: components["schemas"]["Unmatched"];
        };
        /** @description A track waiting in the queue. */
        UpcomingTrack: {
            album?: string | null;
            artist?: string | null;
            /**
             * @description Whether that cover is a sexual or violent image, to blur or hide
             *     (docs/library.md#nsfw-covers); filled by [`fill_details`].
             */
            cover_nsfw: boolean;
            /** @description Its cover, else the station's logo; filled by [`fill_details`]. */
            cover_url?: string | null;
            /**
             * Format: int64
             * @description From the cue-in to the cue-out.
             */
            duration_ms: number;
            musicbrainz?: components["schemas"]["MusicBrainzIds"] | null;
            /** @description Marked as new by the station, filled by [`fill_details`]. */
            new: boolean;
            /**
             * Format: int64
             * @description When it should start, crossfades included, as the Queue page shows it.
             */
            planned_start_unix_ms: number;
            /**
             * Format: int32
             * @description 0 for the next one.
             */
            position: number;
            title?: string | null;
        };
        User: {
            /** Format: int64 */
            created_at_unix_ms: number;
            enabled: boolean;
            /** Format: int64 */
            id: number;
            /**
             * @description The web UI's language: a language tag (`en`, `fr`…), or `system` to
             *     follow the browser's languages.
             */
            language: string;
            /** Format: int64 */
            last_login_at_unix_ms?: number | null;
            /**
             * @description The On air page shows the whole queue, editable there, instead of
             *     its first tracks.
             */
            on_air_whole_queue: boolean;
            role: components["schemas"]["Role"];
            /**
             * @description Their role on each station; a station left out is `none`. `role` is
             *     the shared role (the library, what stations share); a shared admin
             *     is admin on every station.
             */
            station_roles: components["schemas"]["StationRole"][];
            /** @description The status bar's settings, the defaults filled in. */
            status_bar: components["schemas"]["StatusBarSettings"];
            theme: components["schemas"]["Theme"];
            /** @description Their second factors, and whether their role requires one. */
            two_factor: components["schemas"]["TwoFactorStatus"];
            username: string;
            width: components["schemas"]["Width"];
        };
        UserPatch: {
            /** @description Disabled users cannot sign in, and their tokens stop working. */
            enabled?: boolean | null;
            /** @description Signs the user out everywhere. */
            password?: string | null;
            role?: components["schemas"]["Role"] | null;
            /** @description Replaces their roles on stations (left out: `none`). */
            station_roles?: components["schemas"]["StationRole"][] | null;
        };
        Violation: {
            /** Format: int64 */
            earlier_unix_ms: number;
            /** @enum {string} */
            kind: "separation";
            /**
             * Format: int32
             * @description Index in the picks.
             */
            pick: number;
            rule: components["schemas"]["SeparationRule"];
            /** Format: int32 */
            window_min: number;
        } | {
            /** @enum {string} */
            kind: "restriction";
            /** Format: int32 */
            pick: number;
            /** Format: int64 */
            restriction_id: number;
        } | {
            expected?: components["schemas"]["u64"] | null;
            /** @enum {string} */
            kind: "category";
            /** Format: int32 */
            pick: number;
        } | {
            /** @enum {string} */
            kind: "in_a_row";
            /** Format: int32 */
            pick: number;
            type_id: components["schemas"]["u64"];
        } | {
            /** @enum {string} */
            kind: "across_stations";
            /** Format: int64 */
            other_unix_ms: number;
            /** Format: int32 */
            pick: number;
            rule: components["schemas"]["SeparationRule"];
            station_id: components["schemas"]["u64"];
            /** Format: int32 */
            window_min: number;
        } | {
            /** Format: int32 */
            counter: number;
            /** @enum {string} */
            kind: "ratio";
            /** Format: int32 */
            pick: number;
            /** Format: int32 */
            ratio: number;
        } | {
            /** Format: int32 */
            dayparts: number;
            /**
             * Format: int64
             * @description The track's last play before it.
             */
            earlier_unix_ms: number;
            /** @enum {string} */
            kind: "daypart";
            /** Format: int32 */
            pick: number;
        } | {
            /** Format: int32 */
            days: number;
            /**
             * Format: int64
             * @description The track's play in that daypart.
             */
            earlier_unix_ms: number;
            /** @enum {string} */
            kind: "daypart_days";
            /** Format: int32 */
            pick: number;
        } | {
            /** @enum {string} */
            kind: "draw";
            /** Format: int32 */
            pick: number;
            /** Format: int32 */
            rank: number;
            /** Format: int32 */
            tracks: number;
        } | {
            /** Format: int64 */
            at_unix_ms?: number | null;
            /** @enum {string} */
            kind: "exact_time";
            /** Format: int32 */
            pick: number;
            /** Format: int64 */
            start_unix_ms: number;
        };
        /**
         * @description Like or dislike.
         * @enum {string}
         */
        Vote: "like" | "dislike";
        /** @description Each device's last vote since the last batch. */
        VoteBatch: {
            writes: components["schemas"]["DeviceVote"][];
        };
        /** @description Likes and dislikes. */
        Votes: {
            /** Format: int64 */
            dislikes: number;
            /** Format: int64 */
            likes: number;
        };
        VotesTaken: {
            /**
             * Format: int64
             * @description The votes counted.
             */
            counted: number;
            /**
             * Format: int64
             * @description Those dropped: their play ended, is not music, or is another
             *     station's.
             */
            dropped: number;
        };
        Waveform: {
            /**
             * Format: float
             * @description Level of point 0; 255 is full scale (0 dBFS), on a dB scale.
             */
            floor_db: number;
            /**
             * Format: int32
             * @description Length of one point.
             */
            interval_ms: number;
            /** @description One byte per point, base64: the highest sample peak in the interval. */
            peaks: string;
        };
        WebauthnCredential: {
            /**
             * @description What `navigator.credentials` answered, as JSON (binary fields in
             *     base64url).
             */
            credential: unknown;
        };
        /**
         * @description What the browser needs to create or use a passkey, for
         *     `navigator.credentials.create()` or `.get()`: binary fields in base64url.
         */
        WebauthnOptions: {
            publicKey: unknown;
        };
        /** @description A webhook a show can send to. */
        WebhookChoice: {
            /** Format: int64 */
            id: number;
            name: string;
        };
        /**
         * @description What a delivery reports.
         * @enum {string}
         */
        WebhookEvent: "track.started" | "track.ended" | "track.skipped" | "queue.changed" | "ping" | "show.upcoming" | "show.started" | "show.ended" | "top.published" | "top.rank" | "dedication.played" | "dedication.accepted" | "match.started" | "match.closed" | "certification.failed";
        WebhookInput: {
            /**
             * @description With `{{placeholders}}`: `event`, `delivery_id`, `at_unix_ms`,
             *     `track_id`, `artist`, `title`, `album`, `duration_ms`, `deck`,
             *     `source`, `played_ms`, `reason`. Missing or empty: the default JSON
             *     body.
             */
            body_template?: string | null;
            /** @description `application/json` by default. */
            content_type?: string | null;
            enabled?: boolean;
            /** @description At least one of `track.started`, `track.ended`, `track.skipped`. */
            events: components["schemas"]["WebhookEvent"][];
            include_fx?: boolean;
            name: string;
            /** @description `http` or `https`. It may be an address of your network. */
            url: string;
        };
        WebhookSecret: {
            /** @description Shown once. */
            secret: string;
        };
        /** @description A webhook, without its secret. */
        WebhookView: {
            /** @description Missing: the default JSON body (`Payload`). */
            body_template?: string | null;
            content_type: string;
            /** Format: int64 */
            created_at_unix_ms: number;
            enabled: boolean;
            events: components["schemas"]["WebhookEvent"][];
            /** Format: int64 */
            id: number;
            /** @description Also send the FX player's tracks (jingles, liners). */
            include_fx: boolean;
            last_delivery?: components["schemas"]["DeliverySummary"] | null;
            name: string;
            url: string;
        };
        /** @description The page and the small widget on the station's website. */
        WebsiteSettings: {
            /** @default message */
            closed: components["schemas"]["Closed"];
            /**
             * @description With `{day}` and `{hour}` for the next opening; empty: the widget's
             *     own sentence.
             * @default
             */
            closed_message: string;
            /**
             * @description `#rrggbb`.
             * @default #c62828
             */
            color: string;
            /**
             * @description The website's page of the show, for `{link}`.
             * @default null
             */
            page_url: string | null;
            /**
             * @description Whether the small widget shows (the dedicated page always does).
             * @default true
             */
            small_widget: boolean;
            /**
             * @description The show's name on the website; empty: its name in the listener's
             *     language.
             * @default
             */
            title: string;
        };
        /** @description The week's most and least liked tracks. */
        WeekLikes: {
            /**
             * Format: int64
             * @description Monday 00:00, in the station's time zone.
             */
            from_unix_ms: number;
            least_liked: components["schemas"]["RankedTrack"][];
            /**
             * Format: int64
             * @description Votes a track needs to be ranked.
             */
            min_votes: number;
            most_liked: components["schemas"]["RankedTrack"][];
        };
        /** @description Weights move with plays and requests (multiplied by these factors). */
        WeightSettings: {
            /**
             * Format: double
             * @description Each play multiplies the track's weights by this, 0.5 to 1 (1: weights stay).
             * @default 1
             */
            play_factor: number;
            /**
             * Format: double
             * @description Each request multiplies the track's weights by this, 1 to 2 (1: weights stay).
             * @default 1
             */
            request_factor: number;
        };
        /**
         * @description The web UI's width.
         * @enum {string}
         */
        Width: "normal" | "wide" | "full";
        /** @description Separation windows, in minutes; 0 turns a rule off. */
        Windows: {
            /**
             * Format: int32
             * @description Do not play the same album within.
             * @default 60
             */
            album_min: number;
            /**
             * Format: int32
             * @description Do not play the same artist (or a similar one) within.
             * @default 120
             */
            artist_min: number;
            /**
             * Format: int32
             * @description The same daypart on the following days: a track played in a
             *     daypart does not play in that daypart on this many days after
             *     ([`crate::dayparts::holds_days`]), 0 to 7; 0: off.
             * @default 0
             */
            daypart_days: number;
            /**
             * Format: int32
             * @description Daypart separation: a track played in a daypart does not play in
             *     this many dayparts after it ([`crate::dayparts`]); 0: off.
             * @default 0
             */
            dayparts: number;
            /**
             * Format: int32
             * @description Do not play the same title (any version) within.
             * @default 240
             */
            title_min: number;
            /**
             * Format: int32
             * @description Do not play the same track within.
             * @default 240
             */
            track_min: number;
        };
        /** @description The key of an encrypted backup. */
        WithKey: {
            /** @description The secret key, `AGE-SECRET-KEY-1…`, or the contents of its file. */
            key?: string | null;
        };
        /** Format: int64 */
        u64: number;
    };
    responses: never;
    parameters: never;
    requestBodies: never;
    headers: never;
    pathItems: never;
}
export type $defs = Record<string, never>;
export interface operations {
    about: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["About"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    clear_stopped: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StoppedCleared"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_agc_presets: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AgcPreset"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    create_agc_preset: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AgcPresetInput"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AgcPreset"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    update_agc_preset: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AgcPresetInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AgcPreset"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_agc_preset: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    move_name: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MoveName"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Artist"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_suggestions: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ArtistSuggestion"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    look_up_relations: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LibraryTask"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    review_suggestion: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SuggestionReview"];
            };
        };
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_artists: {
        parameters: {
            query?: {
                /** @description Matches any of the artist's names. */
                q?: string;
                /** @description 1 to 200, 50 by default. */
                limit?: number;
                offset?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ArtistPage"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_artist: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Artist"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    patch_artist: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ArtistPatch"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Artist"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    merge_artist: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MergeRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Artist"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    add_similar: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
                other: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    remove_similar: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
                other: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    login: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LoginRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["User"];
                };
            };
            /** @description A second factor is needed */
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SecondFactorNeeded"];
                };
            };
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            /** @description Too many failures for this username */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    login_recovery: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CodeRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["User"];
                };
            };
            /** @description No sign-in waiting, or it expired */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            /** @description Wrong code */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            /** @description Too many failures for this username */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    login_totp: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CodeRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["User"];
                };
            };
            /** @description No sign-in waiting, or it expired */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            /** @description Wrong code */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            /** @description Too many failures for this username */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    login_webauthn_finish: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["WebauthnCredential"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["User"];
                };
            };
            /** @description No sign-in waiting, or it expired */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            /** @description The passkey was refused */
            422: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            /** @description Too many failures for this username */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    login_webauthn_start: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["WebauthnOptions"];
                };
            };
            /** @description No sign-in waiting, or it expired */
            401: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    logout: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    me: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["User"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    change_password: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PasswordChange"];
            };
        };
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    set_preferences: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["Preferences"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["User"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_two_factor: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TwoFactorView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    start_passkey: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NewPasskey"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["WebauthnOptions"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    finish_passkey: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["WebauthnCredential"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FactorAdded"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    remove_passkey: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PasswordCheck"];
            };
        };
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    rename_passkey: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PasskeyRename"];
            };
        };
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    regenerate_codes: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PasswordCheck"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RecoveryCodes"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    start_totp: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PasswordCheck"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TotpSetup"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    remove_totp: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PasswordCheck"];
            };
        };
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    confirm_totp: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CodeRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FactorAdded"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_backups: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BackupView"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    create_backup: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BackupView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_key: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["KeyView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    new_key: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NewKeyRequest"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NewKey"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    drop_key: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["KeyView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    check_key: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["KeyRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Checked"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    confirm_key: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["KeyRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Confirmed"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    later: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    upload_and_restore: {
        parameters: {
            query?: never;
            header?: {
                /** @description The key of an encrypted file */
                "X-Heron-Backup-Key"?: string | null;
            };
            path?: never;
            cookie?: never;
        };
        /** @description A configuration file, `.json` or `.json.age` */
        requestBody: {
            content: {
                "application/octet-stream": string;
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RestoreReport"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_state: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BackupState"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_tests: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TestsView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_backup: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                name: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    download_config: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                name: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": unknown;
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    download_database: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                name: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/gzip": unknown;
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    restore_backup: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                name: string;
            };
            cookie?: never;
        };
        /** @description The key of an encrypted backup */
        requestBody?: {
            content: {
                "application/json": components["schemas"]["WithKey"] | null;
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RestoreReport"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    test_backup: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                name: string;
            };
            cookie?: never;
        };
        /** @description The key of an encrypted backup */
        requestBody?: {
            content: {
                "application/json": components["schemas"]["WithKey"] | null;
            };
        };
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Testing"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_categories: {
        parameters: {
            query?: {
                /** @description Only the categories this station uses. */
                station_id?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Category"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    create_category: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CategoryInput"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Category"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_category: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Category"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    update_category: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CategoryInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Category"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_category: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_types: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CategoryType"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    create_type: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CategoryTypeInput"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CategoryType"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    update_type: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CategoryTypeInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CategoryType"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_type: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    certification_days: {
        parameters: {
            query: {
                /** @description The first day, `YYYY-MM-DD` in the station's time zone. */
                from: string;
                /** @description The last day, included; 62 days at most. */
                to: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CertificationDay"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_day: {
        parameters: {
            query: {
                /** @description The server whose day is deleted. */
                server_id: number;
            };
            header?: never;
            path: {
                /** @description `YYYY-MM-DD`, in the station's time zone */
                day: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeletedDay"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_certification_deliveries: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CertificationDelivery"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    create_certification_delivery: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CertificationDeliveryInput"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CertificationDelivery"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_certification_delivery: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CertificationDelivery"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    update_certification_delivery: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CertificationDeliveryInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CertificationDelivery"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_certification_delivery: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_certification_runs: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeliveryRun"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    send_certification_day: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SendDay"];
            };
        };
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeliveryRun"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    test_certification_delivery: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeliveryTest"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    export_day: {
        parameters: {
            query: {
                /** @description `YYYY-MM-DD`, in the station's time zone: the lines logged that day. */
                day: string;
                server_id: number;
                /** @description Only this mount (`/live`). */
                mount?: string;
                format: "raw" | "combined" | "csv" | "json";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "text/plain": string;
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_certification_sources: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AccessLogView"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_clocks: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ClockView"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    create_clock: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ClockInput"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ClockView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    preview_clock: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PreviewRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ClockPreview"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_clock: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ClockView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    update_clock: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ClockInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ClockView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_clock: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_cover_candidates: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CandidateAlbum"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    refuse_cover_candidates: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RefuseRequest"];
            };
        };
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    accept_cover_candidate: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AcceptRequest"];
            };
        };
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LibraryTask"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    fetch_covers: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["FetchRequest"];
            };
        };
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LibraryTask"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_dedications: {
        parameters: {
            query?: {
                /** @description Only the requests of this status. */
                status?: components["schemas"]["DedicationStatus"];
                /** @description 1 to 200, 100 by default. */
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DedicationList"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_dedication_settings: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DedicationSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_dedication_settings: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DedicationSettings"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DedicationSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    accept_dedication: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The request's ID */
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AcceptDedication"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Dedication"];
                };
            };
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    refuse_dedication: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The request's ID */
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RefuseDedication"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Dedication"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_profiles: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EncoderProfileView"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    create_profile: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EncoderProfileInput"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EncoderProfileView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_profile: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EncoderProfileView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    update_profile: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EncoderProfileInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EncoderProfileView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_profile: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    engine_status: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EngineStatus"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_presets: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EqPreset"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    create_preset: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EqPresetInput"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EqPreset"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    update_preset: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EqPresetInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EqPreset"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_preset: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_exact_times: {
        parameters: {
            query?: {
                /** @description `2026-11-08`; today, in the station's time zone, by default. */
                day?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ExactTimesDay"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_exact_calculation: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The calculation's ID */
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CalculationDetail"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    use_exact_attempt: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The calculation's ID */
                id: number;
                /** @description The attempt's number */
                n: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    drop_exact_choice: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    recalculate_exact_time: {
        parameters: {
            query?: {
                /**
                 * @description The exact time (Unix ms): the next one the queue plans for by
                 *     default.
                 */
                exact_at_unix_ms?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Recalculated"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_featured_day: {
        parameters: {
            query?: {
                /** @description `YYYY-MM-DD`; today by default. */
                date?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Day"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_featured_planning: {
        parameters: {
            query?: {
                /** @description The first date (`YYYY-MM-DD`): this week, or today, by default. */
                from?: string;
                /** @description The last date: 12 weeks, or 31 days, after the first by default. */
                to?: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Planning"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_featured_entry: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The Monday of the week, or the day (YYYY-MM-DD) */
                date: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EntryInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PlanningEntry"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_featured_entry: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The Monday of the week, or the day (YYYY-MM-DD) */
                date: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_featured_settings: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FeaturedSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_featured_settings: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["FeaturedSettings"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FeaturedSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    gateway_state: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["GatewayState"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    gateway_submit: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's code */
                code: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DedicationFields"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Followed"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    gateway_follow: {
        parameters: {
            query: {
                /** @description The key of the follow link. */
                id: string;
            };
            header?: never;
            path: {
                /** @description The station's code */
                code: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Followed"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    gateway_search: {
        parameters: {
            query: {
                /** @description 2 to 60 characters of the artist or the title. */
                q: string;
            };
            header?: never;
            path: {
                /** @description The station's code */
                code: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RequestableTrack"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    gateway_votes: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's code */
                code: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["VoteBatch"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["VotesTaken"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    gateway_match_votes: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's code */
                code: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MatchVoteBatch"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MatchVotesTaken"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_history: {
        parameters: {
            query?: {
                /** @description Plays started before this time (Unix ms), for the next page. */
                before?: number;
                /** @description Plays started at or after this time (Unix ms). */
                after?: number;
                /** @description Only this track. */
                track_id?: number;
                /** @description Leave out the FX player (jingles played over the music). */
                exclude_fx?: boolean;
                /** @description Only tracks in a category of this type (*Song*, *Jingle*…). */
                category_type_id?: number;
                /** @description Only plays that have ended: not the track on air. */
                finished?: boolean;
                /** @description 1 to 500, 50 by default. */
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Play"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    report: {
        parameters: {
            query?: never;
            header: {
                /** @description The path and query requested */
                "X-Original-URI": string;
                /** @description The listener's address: never stored */
                "X-Real-IP": string;
            };
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_labels: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Label"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    create_label: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LabelInput"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Label"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    update_label: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LabelInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Label"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_label: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    merge_label: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LabelMerge"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Label"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_batches: {
        parameters: {
            query?: {
                /** @description 1 to 200, 20 by default. */
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Batch"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    undo_batch: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LibraryTask"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    apply: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ImportApplyRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TrackImport"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    preview: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ImportPreviewRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ImportPreview"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_imports: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TrackImport"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    undo: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TrackImport"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    integrity: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Integrity"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    check_files_again: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Integrity"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    fetch_details: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DetailsRequest"];
            };
        };
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LibraryTask"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    plan_organization: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LibraryTask"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    apply_organization: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                plan_task_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LibraryTask"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_review: {
        parameters: {
            query?: {
                /** @description 1 to 200, 50 by default. */
                limit?: number;
                offset?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ReviewPage"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    library_status: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LibraryStatus"];
                };
            };
            "5XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    count_tag_overrides: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TagOverridesCount"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    write_tag_overrides: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LibraryTask"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    tag_values: {
        parameters: {
            query: {
                field: "artist" | "album_artist" | "album";
                /**
                 * @description What was typed: 1 to 100 characters, matching the start of a word,
                 *     ignoring case and accents.
                 */
                q: string;
                /** @description For `album`: this artist's (or album artist's) albums come first. */
                artist?: string;
                /** @description 1 to 50, 10 by default. */
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TagValues"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_tasks: {
        parameters: {
            query?: {
                /** @description 1 to 200, 20 by default. */
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LibraryTask"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_task: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LibraryTask"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    todo_counts: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TodoCounts"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_trash: {
        parameters: {
            query?: {
                /** @description 1 to 200, 50 by default. */
                limit?: number;
                offset?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TrashPage"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    empty_trash: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LibraryTask"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    restore_batch: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                batch_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LibraryTask"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    current: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LikesNow"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    track_likes: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The track's ID */
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TrackLikes"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    week: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["WeekLikes"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    audience_route: {
        parameters: {
            query: {
                /** @description First day (`YYYY-MM-DD`, station time). */
                from: string;
                /** @description Last day, included. */
                to: string;
                /** @description Only this output; the whole station otherwise. */
                output_id?: number;
                /** @description Only this server's part; every server's otherwise. */
                server_id?: number;
                format?: "json" | "csv";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AudienceComparison"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    breakdown_route: {
        parameters: {
            query: {
                /** @description First day (`YYYY-MM-DD`, station time). */
                from: string;
                /** @description Last day, included. */
                to: string;
                /** @description Only this output; the whole station otherwise. */
                output_id?: number;
                /** @description Only this server's part; every server's otherwise. */
                server_id?: number;
                /** @description By country (by default), device or player. */
                by?: "country" | "device" | "player";
                format?: "json" | "csv";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Breakdown"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    days: {
        parameters: {
            query: {
                /** @description First day (`YYYY-MM-DD`, station time). */
                from: string;
                /** @description Last day, included. */
                to: string;
                /** @description Only this output; the whole station otherwise. */
                output_id?: number;
                /**
                 * @description Only this server's part (the master or a relay); every server's
                 *     otherwise.
                 */
                server_id?: number;
                /** @description Rows per hour, day (by default), week or month. */
                group?: "hour" | "day" | "week" | "month";
                format?: "json" | "csv";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PeriodTotals"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    hours_of_day: {
        parameters: {
            query: {
                /** @description First day (`YYYY-MM-DD`, station time). */
                from: string;
                /** @description Last day, included. */
                to: string;
                /** @description Only this output; the whole station otherwise. */
                output_id?: number;
                /** @description Only this server's part; every server's otherwise. */
                server_id?: number;
                format?: "json" | "csv";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HourOfDay"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    now: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListenersNow"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    samples: {
        parameters: {
            query: {
                /** @description From this time (Unix ms). */
                from_unix_ms: number;
                /** @description Until this time (Unix ms), at most 8 days after `from_unix_ms`. */
                to_unix_ms: number;
                /** @description Only this output; the whole station otherwise. */
                output_id?: number;
                /**
                 * @description Only this server's part (the master or a relay); every server's
                 *     otherwise.
                 */
                server_id?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MinuteSample"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    tracks: {
        parameters: {
            query: {
                /** @description First day (`YYYY-MM-DD`, station time). */
                from: string;
                /** @description Last day, included. */
                to: string;
                /** @description Only the listeners of this output; the whole station's otherwise. */
                output_id?: number;
                /** @description Only this server's part; every server's otherwise. */
                server_id?: number;
                /** @description Tracks played fewer times are left out, 3 by default. */
                min_plays?: number;
                /** @description 1 to 500, 50 by default. */
                limit?: number;
                format?: "json" | "csv";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TrackListeners"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    live: {
        parameters: {
            query?: {
                /** @description Send levels ten times a second (default true). */
                levels?: boolean;
                /** @description Send the other stations the user sees, in short (default false). */
                stations?: boolean;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description WebSocket of LiveMessage */
            101: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LiveMessage"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    current_match: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MatchView"] | null;
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    cancel_match: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MatchView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    close_match: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MatchView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    match_history: {
        parameters: {
            query?: {
                /** @description 1 to 200, 50 by default. */
                limit?: number;
                /** @description The matches before this ID: the next page. */
                before?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MatchHistory"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_match_settings: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MatchSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_match_settings: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MatchSettings"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MatchSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_medleys: {
        parameters: {
            query?: {
                /** @description Only the medleys of this station. */
                station_id?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Medley"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    create_medley: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MedleyInput"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Medley"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_medley: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Medley"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    update_medley: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MedleyInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Medley"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_medley: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_candidates: {
        parameters: {
            query: {
                kind: components["schemas"]["PartKind"];
                /** @description Where the liner goes, for a liner: `between` by default. */
                slot?: "start" | "between" | "end";
            };
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PartView"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    duplicate_medley: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Medley"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    pick_part: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PickRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PartView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    plan_medley: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MedleyPlan"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_preview: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "audio/wav": unknown;
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    preview_medley: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RenderRequest"];
            };
        };
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LibraryTask"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    render_medley: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RenderRequest"];
            };
        };
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LibraryTask"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_modules: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Modules"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_modules: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["Modules"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Modules"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    monitor: {
        parameters: {
            query?: {
                /** @description `opus` (the default) or `pcm`. */
                codec?: components["schemas"]["MonitorCodec"];
                /** @description `processed` (the default) or `raw`. */
                tap?: components["schemas"]["MonitorTap"];
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description WebSocket of the sound and MonitorMessage */
            101: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MonitorMessage"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            /** @description 8 listeners already */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_outputs: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OutputView"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    create_output: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OutputInput"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OutputView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_output: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OutputView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    update_output: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OutputInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OutputView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_output: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    duplicate_output: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OutputView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_player: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PlayerState"];
                };
            };
            /** @description Engine unreachable */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    play_fx: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PlayFxRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PlayFxResponse"];
                };
            };
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    stop_fx: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_levels: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Levels"];
                };
            };
            /** @description Engine unreachable */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    pause: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    resume: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    skip: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    preview_transition: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TransitionRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TransitionPreview"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    public_cover: {
        parameters: {
            query?: {
                /** @description 600 (the default) or 96. */
                size?: number;
            };
            header?: never;
            path: {
                hash: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "image/jpeg": number[];
                };
            };
            304: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    public_history: {
        parameters: {
            query?: {
                /** @description Plays started before this time (Unix ms), for the next page. */
                before?: number;
                /** @description 1 to 50, 20 by default. */
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PublicPlay"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    now_playing: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NowPlaying"];
                };
            };
        };
    };
    public_queue: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PublicQueue"];
                };
            };
            "5XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    public_history_on_station: {
        parameters: {
            query?: {
                /** @description Plays started before this time (Unix ms), for the next page. */
                before?: number;
                /** @description 1 to 50, 20 by default. */
                limit?: number;
            };
            header?: never;
            path: {
                /** @description The station's code */
                code: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PublicPlay"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    now_playing_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's code */
                code: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["NowPlaying"];
                };
            };
        };
    };
    public_queue_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's code */
                code: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PublicQueue"];
                };
            };
            "5XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_queue: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["QueueEntry"][];
                };
            };
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    enqueue: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EnqueueRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EnqueueResponse"];
                };
            };
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    clear_queue: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    remove_entry: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                entry_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    move_entry: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                entry_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MoveRequest"];
            };
        };
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_restrictions: {
        parameters: {
            query?: {
                /** @description `track`, `artist` or `category`. */
                target?: string;
                target_id?: number;
                /** @description Only those that apply to this station. */
                station_id?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RestrictionView"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    create_restriction: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RestrictionInput"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RestrictionView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    update_restriction: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RestrictionInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RestrictionView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_restriction: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    reset_station_counters: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CountersReset"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_picks: {
        parameters: {
            query?: {
                /** @description Picks before this one, for the next page. */
                before?: number;
                /** @description Only this track. */
                track_id?: number;
                /** @description 1 to 200, 50 by default. */
                limit?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RotationPick"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    simulate: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SimulationRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SimulationReport"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_default: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ScheduledHour"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_default: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ScheduledHour"][];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ScheduledHour"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_schedules: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Schedules"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    create_schedule: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NewSchedule"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ScheduleView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_schedule: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ScheduleView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    update_schedule: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ScheduleUpdate"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ScheduleView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_schedule: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_agc: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AgcSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_agc: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AgcSettings"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AgcSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_analysis: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AnalysisSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_analysis: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AnalysisSettings"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AnalysisSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_backup_settings: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BackupSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_backup_settings: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["BackupSettings"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["BackupSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_certification_settings: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CertificationSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_certification_settings: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CertificationSettings"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CertificationSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_eq: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EqSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_eq: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EqSettings"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EqSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_library: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LibrarySettingsView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    patch_library: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LibrarySettingsPatch"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LibrarySettingsView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_settings: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MedleySettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_settings: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MedleySettings"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MedleySettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_playout: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PlayoutSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_playout: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PlayoutSettings"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PlayoutSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_programming: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProgrammingSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_programming: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ProgrammingSettings"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ProgrammingSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_queue_settings: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["QueueSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_queue_settings: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["QueueSettings"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["QueueSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_rotation_settings: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RotationSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_rotation_settings: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RotationSettings"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RotationSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_station: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StationSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_station: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StationSettings"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StationSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_station_logo: {
        parameters: {
            query?: {
                /** @description 600 (the default) or 96. */
                size?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "image/jpeg": number[];
                };
            };
            304: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_station_logo: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "image/jpeg": number[];
                "image/png": number[];
                "image/webp": number[];
            };
        };
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_station_logo: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_statistics: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StatisticsSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_statistics: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StatisticsSettings"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StatisticsSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_stream_details: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StreamDetails"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_stream_details: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StreamDetails"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StreamDetails"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_two_factor_settings: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TwoFactorSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_two_factor_settings: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TwoFactorSettings"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TwoFactorSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_shows: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ShowView"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_show: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description dedications, match, featured_artist or likes */
                module: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ShowView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_show: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description dedications, match, featured_artist or likes */
                module: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ShowSettings"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ShowView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_buffer: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Buffer"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    discard_files: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["FileSelection"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Discarded"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    prepare_files: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["Preparation"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Prepared"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    replace_files: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReplaceSelection"];
            };
        };
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LibraryTask"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    edit_staged_tags: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StagedTagEdit"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Prepared"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_staged_audio: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The file */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/octet-stream": unknown;
                };
            };
            /** @description Part of the file */
            206: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    choose: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ChoiceRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StagedFile"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    create_group: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NewGroup"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StagedGroup"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    import_files: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["FileSelection"];
            };
        };
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LibraryTask"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    create_upload: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NewUpload"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StagedFile"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_upload: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StagedFile"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    send_chunk: {
        parameters: {
            query: {
                /** @description Where the chunk goes in the file: the bytes received so far. */
                offset: number;
            };
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/octet-stream": number[];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StagedFile"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_stations: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StationInfo"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    create_station: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StationRequest"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StationInfo"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    stations_audience: {
        parameters: {
            query: {
                /** @description `all` (every station the user sees), or station IDs (`1,2`). */
                stations: string;
                /** @description First day (`YYYY-MM-DD`, station time). */
                from: string;
                /** @description Last day, included. */
                to: string;
                format?: "json" | "csv";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StationsAudience"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    stations_breakdown: {
        parameters: {
            query: {
                /** @description `all` (every station the user sees), or station IDs (`1,2`). */
                stations: string;
                /** @description First day (`YYYY-MM-DD`, station time). */
                from: string;
                /** @description Last day, included. */
                to: string;
                /** @description By country (by default), device or player. */
                by?: "country" | "device" | "player";
                format?: "json" | "csv";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StationsBreakdown"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    stations_days: {
        parameters: {
            query: {
                /** @description `all` (every station the user sees), or station IDs (`1,2`). */
                stations: string;
                /** @description First day (`YYYY-MM-DD`, station time). */
                from: string;
                /** @description Last day, included. */
                to: string;
                /** @description Rows per hour, day (by default), week or month. */
                group?: "hour" | "day" | "week" | "month";
                format?: "json" | "csv";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StationsDays"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    stations_hours_of_day: {
        parameters: {
            query: {
                /** @description `all` (every station the user sees), or station IDs (`1,2`). */
                stations: string;
                /** @description First day (`YYYY-MM-DD`, station time). */
                from: string;
                /** @description Last day, included. */
                to: string;
                format?: "json" | "csv";
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StationsHours"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    stations_now: {
        parameters: {
            query: {
                /** @description `all` (every station the user sees), or station IDs (`1,2`). */
                stations: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StationsNow"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    stations_samples: {
        parameters: {
            query: {
                /** @description `all` (every station the user sees), or station IDs (`1,2`). */
                stations: string;
                /** @description From this time (Unix ms). */
                from_unix_ms: number;
                /** @description Until this time (Unix ms), at most 8 days after `from_unix_ms`. */
                to_unix_ms: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StationsSamples"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_station_info: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StationInfo"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    update_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StationRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StationInfo"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_station_modules: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StationModules"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_station_modules: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["Modules"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StationModules"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    certification_days_on_station: {
        parameters: {
            query: {
                /** @description The first day, `YYYY-MM-DD` in the station's time zone. */
                from: string;
                /** @description The last day, included; 62 days at most. */
                to: string;
            };
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CertificationDay"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_day_on_station: {
        parameters: {
            query: {
                /** @description The server whose day is deleted. */
                server_id: number;
            };
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                /** @description `YYYY-MM-DD`, in the station's time zone */
                day: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeletedDay"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_certification_deliveries_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CertificationDelivery"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    create_certification_delivery_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CertificationDeliveryInput"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CertificationDelivery"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_certification_delivery_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CertificationDelivery"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    update_certification_delivery_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CertificationDeliveryInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CertificationDelivery"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_certification_delivery_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_certification_runs_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeliveryRun"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    send_certification_day_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SendDay"];
            };
        };
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeliveryRun"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    test_certification_delivery_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeliveryTest"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    export_day_on_station: {
        parameters: {
            query: {
                /** @description `YYYY-MM-DD`, in the station's time zone: the lines logged that day. */
                day: string;
                server_id: number;
                /** @description Only this mount (`/live`). */
                mount?: string;
                format: "raw" | "combined" | "csv" | "json";
            };
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "text/plain": string;
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_certification_sources_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AccessLogView"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_clocks_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ClockView"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    create_clock_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ClockInput"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ClockView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    preview_clock_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PreviewRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ClockPreview"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_clock_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ClockView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    update_clock_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ClockInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ClockView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_clock_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_dedications_on_station: {
        parameters: {
            query?: {
                /** @description Only the requests of this status. */
                status?: components["schemas"]["DedicationStatus"];
                /** @description 1 to 200, 100 by default. */
                limit?: number;
            };
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DedicationList"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_dedication_settings_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DedicationSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_dedication_settings_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["DedicationSettings"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DedicationSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    accept_dedication_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                /** @description The request's ID */
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AcceptDedication"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Dedication"];
                };
            };
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    refuse_dedication_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                /** @description The request's ID */
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RefuseDedication"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Dedication"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    engine_status_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EngineStatus"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_exact_times_on_station: {
        parameters: {
            query?: {
                /** @description `2026-11-08`; today, in the station's time zone, by default. */
                day?: string;
            };
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ExactTimesDay"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_exact_calculation_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                /** @description The calculation's ID */
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CalculationDetail"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    use_exact_attempt_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                /** @description The calculation's ID */
                id: number;
                /** @description The attempt's number */
                n: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    drop_exact_choice_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    recalculate_exact_time_on_station: {
        parameters: {
            query?: {
                /**
                 * @description The exact time (Unix ms): the next one the queue plans for by
                 *     default.
                 */
                exact_at_unix_ms?: number;
            };
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Recalculated"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_featured_day_on_station: {
        parameters: {
            query?: {
                /** @description `YYYY-MM-DD`; today by default. */
                date?: string;
            };
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Day"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_featured_planning_on_station: {
        parameters: {
            query?: {
                /** @description The first date (`YYYY-MM-DD`): this week, or today, by default. */
                from?: string;
                /** @description The last date: 12 weeks, or 31 days, after the first by default. */
                to?: string;
            };
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Planning"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_featured_entry_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                /** @description The Monday of the week, or the day (YYYY-MM-DD) */
                date: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EntryInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PlanningEntry"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_featured_entry_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                /** @description The Monday of the week, or the day (YYYY-MM-DD) */
                date: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_featured_settings_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FeaturedSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_featured_settings_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["FeaturedSettings"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["FeaturedSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_history_on_station: {
        parameters: {
            query?: {
                /** @description Plays started before this time (Unix ms), for the next page. */
                before?: number;
                /** @description Plays started at or after this time (Unix ms). */
                after?: number;
                /** @description Only this track. */
                track_id?: number;
                /** @description Leave out the FX player (jingles played over the music). */
                exclude_fx?: boolean;
                /** @description Only tracks in a category of this type (*Song*, *Jingle*…). */
                category_type_id?: number;
                /** @description Only plays that have ended: not the track on air. */
                finished?: boolean;
                /** @description 1 to 500, 50 by default. */
                limit?: number;
            };
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Play"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    current_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LikesNow"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    track_likes_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                /** @description The track's ID */
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TrackLikes"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    week_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["WeekLikes"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    audience_route_on_station: {
        parameters: {
            query: {
                /** @description First day (`YYYY-MM-DD`, station time). */
                from: string;
                /** @description Last day, included. */
                to: string;
                /** @description Only this output; the whole station otherwise. */
                output_id?: number;
                /** @description Only this server's part; every server's otherwise. */
                server_id?: number;
                format?: "json" | "csv";
            };
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AudienceComparison"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    breakdown_route_on_station: {
        parameters: {
            query: {
                /** @description First day (`YYYY-MM-DD`, station time). */
                from: string;
                /** @description Last day, included. */
                to: string;
                /** @description Only this output; the whole station otherwise. */
                output_id?: number;
                /** @description Only this server's part; every server's otherwise. */
                server_id?: number;
                /** @description By country (by default), device or player. */
                by?: "country" | "device" | "player";
                format?: "json" | "csv";
            };
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Breakdown"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    days_on_station: {
        parameters: {
            query: {
                /** @description First day (`YYYY-MM-DD`, station time). */
                from: string;
                /** @description Last day, included. */
                to: string;
                /** @description Only this output; the whole station otherwise. */
                output_id?: number;
                /**
                 * @description Only this server's part (the master or a relay); every server's
                 *     otherwise.
                 */
                server_id?: number;
                /** @description Rows per hour, day (by default), week or month. */
                group?: "hour" | "day" | "week" | "month";
                format?: "json" | "csv";
            };
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PeriodTotals"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    hours_of_day_on_station: {
        parameters: {
            query: {
                /** @description First day (`YYYY-MM-DD`, station time). */
                from: string;
                /** @description Last day, included. */
                to: string;
                /** @description Only this output; the whole station otherwise. */
                output_id?: number;
                /** @description Only this server's part; every server's otherwise. */
                server_id?: number;
                format?: "json" | "csv";
            };
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["HourOfDay"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    now_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ListenersNow"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    samples_on_station: {
        parameters: {
            query: {
                /** @description From this time (Unix ms). */
                from_unix_ms: number;
                /** @description Until this time (Unix ms), at most 8 days after `from_unix_ms`. */
                to_unix_ms: number;
                /** @description Only this output; the whole station otherwise. */
                output_id?: number;
                /**
                 * @description Only this server's part (the master or a relay); every server's
                 *     otherwise.
                 */
                server_id?: number;
            };
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MinuteSample"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    tracks_on_station: {
        parameters: {
            query: {
                /** @description First day (`YYYY-MM-DD`, station time). */
                from: string;
                /** @description Last day, included. */
                to: string;
                /** @description Only the listeners of this output; the whole station's otherwise. */
                output_id?: number;
                /** @description Only this server's part; every server's otherwise. */
                server_id?: number;
                /** @description Tracks played fewer times are left out, 3 by default. */
                min_plays?: number;
                /** @description 1 to 500, 50 by default. */
                limit?: number;
                format?: "json" | "csv";
            };
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TrackListeners"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    live_on_station: {
        parameters: {
            query?: {
                /** @description Send levels ten times a second (default true). */
                levels?: boolean;
                /** @description Send the other stations the user sees, in short (default false). */
                stations?: boolean;
            };
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description WebSocket of LiveMessage */
            101: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LiveMessage"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    current_match_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MatchView"] | null;
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    cancel_match_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MatchView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    close_match_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MatchView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    match_history_on_station: {
        parameters: {
            query?: {
                /** @description 1 to 200, 50 by default. */
                limit?: number;
                /** @description The matches before this ID: the next page. */
                before?: number;
            };
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MatchHistory"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_match_settings_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MatchSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_match_settings_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MatchSettings"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MatchSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    monitor_on_station: {
        parameters: {
            query?: {
                /** @description `opus` (the default) or `pcm`. */
                codec?: components["schemas"]["MonitorCodec"];
                /** @description `processed` (the default) or `raw`. */
                tap?: components["schemas"]["MonitorTap"];
            };
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description WebSocket of the sound and MonitorMessage */
            101: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MonitorMessage"];
                };
            };
            403: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            /** @description 8 listeners already */
            429: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_outputs_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OutputView"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    create_output_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OutputInput"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OutputView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_output_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OutputView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    update_output_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["OutputInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OutputView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_output_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    duplicate_output_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["OutputView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_player_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PlayerState"];
                };
            };
            /** @description Engine unreachable */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    play_fx_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PlayFxRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PlayFxResponse"];
                };
            };
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    stop_fx_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_levels_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Levels"];
                };
            };
            /** @description Engine unreachable */
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    pause_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    resume_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    skip_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    preview_transition_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TransitionRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TransitionPreview"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_queue_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["QueueEntry"][];
                };
            };
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    enqueue_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EnqueueRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EnqueueResponse"];
                };
            };
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    clear_queue_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    remove_entry_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                entry_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    move_entry_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                entry_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MoveRequest"];
            };
        };
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            503: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    reset_station_counters_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CountersReset"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_picks_on_station: {
        parameters: {
            query?: {
                /** @description Picks before this one, for the next page. */
                before?: number;
                /** @description Only this track. */
                track_id?: number;
                /** @description 1 to 200, 50 by default. */
                limit?: number;
            };
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RotationPick"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    simulate_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["SimulationRequest"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SimulationReport"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_default_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ScheduledHour"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_default_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ScheduledHour"][];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ScheduledHour"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_schedules_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Schedules"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    create_schedule_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NewSchedule"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ScheduleView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_schedule_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ScheduleView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    update_schedule_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ScheduleUpdate"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ScheduleView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_schedule_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_agc_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AgcSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_agc_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AgcSettings"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AgcSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_eq_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EqSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_eq_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EqSettings"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["EqSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_settings_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MedleySettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_settings_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["MedleySettings"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["MedleySettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_playout_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PlayoutSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_playout_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["PlayoutSettings"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PlayoutSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_queue_settings_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["QueueSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_queue_settings_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["QueueSettings"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["QueueSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_rotation_settings_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RotationSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_rotation_settings_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["RotationSettings"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RotationSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_station_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StationSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_station_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StationSettings"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StationSettings"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_station_logo_on_station: {
        parameters: {
            query?: {
                /** @description 600 (the default) or 96. */
                size?: number;
            };
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "image/jpeg": number[];
                };
            };
            304: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_station_logo_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "image/jpeg": number[];
                "image/png": number[];
                "image/webp": number[];
            };
        };
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_station_logo_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_stream_details_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StreamDetails"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_stream_details_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StreamDetails"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StreamDetails"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_shows_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ShowView"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_show_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                /** @description dedications, match, featured_artist or likes */
                module: string;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ShowView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_show_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                /** @description dedications, match, featured_artist or likes */
                module: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ShowSettings"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ShowView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_servers_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StreamServerView"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    create_server_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StreamServerInput"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StreamServerView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_server_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StreamServerView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    update_server_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StreamServerInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StreamServerView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_server_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_access_log_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                server_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AccessLogView"] | null;
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_access_log_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                server_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AccessLogInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AccessLogView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_access_log_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                server_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_tops_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TopView"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    create_top_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TopSettings"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TopView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_top_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                /** @description The top */
                top_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TopView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_top_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                /** @description The top */
                top_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TopSettings"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TopView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_top_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                /** @description The top */
                top_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_top_chart_on_station: {
        parameters: {
            query?: {
                /**
                 * @description A chart, by the day it is frozen (`2026-11-08`); the live one by
                 *     default.
                 */
                key?: string;
            };
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                /** @description The top */
                top_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Chart"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_top_charts_on_station: {
        parameters: {
            query?: {
                /** @description Charts before this one (its key), for the next page. */
                before?: string;
                /** @description 1 to 100, 20 by default. */
                limit?: number;
            };
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                /** @description The top */
                top_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PastChart"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    choose_top_new_release_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                /** @description The top */
                top_id: number;
                /** @description The chart: the day it is frozen */
                key: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NewReleaseChoice"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Chart"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    remove_top_track_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                /** @description The top */
                top_id: number;
                /** @description The chart: the day it is frozen */
                key: string;
                /** @description The track */
                track_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Chart"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    restore_top_track_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                /** @description The top */
                top_id: number;
                /** @description The chart: the day it is frozen */
                key: string;
                /** @description The track */
                track_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Chart"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_top_show_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                /** @description The top */
                top_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ShowPlan"] | null;
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    retry_delivery_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeliveryView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_webhooks_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["WebhookView"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    create_webhook_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["WebhookInput"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CreatedWebhook"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_webhook_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["WebhookView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    update_webhook_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["WebhookInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["WebhookView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_webhook_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_deliveries_on_station: {
        parameters: {
            query?: {
                /** @description Deliveries older than this one (its ID), for the next page. */
                before?: number;
                status?: components["schemas"]["DeliveryStatus"];
                /** @description 1 to 200, 50 by default. */
                limit?: number;
            };
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeliveryView"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    rotate_secret_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["WebhookSecret"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    test_webhook_on_station: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The station's ID */
                station_id: number;
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeliveryView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    status: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Status"];
                };
            };
        };
    };
    list_servers: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StreamServerView"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    create_server: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StreamServerInput"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StreamServerView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_server: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StreamServerView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    update_server: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["StreamServerInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["StreamServerView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_server: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_access_log: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                server_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AccessLogView"] | null;
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_access_log: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                server_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["AccessLogInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["AccessLogView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_access_log: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                server_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_tokens: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ApiToken"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    create_token: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NewToken"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CreatedToken"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    revoke_token: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_tops: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TopView"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    create_top: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TopSettings"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TopView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_top: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The top */
                top_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TopView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_top: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The top */
                top_id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TopSettings"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TopView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_top: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The top */
                top_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_top_chart: {
        parameters: {
            query?: {
                /**
                 * @description A chart, by the day it is frozen (`2026-11-08`); the live one by
                 *     default.
                 */
                key?: string;
            };
            header?: never;
            path: {
                /** @description The top */
                top_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Chart"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_top_charts: {
        parameters: {
            query?: {
                /** @description Charts before this one (its key), for the next page. */
                before?: string;
                /** @description 1 to 100, 20 by default. */
                limit?: number;
            };
            header?: never;
            path: {
                /** @description The top */
                top_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PastChart"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    choose_top_new_release: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The top */
                top_id: number;
                /** @description The chart: the day it is frozen */
                key: string;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NewReleaseChoice"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Chart"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    remove_top_track: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The top */
                top_id: number;
                /** @description The chart: the day it is frozen */
                key: string;
                /** @description The track */
                track_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Chart"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    restore_top_track: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The top */
                top_id: number;
                /** @description The chart: the day it is frozen */
                key: string;
                /** @description The track */
                track_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Chart"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_top_show: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                /** @description The top */
                top_id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ShowPlan"] | null;
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_tracks: {
        parameters: {
            query?: {
                /** @description Words found in the title, artist, album, album artist, genre or path. */
                q?: string;
                category_id?: number;
                /** @description Tracks in no category. */
                no_category?: boolean;
                /**
                 * @description Only the enabled songs whose file is there: tracks in at least one
                 *     category of the Song type (the one that exists from the start,
                 *     whatever its name), not disabled, not missing. What *To do* lists.
                 */
                active_songs?: boolean;
                filter?: "playable" | "missing" | "unanalyzed" | "silent" | "disabled" | "needs_review" | "flagged" | "no_cover" | "no_intro" | "no_hook" | "damaged";
                /** @description Tracks with every one of these labels (IDs, comma-separated). */
                labels_all?: string;
                /** @description Tracks with at least one of these labels. */
                labels_any?: string;
                /** @description Tracks with none of these labels. */
                labels_none?: string;
                /**
                 * @description Count plays on this station only: play counts, last played, their
                 *     sort, `never_played` and `not_played_days`. Every station's when
                 *     left out.
                 */
                station_id?: number;
                /**
                 * @description Only the tracks on this station: in one of its categories and in
                 *     none it keeps out of its library (`kept_out_category_ids` of its
                 *     `rotation` settings), what rotation can play there.
                 */
                on_station_id?: number;
                /** @description Tracks never played. */
                never_played?: boolean;
                /** @description Tracks not played for this many days (including those never played). */
                not_played_days?: number;
                /** @description Tracks added in the last this many days. */
                added_days?: number;
                /** @description Tracks created by this import batch (an import from the buffer zone). */
                batch_id?: number;
                /** @description Tracks whose bitrate is below this many kbps. */
                bitrate_below?: number;
                era?: string;
                mood?: string;
                sound_code?: string;
                /** @description `true`: the new tracks (docs/api.md#new-tracks); `false`: the others. */
                new?: boolean;
                genre?: string;
                year_min?: number;
                year_max?: number;
                bpm_min?: number;
                bpm_max?: number;
                /**
                 * @description Tracks whose play ratio, in tenths, is at least this; a disabled
                 *     track counts as 0.
                 */
                ratio_min?: number;
                /**
                 * @description Tracks whose play ratio, in tenths, is at most this (0: the disabled
                 *     tracks).
                 */
                ratio_max?: number;
                /**
                 * @description The period of the likes, in days ending now: 1 to 3650, 30 by
                 *     default. On the station of `station_id`, else of `on_station_id`,
                 *     every station's when neither is given.
                 */
                likes_days?: number;
                /**
                 * @description Tracks with at least this share of likes, in percent (0 to 100);
                 *     tracks without votes are left out.
                 */
                liked_min?: number;
                /** @description Tracks with at most this share of likes, in percent. */
                liked_max?: number;
                /** @description Tracks with at least this many votes (likes and dislikes). */
                votes_min?: number;
                /**
                 * @description `true`: the tracks with their own daypart separation or same
                 *     daypart on the following days; `false`: those that follow their
                 *     categories'.
                 */
                own_dayparts?: boolean;
                sort?: "artist" | "title" | "album" | "added" | "last_played" | "play_count" | "bitrate" | "duration" | "year" | "bpm" | "mood" | "sound_code" | "genre" | "level_min" | "level_max" | "play_ratio" | "liked";
                /** @description Reverses the order of `sort`. */
                desc?: boolean;
                /** @description 1 to 500, 50 by default. */
                limit?: number;
                offset?: number;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TrackPage"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    track_categories: {
        parameters: {
            query: {
                /** @description Track IDs, comma-separated: at most 200. */
                ids: string;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TrackCategories"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    apply_categories: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CategoriesChange"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SelectionResult"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_tracks: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TrackSelection"];
            };
        };
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LibraryTask"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    set_enabled: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["EnabledChange"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SelectionResult"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    apply_labels: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["LabelsChange"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SelectionResult"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    apply_programming: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ProgrammingChange"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SelectionResult"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    import_ratios: {
        parameters: {
            query?: {
                /** @description Checks the file and answers what it would change, writing nothing. */
                dry_run?: boolean;
            };
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "text/csv": string;
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["RatioImport"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    override_tags: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TagOverrides"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["SelectionResult"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    edit_tags: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TagEdit"];
            };
        };
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LibraryTask"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_track: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TrackDetail"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    patch_track: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TrackPatch"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TrackDetail"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_audio: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            /** @description The file */
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/octet-stream": unknown;
                };
            };
            /** @description Part of the file */
            206: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_categories: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CategoryAssignment"][];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TrackCategory"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_track_cover: {
        parameters: {
            query?: {
                /** @description 600 (the default) or 96. */
                size?: number;
            };
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "image/jpeg": number[];
                };
            };
            304: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_track_cover: {
        parameters: {
            query?: {
                /** @description The album's cover (the default), or the track's own. */
                scope?: "album" | "track";
            };
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CoverAddress"];
                "image/jpeg": number[];
                "image/png": number[];
                "image/webp": number[];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TrackCover"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_track_cover: {
        parameters: {
            query?: {
                /** @description The album's cover (the default), or the track's own. */
                scope?: "album" | "track";
            };
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TrackCover"] | null;
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_track_cover_nsfw: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["CoverNsfw"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TrackCover"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_hook: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["HookInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TrackMarkers"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_intro: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["IntroInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TrackMarkers"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    put_overrides: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TrackOverrides"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["TrackOverrides"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_overrides: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_play_grid: {
        parameters: {
            query?: {
                /** @description This station's plays; every station's, added up, when left out. */
                station_id?: number;
                /**
                 * @description The period of the hours of the week: 1 to 365 days ending today, 30
                 *     by default.
                 */
                days?: number;
                /** @description Only the plays of this source. */
                source?: components["schemas"]["PlaySource"];
            };
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["PlayGrid"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    apply_release: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReleaseChoice"];
            };
        };
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LibraryTask"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    keep_tags: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    preview_release: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["ReleaseChoice"];
            };
        };
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LibraryTask"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    search_track: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["TrackSearch"];
            };
        };
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["LibraryTask"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_waveform: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["Waveform"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_users: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["User"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    create_user: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["NewUser"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["User"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_user: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    update_user: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["UserPatch"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["User"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    retry_delivery: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeliveryView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_webhooks: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["WebhookView"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    create_webhook: {
        parameters: {
            query?: never;
            header?: never;
            path?: never;
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["WebhookInput"];
            };
        };
        responses: {
            201: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["CreatedWebhook"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    get_webhook: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["WebhookView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    update_webhook: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody: {
            content: {
                "application/json": components["schemas"]["WebhookInput"];
            };
        };
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["WebhookView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    delete_webhook: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            204: {
                headers: {
                    [name: string]: unknown;
                };
                content?: never;
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    list_deliveries: {
        parameters: {
            query?: {
                /** @description Deliveries older than this one (its ID), for the next page. */
                before?: number;
                status?: components["schemas"]["DeliveryStatus"];
                /** @description 1 to 200, 50 by default. */
                limit?: number;
            };
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeliveryView"][];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    rotate_secret: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            200: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["WebhookSecret"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
    test_webhook: {
        parameters: {
            query?: never;
            header?: never;
            path: {
                id: number;
            };
            cookie?: never;
        };
        requestBody?: never;
        responses: {
            202: {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["DeliveryView"];
                };
            };
            "4XX": {
                headers: {
                    [name: string]: unknown;
                };
                content: {
                    "application/json": components["schemas"]["ErrorBody"];
                };
            };
        };
    };
}
