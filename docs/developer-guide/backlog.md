# Backlog

[Docs home](../index.md) · [Developer Guide](index.md)

Future tasks that aren't yet assigned to a sprint in the [roadmap](../../plan.md). When a task is scheduled, move it into the sprint in `plan.md` and delete it here.

| Added | Task | Notes |
|---|---|---|
| 2026-12-13 | **Preferred units in the user profile.** Let each user choose metric or imperial units. Heights and other measurements then display, and default in forms, in that system. | Today the species form has a per-entry unit picker (ft, in, m, cm) that defaults to ft (in for lengths under a foot), and displays show both systems with imperial first, e.g. "39 ft (12 m)". Heights are stored in centimeters regardless; this is a display preference only. Needs a `User` preference field and a profile/settings page, which doesn't exist yet. |
| by 2026-12-12 | **Paved areas.** A new kind of "bed" for hardscape: patios, decks, driveways, sidewalks, paved paths. | Drawn on the map like beds, but sunlight and moisture don't apply and they hold no plantings. Could be a bed type field, or a separate map layer. |
| 2026-12-12 | **Buildings.** A new kind of "bed" for hardscape: buildings. | Drawn on the map like beds, but sunlight and moisture don't apply and they hold no plantings. Could be a bed type field, or a separate map layer.  Buildings generally are not plantable areas and are slightly different from paved/hardscape areas |
| 2026-12-13 | **Maintenance calendar: per-species timing.** Let each catalog species carry its own care tasks and months (for example "cut back hard in March", "divide every 3 years"), used in place of or alongside the plant-type rules. | Sprint 8 built the calendar from plant-type tags and bloom months (`apps/api/src/lib/reports/maintenanceRules.ts`). Per-species data would need new catalog fields and a way to edit them. |
| by 2026-12-12 | **AI assist: bed planning.** Suggest new or alternative plants for a specific bed. | Can draw on the bed's sunlight and moisture and the catalog. |
| by 2026-12-12 | **AI assist: native impact score.** Rate how much a bed supports native ecology. | Needs a definition of the score, e.g. share of native species or host plants. |
| by 2026-12-12 | **AI assist: whole-yard suggestions.** Suggest where to place beds and what to plant, after interviewing the user about the yard they want: lots of lawn, foundation plantings against the house, a shady back yard, a vegetable garden. | |
| by 2026-12-12 | **Vegetable garden tracker.** A specialized bed type for vegetable gardens. | Vegetables are mostly annual, so this likely needs per-season plantings, crop rotation, and harvest records.  Support square-foot gardening for bed planning, layout. Vegetables in the catalog with planting info, season, varietals |
| 2026-12-13 | **Clean up orphaned uploads.** Delete photo files that were uploaded but never attached to a planting, e.g. when the browser closed mid-upload. | Uploaded files are only referenced once `addPlantingPhoto` runs. A periodic job could remove files in `UPLOAD_DIR` older than a day with no `PlantingPhoto` row. |
| 2026-12-13 | **Photo thumbnails.** Serve small versions of photos for grids and planting cards. | Today thumbnails load the full (up to 2048 px) image. Server-side resizing would need an image library such as sharp. |
| 2026-12-13 | **Photo dates from EXIF.** Fill in `takenAt` from the photo's capture date. | The upload pipeline strips EXIF when it shrinks photos, so the date would need reading before that. |
| 2026-12-13 | **Irrigation: undo and redo while editing.** | Terra Draw has built-in undo/redo support that isn't wired up yet. Today Cancel discards the whole edit session. |
| 2026-12-13 | **Irrigation: snap to beds and the lot line.** Let pipes and zones snap to bed edges and the parcel boundary while drawing. | Terra Draw supports snapping to its own features; snapping to the bed and parcel layers would need custom snapping. |
| 2026-12-13 | **Irrigation on phones.** Make drawing irrigation comfortable on a small touch screen, or offer a full-screen map while editing. | The map is 55% of the screen on phones, and the editor covers part of it. |
| 2026-12-13 | **Maintenance calendar: regional timing.** Shift task months by climate (USDA zone or the home's location). | The rules assume the mid-Atlantic; the page tells users to shift a few weeks. Each home has an address and parcel location that could set its zone. |
| 2026-12-14 | **Extend report to non-invasives.** | Reality is that not all landscape will be native.  Report should include a % score on native coverage per bed. |
| 2026-12-18 | **Seed packet or label scan.** | Given a picture of a seed packet or plant label extract the available information and search the catalog, if the plant is not in the catalog add a new entry. |
| 2026-12-18 | **Content Security Policy for the web app.** Send a CSP header from the web container's nginx. | Needs the map's tile and style hosts and MapLibre's blob: workers allowed (fonts are bundled, so no font hosts); test every map base layer before turning it on. |
| 2026-12-18 | **Off-site backup copies.** Copy each nightly backup off the machine automatically. | `scripts/backup.sh` writes local folders only; the deployment guide tells the operator to copy them elsewhere. |
