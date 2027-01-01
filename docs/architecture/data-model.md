# Data Model

[Docs home](../index.md) · [Architecture](index.md)

## Entity hierarchy

```
Home → Yard → Bed → Planting → CatalogSpecies
```

A `Home` is a property (e.g., "Suburban Home", "Richmond Rental"). Each home has one or more `Yard`s (front, back, side). Each yard has `Bed`s, the primary organizational unit — a bed is a drawn polygon with sunlight/moisture attributes. Each bed holds `Planting`s, which are instances of a shared `CatalogSpecies` (e.g., "Purple Coneflower / *Echinacea purpurea*"). The catalog is shared across all homes and users, so a planting that thrived at one property is an easy candidate to suggest at another.

**Built today:** `User`, `Home`, `HomeMember`, `Yard`, `Bed`, `BedComment`, and `CatalogSpecies`. Everything below them is planned schema for future sprints — see the [roadmap](../../plan.md#3-database-schema) for the section this is drawn from and when each entity lands.

## Entities

### User *(implemented)*
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| email | TEXT UNIQUE | |
| displayName | TEXT | shown on comments |
| cognitoId | TEXT | nullable, unique; Cognito's ID for the person, null until their first sign-in; never exposed via GraphQL |
| createdAt / updatedAt | TIMESTAMPTZ | |

### Home *(implemented)*
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| name | TEXT | |
| address | TEXT | |
| notes | TEXT | nullable |
| parcelGeometry | geometry(MultiPolygon,4326) | via raw SQL, nullable; for spatial queries |
| parcelGeoJson | JSONB | the same boundary as a GeoJSON MultiPolygon, nullable; used for rendering |
| ownerId | UUID FK → User | |

### HomeMember *(implemented)*
Join table granting a `User` a `role` (`OWNER` / `EDITOR` / `VIEWER`) on a `Home`. Unique per (home, user). Creating a home also creates an `OWNER` membership for its creator; access checks always go through this table, not `Home.ownerId`.

### Yard *(implemented)*
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| homeId | UUID FK → Home | |
| name | TEXT | "Front Yard", "Back Yard" |
| location | ENUM | `FRONT` / `BACK` / `SIDE_LEFT` / `SIDE_RIGHT` / `OTHER` |
| description | TEXT | nullable |
| sortOrder | INT | display order within the home; new yards go last |

Deleting a home cascades to its memberships, yards, and beds.

On import, the uploaded file is reduced to one 2D MultiPolygon (all polygons in the file, other geometry ignored), repaired with `ST_MakeValid`, and written to both parcel columns together, so they always match. The original file isn't kept.

### Bed *(implemented)*
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| yardId | UUID FK → Yard | |
| name | TEXT | |
| sunlight | ENUM | `FULL_SUN` / `PART_SHADE` / `FULL_SHADE` |
| moisture | ENUM | `DRY` / `AVERAGE` / `MOIST` / `WET` |
| description | TEXT | nullable |
| geometry | geometry(Polygon,4326) | via raw SQL, nullable |
| sortOrder | INT | |
| layoutUpdatedAt | TIMESTAMP | nullable; when plant positions in the bed were last saved, the version for layout conflict checks |

### BedComment *(implemented)*
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| bedId | UUID FK → Bed | indexed with createdAt |
| authorId | UUID FK → User | |
| body | TEXT | up to 5,000 characters |
| createdAt | TIMESTAMP | |

A timestamped, user-attributed comment log on a bed. Deleting a bed (or its yard or home) deletes its comments.

### CatalogSpecies *(implemented)*
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| commonName / scientificName | TEXT | scientificName unique |
| description / nativeRange | TEXT | nullable |
| sunlight | ENUM `SunlightExt` | bed values plus `VARIABLE` (tolerates a range) |
| moisture | ENUM `MoistureExt` | bed values plus `VARIABLE` |
| bloomMonthStart / bloomMonthEnd | INT | 1–12, nullable, always set or cleared together; start after end means bloom spans the new year (Nov–Feb) |
| matureHeightCm / matureSpreadCm | INT | nullable; whole centimeters, up to 100 m. Spread is the mature width (crown or clump diameter), used to size a plant's footprint in bed layouts. The web form accepts cm, m, in, or ft and converts before saving |
| form | ENUM `PlantForm` | nullable: `TREE`, `SHRUB`, `VINE`, `PERENNIAL`, `GRASS`, `SEDGE`, `FERN`. Sets the plan symbol's shape and the maintenance rules |
| nativeStatus | ENUM `NativeStatus` | nullable: `NATIVE`, `NON_NATIVE`, `INVASIVE` |
| bloomColor | ENUM `BloomColor` | nullable, from a fixed palette of nine; null for foliage plants and inconspicuous flowers |
| symbolPattern / symbolColor | ENUM `SymbolPattern` / TEXT | nullable plan-symbol overrides; null means automatic. Color is `#rrggbb` |
| tags | TEXT[] | stored lowercase-hyphenated (`deer-resistant`), de-duplicated. Plant form is a column, not a tag; `groundcover`, `evergreen` and `spring-ephemeral` stay tags |
| externalLinks | JSONB | `{label, url}[]`, http(s) URLs only |

The catalog is shared: any signed-in user can add, edit, or delete species. A species can't be deleted while any planting uses it (the foreign key is `RESTRICT`); `CatalogSpecies.plantingCount` lets the UI explain why. `pnpm seed` loads 52 native species (nearly all native to Virginia, plus one cultivar of a native) from `apps/api/prisma/fixtures/virginia-natives.json`, skipping any scientific name already present so edits made in the app survive a re-seed. The one exception is fields added to the fixture later (currently `matureSpreadCm`, `form`, `nativeStatus`, `bloomColor` and `symbolPattern`): a re-seed fills these in on existing species where they are still empty.

**Plan symbols.** Each species is drawn on plans as a top-down symbol: a circle (a scalloped canopy for trees) filled with its bloom color, or a foliage green by form, with a pattern inside. When no pattern is set, one is picked from the form's set by a hash of the scientific name, so it stays the same everywhere; grasses and sedges always get a tuft and ferns fronds. The rules live in `apps/web/src/lib/plantSymbol.ts` and are described in [visual design](visual-design.md#signature-elements).

### Planting *(implemented)*
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| bedId | UUID FK → Bed | indexed; deleting the bed deletes its plantings |
| speciesId | UUID FK → CatalogSpecies | indexed; `RESTRICT`, so a species in use can't be deleted |
| nickname | TEXT | nullable, e.g. "the big one by the mailbox" |
| quantity | INT | default 1, up to 10,000. While plants are placed, equals the number of positions |
| status | ENUM `PlantingStatus` | `PLANNED` (not in the ground yet), `PLANTED`, `REMOVED` (died or taken out, kept for history) |
| datePurchased / datePlanted | DATE | nullable |
| source | TEXT | nullable; where it came from, e.g. a nursery |
| pricePaidCents | INT | nullable; the **total** paid for all `quantity` plants, in cents |
| maintenanceNotes | TEXT | nullable; care notes |
| externalLinks | JSONB | `{label, url}[]`, validated like the catalog's |
| positions | geometry(MultiPoint,4326) | via raw SQL, nullable: one point per plant, where it stands in the bed. Up to 1,000 per planting |

### PlantingComment *(implemented)*
Same shape and rules as `BedComment`, keyed by `plantingId`.

### PlantingPhoto *(implemented)*
| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| plantingId | UUID FK → Planting | indexed with createdAt |
| uploadedById | UUID FK → User | |
| storagePath | TEXT | unique; a server-generated file name (`<uuid>.jpg`) in photo storage |
| caption | TEXT | nullable |
| takenAt | DATE | nullable; the UI falls back to `createdAt` |

Photo files live in photo storage (a folder, or an S3 bucket on AWS), not in the database. The API deletes a photo's file after deleting its row, including when the row goes because its planting, bed, yard, or home was deleted. See [API Design](api.md#photos) for upload and serving.

### PlanNote *(implemented)*
A note on the printed planting plan: its text sits at `label`, with a leader line to the spot it describes at `anchor`. Notes belong to the home (cascade on delete) and appear on any sheet that shows their anchor.

| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| homeId | UUID FK → Home | indexed |
| text | TEXT | up to 300 characters |
| anchorLng, anchorLat | DOUBLE PRECISION | the spot the note points to (WGS 84) |
| labelLng, labelLat | DOUBLE PRECISION | where the text sits |
| createdAt, updatedAt | TIMESTAMPTZ | |

Plain floats rather than PostGIS: notes are only drawn, never queried by location.

### SiteLayer *(implemented)*
The house, paving, lawn, existing trees and other things the beds sit among. Same columns and save rules as [IrrigationLayer](#irrigationlayer-implemented): one row per home, a GeoJSON FeatureCollection replaced on each save.

Each feature has a `kind`, a `label` (or null), and for kinds with a size, `sizeM` in meters:

| Drawn as | Kinds | sizeM |
|---|---|---|
| Area | HOUSE, OUTBUILDING (shed or garage), DECK (deck or patio), DRIVEWAY, WALKWAY (sidewalk or walkway), LAWN | none |
| Line | PATH, FENCE | a path's width (default 0.9); none for fences |
| Point | TREE (existing), STEPPING_STONE, ROCK, BIRDBATH, COMPOST | diameter: a tree's canopy (default 6), or the object's width |

### IrrigationLayer *(implemented)*
One row per home (`homeId` unique, cascades with the home), created on the first save. It's an annotation layer, not tracked irrigation infrastructure, so there's no structured model for pipes or heads.

| Column | Type | Notes |
|---|---|---|
| id | UUID PK | |
| homeId | UUID FK → Home | unique |
| featureCollection | JSONB | GeoJSON FeatureCollection, replaced wholesale on every save |
| updatedAt | TIMESTAMPTZ | also the version for conflict checks |
| updatedById | UUID FK → User | nullable; set null if that user is deleted |

Each feature is a Point (marker), LineString (pipe), or Polygon (zone), with a string `id` and only these properties: `label` (up to 100 characters, or null), `color` (`blue`, `cyan`, `navy`, or `slate`), and for points `markerType` (`SPRINKLER`, `DRIPPER`, `VALVE`, `SPIGOT`, `RAIN_BARREL`, or `OTHER`). The property is `markerType` rather than `marker` because the map drawing library reserves `marker`. A layer holds up to 500 features and 20,000 points.

## Indexing notes

Foreign keys (`Yard.homeId`, `Bed.yardId`, `Planting.bedId`, `Planting.speciesId`, and the comment and photo `plantingId`s) are indexed for traversal. `CatalogSpecies` gets a `gin` full-text expression index over the immutable SQL function `catalog_species_search_vector(...)` (names weighted above native range, above description), plus a `gin` index on `tags`. The search index is an expression index rather than a generated column because Prisma can't represent generated columns and would try to drop one in the next migration. `Bed.geometry` and `Home.parcelGeometry` get `gist` spatial indexes.

## Conventions

- All primary keys are UUID strings (`gen_random_uuid()`), matching the GraphQL `ID` scalar.
- SRID 4326 (WGS 84) throughout — matches GeoJSON and MapLibre defaults.
- Photos are stored as file paths/keys; the database holds metadata only, not file contents.
