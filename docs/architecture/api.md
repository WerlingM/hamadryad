# API Design

[Docs home](../index.md) · [Architecture](index.md)

## GraphQL as the contract

The schema lives in `apps/api/src/schema/` and is built with Pothos's `SchemaBuilder` (`builder.ts`). Every type, query, and mutation file imports that single builder instance and registers fields on it as a side effect of being imported; `schema/index.ts` assembles the final schema.

Two entry points sit on the root `Query` type by design:

- `home(id)` / `homes` — traverse into a property's yards, beds, and plantings.
- `catalog` / `catalogSpecies(id)` — independent access to the shared plant catalog, not tied to any home.

Collection fields (`yards`, `beds`, `plantings`) accept a filter argument so the client can filter at the field level (e.g., beds by sunlight) without extra round-trips. Mutations return the mutated object so Apollo's normalized cache updates automatically wherever that entity is referenced, instead of requiring a manual refetch.

## REST endpoints (alongside GraphQL)

A few things don't fit GraphQL cleanly and stay as plain REST:

- `POST /auth/refresh` — reads the httpOnly refresh cookie, returns a new access token, and rotates the refresh cookie. GraphQL's JSON transport isn't a good fit for setting cookies from a mutation response the way the browser needs.
- `POST /auth/logout` — clears the refresh cookie (the browser can't, since it's httpOnly) and returns 204. Refresh tokens are stateless JWTs, so this doesn't revoke one that was already copied elsewhere.
- `GET /health` — 200 when the API can reach its database, 503 when it can't (or gets no answer within 3 seconds).
- `POST /upload` and `GET /uploads/:name` — photo upload and serving; see [Photos](#photos). GraphQL multipart upload support is comparatively finicky for the value it adds here.

## Auth approach

People sign in on [Amazon Cognito](../developer-guide/aws-deployment-plan.md#sign-in-with-cognito)'s hosted pages. The API sits between the browser and Cognito, so the page only ever holds a short-lived access token.

| Route | What it does |
|---|---|
| `GET /auth/login?returnTo=/path` | Sends the browser to Cognito's sign-in page. `returnTo` must be a page of this app. |
| `GET /auth/confirm` | Asks someone already signed in for their password again, then returns to `/account`. Needed before changing two-step sign-in. |
| `GET /auth/callback` | Where Cognito returns. Exchanges the code, matches the person to a `User`, sets the refresh cookie and goes back to the app. On failure it goes to `/login?error=sign-in` or `?error=account`. |
| `POST /auth/refresh` | Trades the cookie for a new access token, `{ token }`. 401 means the session has ended; 503 means Cognito couldn't be reached and the session is kept. |
| `POST /auth/logout` | Revokes the session, clears the cookie and returns `{ url }`, Cognito's sign-out page, which the browser must visit. |
| `GET /auth/mfa`, `POST /auth/mfa/start`, `/enable` and `/disable` | Read and change two-step sign-in. 403 means the password must be confirmed again. |

- **Two-step sign-in:** Cognito's pages ask for codes, but have no screen for turning them on when it's optional, so the app has one. Changing it takes a token that can alter the Cognito account. Only `/auth/confirm` requests one; it's kept for ten minutes in an httpOnly cookie scoped to `/auth/mfa`, and the page never sees it.
- **Protection during sign-in:** each one has its own state, nonce and PKCE secret, kept in an httpOnly cookie for ten minutes and usable once.
- **Access token:** issued by Cognito and valid for 15 minutes. It's held only in memory in the frontend's Zustand `authStore`, never in `localStorage` or a readable cookie, and sent as `Authorization: Bearer <token>`. The API checks its signature against Cognito's published keys, without calling Cognito, so a token stays usable until it expires even after signing out.
- **Refresh token:** valid for 30 days from signing in, in an `httpOnly; Secure; SameSite=Strict` cookie scoped to `/auth`. Every refresh replaces it, without extending the 30 days.
- **Matching people to users:** `User.cognitoId` holds Cognito's ID. On a first sign-in, someone whose *verified* email address matches an existing user with no Cognito ID is linked to it; otherwise a user is created. An address linked to a different Cognito account is refused.
- The sign-in routes allow 100 requests per address in 15 minutes. Cognito handles repeated wrong passwords.

The code is in `apps/api/src/routes/auth.ts`, `apps/api/src/routes/mfa.ts` and `apps/api/src/lib/auth/`.

## Errors

Every error carries an `extensions.code` the client can act on: `UNAUTHENTICATED`, `FORBIDDEN`, `NOT_FOUND`, `BAD_USER_INPUT` (with a message naming the field, e.g. `name: is required`), `CONFLICT` (a layer or layout changed since it was loaded), `RATE_LIMITED` (with `retryAfter` in seconds), or `INTERNAL_SERVER_ERROR`.

Resolvers validate their input with Zod and throw coded errors themselves. `formatError` (`lib/graphqlErrors.ts`) catches what slips past: a Prisma unique-constraint error becomes `BAD_USER_INPUT` ("That scientific name is already in use."), a missing record `NOT_FOUND`, a malformed ID `BAD_USER_INPUT`. In production any other error is logged and reaches the client only as a generic `INTERNAL_SERVER_ERROR`, with no stack trace. Introspection is also off in production; `pnpm codegen` runs against the dev server.

## Home access rules

Every home-related query and mutation requires sign-in and checks the caller's `HomeMember` role (`apps/api/src/lib/homeAccess.ts`):

| Action | Allowed roles |
|---|---|
| See a home and its yards (`homes`, `home`) | Owner, Editor, Viewer |
| See beds, plantings, their comments and photos (`bed`, `planting`) | Owner, Editor, Viewer |
| Edit a home; add, edit, or delete yards, beds, and plantings; comment; add or delete photos | Owner, Editor |
| Delete a home | Owner |

Non-members get `NOT_FOUND` (not `FORBIDDEN`) so home, yard, and bed IDs aren't confirmed to people who can't see them; `home(id)` simply returns `null`. Members with too low a role get `FORBIDDEN`. `Home.myRole` exposes the caller's role so the UI can hide actions they can't take.

Error codes the client can rely on: `UNAUTHENTICATED` (missing/expired token — the web client refreshes the token and retries once), `BAD_USER_INPUT` (validation; inputs are checked with zod), `NOT_FOUND`, `FORBIDDEN`.

## Implemented schema

- **Sprint 1:** `me` (and `login` and `register`, removed in Sprint 17).
- **Sprint 2:** `homes`, `home(id)`, `Home.yards(filter: YardFilter)` (filter by `location`, ordered by `sortOrder`), `Home.members`, `Home.myRole`, and `createHome` / `updateHome` / `deleteHome`, `createYard` / `updateYard` / `deleteYard`.
- **Sprint 3:** `Home.parcelGeoJson`, `importParcel(homeId, geoJson)` (owners and editors), and the read-only `Bed` type via `Yard.beds(filter: BedFilter)` (filter by `sunlight` / `moisture`). `Bed.geometry` is read with PostGIS through a per-request DataLoader (`apps/api/src/lib/loaders.ts`), so a page of beds costs one query.

- **Sprint 4:** `bed(id)`, `Bed.comments` (newest first), `createBed(yardId, input)`, `updateBed(id, input)` (can move a bed to another yard in the same home and replace its outline), `deleteBed`, and `addBedComment(bedId, body)`.
- **Sprint 5:** `catalog(filter, first, after)`, `catalogSpecies(id)`, `catalogTags`, `createCatalogSpecies(input)`, and `updateCatalogSpecies(id, input)`. Any signed-in user can read and edit the shared catalog.
- **Sprint 6:** `planting(id)`, `Bed.plantings(filter: PlantingFilter)` (by `status` and/or `speciesId`, oldest first), `Planting.photos` (oldest first) and `Planting.comments` (newest first), `createPlanting(bedId, input)`, `updatePlanting(id, input)`, `deletePlanting`, `addPlantingComment`, `addPlantingPhoto(plantingId, input)`, `deletePlantingPhoto`, `deleteCatalogSpecies`, and `CatalogSpecies.plantingCount`. Relation fields (`Bed.plantings`, `Planting.species`, and so on) are batched by the Pothos Prisma plugin's query planning, so a bed list doesn't cost a query per bed and no hand-written DataLoader is needed. A planting's species must exist in the catalog; `quantity` is 1 or more; `pricePaidCents` is the total for the planting.
- **Sprint 8:** the report queries `purchaseHistory(filter)`, `bedSummary(homeId)`, `crossHomeCandidates(sourceHomeId, targetHomeId)`, and `maintenanceCalendar(homeId, month)`. See [Reports](#reports).
- **Sprint 9:** `CatalogSpecies.form`, `nativeStatus`, `bloomColor`, `symbolPattern` and `symbolColor`, the same fields on the create and update inputs, and `form` / `nativeStatus` on `CatalogFilter`.
- **Sprint 13:** no schema changes. Error codes and messages tidied (see [Errors](#errors)), sign-in rate limited, and `login`/`register` validated like every other mutation, with length limits.
- **Sprint 12:** `Home.planNotes` and `createPlanNote`, `updatePlanNote`, `deletePlanNote` (owners and editors), with positions as `[lng, lat]`. `PlacedPlanting` now carries each species' bloom months and moisture for the plan sheet; the sheet itself is drawn in the browser.
- **Sprint 11:** `Home.siteLayer` (null until first saved) and `saveSiteLayer(homeId, featureCollection, baseUpdatedAt)`, saved like irrigation. See [Site layer saves](#site-layer-saves).
- **Sprint 10:** `Planting.positions`, `Bed.layoutUpdatedAt`, and `saveBedLayout(bedId, plantings, baseLayoutUpdatedAt)`. See [Plant layout saves](#plant-layout-saves).
- **Sprint 7:** `Home.irrigationLayer` (null until first saved) and `saveIrrigationLayer(homeId, featureCollection, baseUpdatedAt)` for owners and editors. See [Irrigation layer saves](#irrigation-layer-saves).

### Catalog search and pagination

`catalog` returns a Relay-style `CatalogConnection` (`edges { cursor node }`, `pageInfo`, `totalCount`), sorted by common name. Page size defaults to 20, max 100. Cursors are opaque; pass `pageInfo.endCursor` as `after` for the next page. The web client merges pages with Apollo's `relayStylePagination`, keyed by filter.

`CatalogFilter` fields combine with AND:

- `search` — Postgres full-text search over common and scientific name, native range, and description, with every word prefix-matched, so "cone" finds coneflower and "asclep" finds *Asclepias*. Words are reduced to letters and digits before building the query, so user input can't inject tsquery syntax. Logic lives in `apps/api/src/lib/catalogSearch.ts`.
- `sunlight` / `moisture` — a specific value also matches `VARIABLE` species, since those tolerate a range ("part shade" includes sun-to-shade plants). Filtering on `VARIABLE` itself matches only `VARIABLE`.
- `form` / `nativeStatus` — exact match.
- `tags` — species having every listed tag. Tags are normalized the same way as on save.

A duplicate `scientificName` on create or update returns `BAD_USER_INPUT`.

### Photos

Adding a photo takes two steps:

1. `POST /upload` with the raw image bytes as the body (`Content-Type: image/jpeg`, `image/png`, or `image/webp`; up to 10 MB) and the access token in `Authorization`. The server checks the file's leading bytes (never the client's content type), saves it under a random name, and returns `201 { storagePath }`. It returns 401 without a valid token and 400 for anything that isn't one of those image types. The web client first shrinks photos to at most 2048 px on the long edge and re-encodes them as JPEG, which also strips EXIF data such as location.
2. `addPlantingPhoto(plantingId, { storagePath, caption, takenAt })`, where the home's access rules apply. A path that doesn't name an uploaded file, or one already attached, is rejected.

`PlantingPhoto.url` is a signed URL, `/uploads/<name>?expires=…&sig=…`. Signing is needed because `<img>` tags can't send the `Authorization` header and the access token lives only in memory. Only people who can see the planting receive URLs. The signature is an HMAC with its own key, `PHOTO_SIGNING_KEY`, and links expire at the end of the next UTC day. Expiry is rounded to a day so a photo's URL stays stable and browsers can cache it (`Cache-Control: private`). `GET /uploads/:name` returns 404 for a bad, tampered, or expired signature. Logic lives in `apps/api/src/lib/photoUrls.ts` and `apps/api/src/routes/uploads.ts`.

The routes reach storage through the small `PhotoStore` interface in `apps/api/src/lib/storage/`, which has a filesystem and an S3 driver. `PHOTO_STORAGE` picks one.

Files uploaded but never attached aren't cleaned up yet; see [issue #14](https://github.com/WerlingM/hamadryad/issues/14).

### Reports

All report queries cover only homes the user is a member of (any role). `purchaseHistory` and `maintenanceCalendar` take an optional home and otherwise span all of the user's homes; the other two name their homes, and a home the user can't see returns `NOT_FOUND`.

- `purchaseHistory(filter)` returns plantings with any purchase detail (date, price, or source), removed ones included, newest purchase first. Filters: `homeId`, `from` / `to` (purchase date, inclusive), and `source` (case-insensitive substring).
- `bedSummary(homeId)` returns one `BedSummary` per bed: planted, planned, and removed planting counts, `plantCount` (sum of quantities of planted ones), `speciesCount` (distinct species planted), and `totalSpentCents` (all plantings, removed included).
- `crossHomeCandidates` returns each species marked Planted at the source home and not already planted or planned at the target, with the source plantings and the target beds it suits. A species suits a bed when its sunlight and moisture each match the bed's or are `VARIABLE`, the same rule as the planting fit warning. Species are listed with the most suitable beds first.
- `maintenanceCalendar` returns `MaintenanceItem`s (month, task, detail, species, plantings), one per month, task, and species. Tasks come from rules in `apps/api/src/lib/reports/maintenanceRules.ts`, based on the species' plant form, a few tags, and bloom months, plus planting status and date. Removed plantings are skipped. The rules give mid-Atlantic, native-garden guidance:

| Plant form | Tasks |
|---|---|
| Tree | Prune (January) |
| Shrub | Prune after flowering if it blooms by June, otherwise in February |
| Vine | Prune (February) |
| Grass, sedge | Cut back (March); leave standing (November) |
| Fern | Cut back old fronds (March) |
| Perennial tagged `spring-ephemeral` | Let foliage die back (May) |
| Other perennials | Cut back (April); leave standing (November) |
| Flowering perennials (and species with no form) | Leave seed heads the month after bloom if tagged `bird-food`, otherwise optional deadheading during bloom |
| Any planned planting | Plant (April and October) |
| Any planting in its first summer | Water (June to August), until the first summer after planting has passed |

The first matching type wins, in the order shown. A planting's own `maintenanceNotes` aren't parsed; the web app shows them beside each task.

### Irrigation layer saves

`saveIrrigationLayer` replaces the home's whole sketch. To keep one person's save from silently overwriting another's, the client sends `baseUpdatedAt`: the layer's `updatedAt` when editing began, or null if the home had no sketch. If the stored layer has changed since then, the save fails with error code `CONFLICT` and nothing is written. The check and the write run in one transaction, and the update is conditional on the version just read, so two saves that land together can't both succeed.

The server validates and normalizes the collection before storing it: geometry must be a Point, LineString (2+ points), or Polygon in WGS 84; ids must be unique; unknown properties are dropped, and unknown colors or marker types fall back to `blue` and `OTHER`. The format is described in the [data model](data-model.md#irrigationlayer-implemented). Shared parsing and the conflict-checked save live in `apps/api/src/lib/featureLayer.ts`; irrigation's rules are in `apps/api/src/lib/irrigationLayer.ts`.

### Site layer saves

`saveSiteLayer` works the same way, with its own `updatedAt` version. Each feature's `kind` must suit its geometry (an area can't be a tree), and an unknown kind is rejected rather than replaced. Kinds with a size get `sizeM`, clamped to 0.1–40 m and defaulted per kind; other properties are dropped. The kinds are listed in the [data model](data-model.md#sitelayer-implemented); the rules are in `apps/api/src/lib/siteLayer.ts`.

### Plant layout saves

`saveBedLayout` sets where plants stand in one bed: for each listed planting, `positions` is `[[longitude, latitude], …]`, one point per plant, replacing what was stored; `[]` clears it. Plantings not listed are unchanged. A planting with plants placed takes their count as its `quantity`, and `updatePlanting` refuses a different `quantity` while any are placed, so the count and the map can't disagree. Clearing a planting's positions leaves its quantity as it was.

The save is checked like irrigation: `baseLayoutUpdatedAt` is the bed's `layoutUpdatedAt` when arranging began, and a mismatch fails with `CONFLICT`. Every planting must belong to the bed, the bed must have an outline, and every plant must stand inside it, within 0.5 m to allow for drawing. Caps are 1,000 plants per planting and 3,000 per bed. Positions are rounded to 7 decimal places (about 1 cm). Moving a bed's outline later doesn't move or check its plants. Logic lives in `apps/api/src/lib/plantPositions.ts` and `apps/api/src/schema/mutations/layout.ts`.

`importParcel` accepts a FeatureCollection, Feature, or bare Polygon/MultiPolygon in WGS 84 longitude/latitude. It rejects files in other coordinate systems (a common county GIS default) with a message asking for an EPSG:4326 export, drops elevation values, closes open rings, and caps files at 100,000 points (requests are capped at 5 MB).

Bed outlines (`geometry` on `createBed` / `updateBed`) must be a GeoJSON Polygon (or a Feature wrapping one) in WGS 84, up to 5,000 points. Unlike parcels, they aren't auto-repaired: a shape PostGIS considers invalid, such as one whose edges cross, is rejected so the user can redraw it. Bed, parcel, and irrigation parsers share the coordinate and ring checks in `apps/api/src/lib/geojson.ts`.

The live schema is the source of truth — introspect `http://localhost:3001/graphql` or read `apps/api/src/schema/`. The full target schema (beds, plantings, catalog, irrigation, reports) is specified in the [roadmap](../../plan.md#4-backend-api-design--graphql) and lands incrementally over the following sprints.
