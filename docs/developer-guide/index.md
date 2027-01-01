# Developer Guide

[Docs home](../index.md)

## Prerequisites

- Node.js ≥ 22.18 (the images use 24), pnpm ≥ 9 (see `engines` in the root `package.json`)
- Podman + `podman compose` (the team runs containers with Podman, not Docker — the compose files are Docker-Compose-compatible)

## Repository layout

```
apps/
  api/                 Node.js/TypeScript GraphQL API
    src/
      index.ts          Express + Apollo Server entry point
      context.ts        per-request GraphQL context (auth lookup, prisma client)
      lib/               auth/ (Cognito sign-in), prisma client, home access checks, input validation (incl. GeoJSON), photo rules and signed URLs; storage/ holds the filesystem and S3 drivers
      cli/               commands run by hand in deployments: migrate.ts, appLogin.ts (limited database login)
      routes/            REST routes outside GraphQL (sign-in, photo upload and serving, health check)
      schema/
        builder.ts       the single Pothos SchemaBuilder instance
        scalars.ts       DateTime / Date / JSON scalars
        enums.ts         GraphQL enums mapped from Prisma enums
        types/           Pothos object types (one file per GraphQL type)
        queries/         root Query fields
        mutations/       root Mutation fields
    test/               unit tests (node:test)
    uploads/            uploaded photos in local dev (gitignored; production uses the `uploads` volume, set by UPLOAD_DIR)
    prisma/
      schema.prisma      database schema (source of truth)
      migrations/
      seed.ts            native species catalog (seedCatalog.ts), sample homes in dev only (seedHomes.ts); compiled for production by tsconfig.seed.json
      fixtures/          sample-parcel.geojson for testing parcel import; virginia-natives.json catalog seed
  web/                  React (Vite) frontend
    public/              logo.svg (source of truth for the logo), generated app-icon PNGs, web manifest, config.json (see Runtime settings)
    config/              the shape of config.json, and the Content-Security-Policy built from it
    test/                unit tests (node:test)
    scripts/             build-icons.sh: regenerates the PNG icons from logo.svg
    src/
      theme.css          fonts, design tokens (CSS variables), base element styles; see Visual Design in the architecture docs
      apollo.ts          Apollo Client instance (auth header, token refresh + retry)
      router.tsx         React Router route table
      stores/            Zustand stores (auth token, map UI state, map editors; mapMode.ts keeps editors exclusive)
      pages/             route-level components, with co-located .graphql operations
      components/        reusable pieces (layout, ui styles, homes, yards, beds, plantings, plants, site, irrigation, featureLayer, plan, map, catalog)
      lib/               small shared helpers (labels, roles, error messages); lib/plan/ holds the plan sheet's geometry, scales and legend
      gql/graphql.ts      generated types + Apollo hooks — do not hand-edit
docs/                   this documentation
infra/                  AWS infrastructure (CDK): config/ per-environment settings, lib/ stacks, test/ template checks
scripts/                backup.sh and restore.sh for the production stack (see Deployment); cognito-env.sh for sign-in settings; invite-user.sh to add people; deploy.sh and run-task.sh for AWS
codegen.ts               GraphQL Code Generator config (root — spans both apps)
docker-compose.yml       production compose (db + api + web)
docker-compose.dev.yml   dev override (db only; api/web run locally with hot reload)
```

## First-time setup

