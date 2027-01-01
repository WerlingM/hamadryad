# Deployment

[Docs home](../index.md) · [Developer Guide](index.md)

## Production compose

`docker-compose.yml` at the repo root defines three services, brought up with `podman compose up -d`:

- **`db`**: `postgis/postgis:16-3.4`, with a health check gating startup of the API until Postgres accepts connections. Data persists in the `pgdata` volume.
- **`api`**: built from `apps/api/Dockerfile`. A multi-stage build compiles the TypeScript and the seed script. It doesn't apply migrations when it starts; see [Migrations](#migrations). It isn't published on the host: everything reaches it through `web`. Photos persist in the `uploads` volume.
- **`web`**: built from `apps/web/Dockerfile`: the Vite build served by nginx on `WEB_PORT` (default `3000`). nginx also proxies `/graphql`, `/auth/`, `/upload` and `/uploads/` to the API, so the browser sees one origin, as with Vite's proxy in development. It looks the API up through the container network's DNS on each request, so restarting the API alone is safe.

`docker-compose.dev.yml` is a local-dev override: it publishes the `db` port to the host and disables the `api`/`web` services entirely (via Compose `profiles`), since those run locally with hot reload instead. Always pass both files together in dev: `podman compose -f docker-compose.yml -f docker-compose.dev.yml up ...`.

## Environment variables

`.env.example` at the repo root is the source of truth for every variable the stack needs. Copy it to `.env` and fill in real values; don't duplicate the variable list here. If it changes, `.env.example` is what's authoritative.

Production requirements worth calling out:
- **Registration stays off.** `ALLOW_REGISTRATION` is hardcoded to `"false"` in the `api` service, whatever `.env` says, so `register` can't be reached. Accounts come from the seed (below).
- **Distinct secrets.** `JWT_SECRET`, `JWT_REFRESH_SECRET` and `PHOTO_SIGNING_KEY` must be distinct, high-entropy values, so a leaked one doesn't compromise the others. The API won't start without a `PHOTO_SIGNING_KEY` of at least 32 characters.
- **HTTPS, or `COOKIE_SECURE=false`.** The refresh-token cookie is HTTPS-only by default. Browsers drop it over plain HTTP (except on `localhost`), and users are then signed out on every reload. Put a TLS proxy (Caddy, nginx, Traefik) in front of `web`, or, on a trusted home network only, set `COOKIE_SECURE=false`.
- **`TRUST_PROXY`** is the number of proxies in front of the API, so rate limits see each visitor's address rather than the proxy's. The default `1` counts the web container's nginx. Add one for a TLS proxy in front of it.

## First deploy

1. `cp .env.example .env` and set real values for the database password, both JWT secrets and the photo signing key. Leave `NODE_ENV` unset; compose sets `production`.
2. `podman compose up -d --build`, then apply the [migrations](#migrations).
3. Create the first account and load the plant catalog. Run the seed in the API container, passing the admin details only for this command:

   ```sh
   podman exec -e SEED_ADMIN_EMAIL=you@example.com -e SEED_ADMIN_PASSWORD='…' \
     -e SEED_ADMIN_DISPLAY_NAME='Your Name' yardscape_api_1 node seed/prisma/seed.js
   ```

   In production the seed adds the account and the 52-species catalog but no sample homes. It's safe to run again: existing accounts and species are kept. More accounts are added the same way, with a different email.

Use `podman exec` with the container name (`<project>_api_1`; the project defaults to the repo folder's name) rather than `podman compose exec`: podman-compose 1.0 prints the full command, environment and secrets included, and rebuilds the environment from `.env`.

## Upgrades

```sh
git pull
podman compose build
podman compose up -d --force-recreate
```

`--force-recreate` is needed with podman-compose 1.0, which otherwise keeps running the old containers after a rebuild. Data lives in the volumes, so recreating containers loses nothing. Take a backup first, and apply any new [migrations](#migrations) afterward.

## Rate limits

The API counts requests per visitor address, in memory (they reset when the API restarts):

| What | Limit |
|---|---|
| Sign-in attempts from one address | 30 per 15 minutes |
| Failed sign-ins for one account | 10 per 15 minutes; a successful sign-in clears the count |
| Registrations from one address (dev only; production has none) | 10 per hour |
| Token refreshes from one address | 100 per 15 minutes |

Over a limit, sign-in answers with a `RATE_LIMITED` error saying how many minutes to wait, and `/auth/refresh` with HTTP 429.

## Backups

Two volumes hold data: `pgdata` (the database) and `uploads` (planting photos, which the database only references by file name). A backup needs both, taken together.

`scripts/backup.sh [destination]` writes a timestamped folder holding `db.dump` (`pg_dump`, custom format) and `uploads.tar.gz`, then keeps only the newest 14 folders (`BACKUP_KEEP`). The destination defaults to `./backups`, or `BACKUP_DIR`. The stack must be running. A failed run leaves a `.partial` folder and never replaces a good backup. Run it nightly from the host's crontab:

```
30 2 * * * cd /path/to/yardscape && scripts/backup.sh /srv/backups/hamadryad >> /var/log/hamadryad-backup.log 2>&1
```

Copy the backup folder somewhere off the machine too (another disk, cloud storage): a backup on the same disk doesn't survive that disk failing.

**Restoring.** `scripts/restore.sh <backup folder>` replaces all current data and photos with the backup, after you type `restore` to confirm. It stops the web container while it works, so nobody edits mid-restore, then restarts the API and applies any migrations newer than the backup.

Both scripts find the containers by their compose labels. Set `COMPOSE_PROJECT_NAME` if the stack was started with `-p`, and `ENGINE=docker` to use Docker instead of podman.

## Migrations

Migrations are run by hand when a release changes the schema, never by the API as it starts:

```sh
podman exec yardscape_api_1 node dist/cli/migrate.js status
podman exec yardscape_api_1 node dist/cli/migrate.js deploy
```

`status` lists migrations that haven't been applied, and `deploy` applies them. Until then, features that need the new schema fail, while `/health` still reports the API as working.

## Loading only the catalog

`node seed/prisma/seed.js --catalog-only` loads the plant catalog without creating an account. It's for AWS, where accounts will come from Cognito. In development, use `pnpm seed:catalog`.

## The app's database login

`node dist/cli/appLogin.js` creates a second database login that can read and change data but not the schema. It runs with the main login and takes the new one's password from `APP_DB_PASSWORD`. AWS will use it; the compose stack uses one login for everything.