1. Copy `.env.example` to `.env` and to `apps/api/.env`. Set a `DB_PASSWORD`, use it in `DATABASE_URL`, and add the sign-in settings as described under [Signing in](#signing-in).
2. `pnpm install` at the repo root (installs for every workspace package).
3. Start Postgres only: `podman compose -f docker-compose.yml -f docker-compose.dev.yml up db`. `docker-compose.dev.yml` disables the `api`/`web` services and publishes Postgres on `localhost:5432` for local tools to reach.
4. Apply migrations: `pnpm db:migrate` (interactive, dev-friendly) or `pnpm db:migrate:deploy` (non-interactive, matches production).
5. Seed data: `pnpm seed` loads 52 native Virginia species (perennials, grasses, ferns, shrubs, vines, and trees) into the plant catalog. If `SEED_OWNER_EMAIL` is set, it also creates sample homes ("Suburban Home", "Richmond Rental"), each with front and back yards, for whoever signs in with that address. Safe to re-run; skips anything that already exists.

### Signing in

Local development uses the dev environment's Cognito user pool, so signing in needs an internet connection. You need an invitation to that pool.

1. Get the settings (AWS access to the dev account is required):

   ```sh
   aws sso login --profile hamadryad-dev
   scripts/cognito-env.sh >> apps/api/.env
   ```
2. Invite yourself with `scripts/invite-user.sh you@example.com`. If your local database already has a user for you, use its email address. See [Managing users](users.md).

## Day-to-day dev loop

- `pnpm dev` — runs `tsx watch` for the API and Vite for the web app in parallel. Vite proxies `/graphql` and `/auth` to `localhost:3001`, so there's no CORS to think about in dev.
- `pnpm codegen` — regenerates `apps/web/src/gql/graphql.ts` from the live schema plus every `.graphql` file under `apps/web/src`. **The dev API must be running first** (production turns introspection off). Codegen only emits a typed hook for an operation if a `.graphql` file for it exists — a component importing a hook with nothing generating it is usually a missing `.graphql` file, not a broken import.
- `pnpm typecheck` — runs `tsc --noEmit` in every workspace. Treat this as a required gate before calling any change done.
- `pnpm test` — runs the unit tests in every workspace. They need no database or AWS account.
- `pnpm build` — compiles the API and builds the web bundle.
- `pnpm --filter @hamadryad/web preview` — serves the built web app on `localhost:4173` with the production Content-Security-Policy. Use it to check anything that loads from a new address.
- `pnpm --filter @hamadryad/infra synth` — checks that the AWS infrastructure code produces valid templates. It needs no AWS account.

## Runtime settings

The web app loads `/config.json` before it starts, so the same build works in every environment. In development that's `apps/web/public/config.json`. It sets the street map style, the satellite tiles and their credit.

To change map provider, edit the file and reload. If the new style loads tiles, fonts or icons from other addresses, list those in `otherHosts`, or the security policy blocks them in the built app. The policy comes from the same file (`apps/web/config/csp.ts`), so there's nothing else to change.

## Photos in S3 from a laptop

Photos go to `apps/api/uploads` by default. To use the dev bucket instead, run `aws sso login --profile hamadryad-dev` and set the S3 variables described in `.env.example`. Anything you upload is stored in the real dev bucket.

## Verifying the API directly

Useful when checking the schema without the frontend in the loop. Sign in to the app, then copy the access token from any `/graphql` request in the browser's network tab. It works for 15 minutes:

```
curl -s http://localhost:3001/graphql -H "Content-Type: application/json" \
  -H "Authorization: Bearer <token>" -d '{"query":"{ me { id email displayName } }"}'
```

## Known gotchas

`apps/api`'s Pothos/Prisma/JWT dependency wiring is more brittle than it looks — a version bump broke five things at once (DMMF wiring, scalar type params, JWT option types, and GraphQL codegen hooks). See [Sprint 1 build notes](../../sprint1.md#status--complete-verified-2026-08-24) for exactly what broke and why, before re-touching `schema/builder.ts` or the Prisma generator config.

### MapLibre's web worker

MapLibre GL 6 loads a separate worker file (`maplibre-gl-worker.mjs`) that it normally finds next to its own module. Bundling breaks that, so `apps/web/src/components/map/maplibre.ts` imports the worker as a Vite `?url` asset and passes it to `setWorkerUrl`. The package's `exports` map hides its `dist/` folder, so `vite.config.ts` defines a `~maplibre-gl-dist` alias (the `~` stops Vite from pre-bundling it in dev). The worker is an ES module, so it must be served with a JavaScript MIME type: `apps/web/nginx.conf` sets that for `.mjs`, which nginx doesn't map by default. Always import MapLibre through `components/map/maplibre.ts`.

Bed drawing, plant arranging, and the site and irrigation editors each create their own Terra Draw instance, and only while that edit is active, so Terra Draw never intercepts ordinary map clicks. They never run at once (`stores/mapMode.ts`): each one's start button is disabled while another is in progress, and bed clicks are ignored during any. The site and irrigation editors are the same machinery with different rules: `components/featureLayer/` holds the store factory, the Terra Draw hook, the editor panel and the toolbar toggle, and each layer supplies its kinds, styles and properties panel. Terra Draw reserves some feature property names (`mode`, `selected`, `marker`, and others), which is why irrigation markers use `markerType`.

## Deployment

See [Deployment](deployment.md) for running the full stack (including the web/api containers) via `podman compose`: first deploy, seeding, upgrades, rate limits, and backups. To deploy to AWS, see [Deploying to AWS](aws-deploy.md). The [AWS deployment plan](aws-deployment-plan.md) covers the move to AWS (Sprints 14–21), and [AWS account and domain setup](aws-account-setup.md) has the one-time setup steps.

## Backlog

Future tasks and ideas not yet scheduled in the [roadmap](../../plan.md) are [GitHub issues](https://github.com/WerlingM/hamadryad/issues), labeled by area. When one is scheduled, mention it in the sprint's plan, and close it from the pull request that finishes it ("Closes #14").
