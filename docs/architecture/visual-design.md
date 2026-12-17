# Visual Design

[Architecture & Design](index.md) · [Docs home](../index.md)

How Hamadryad looks: the design direction, logo, typography, color tokens, icons, and shared interaction patterns.

## Logo

The mark is a tree in a rounded green tile. Hamadryad is named for the oak-tree nymph of Greek myth. The tile shape still reads as a tree at favicon size (16px), and it works as an app icon without extra padding.

![Current logo](../assets/logo-options/b-tree-tile.svg)

- **Source of truth:** `apps/web/public/logo.svg`. The header, login page, and browser favicon all use this file directly.
- **Generated PNGs:** `favicon-32.png`, `apple-touch-icon.png`, `icon-192.png`, and `icon-512.png` in the same folder are built from the SVG. After changing the logo, regenerate them with `pnpm --filter @hamadryad/web icons`. This needs `rsvg-convert` (the `librsvg2-bin` package on Debian/Ubuntu).
- **Web app manifest:** `apps/web/public/manifest.webmanifest` names the app and points at the large icons.

### Alternatives considered

Kept here in case the brand direction changes. Swapping one in means copying it over `public/logo.svg` and regenerating the icons.

| Leaf in a map pin | Tree tile (current) | Oak leaf badge |
|---|---|---|
| ![Leaf pin](../assets/logo-options/a-leaf-pin.svg) | ![Tree tile](../assets/logo-options/b-tree-tile.svg) | ![Oak leaf](../assets/logo-options/c-oak-leaf.svg) |
| Strong "map-first" message; leaf veins blur below 32px | Clearest at 16px; works as an app tile | Most on-theme for the name; pale circle disappears on light browser tabs |

## Direction: a field guide

The users are home gardeners planning native plantings, so the UI borrows from field guides and herbarium labels: a serif for names, italic scientific names (the botanical convention), specimen facts in labeled rows, and earthy neutrals. Boldness is spent in one place, the bloom calendar. Everything else stays quiet.

## Typography

Both faces are self-hosted from `@fontsource` packages, imported in `apps/web/src/theme.css`, so the app makes no requests to Google Fonts.

- **Alegreya** (serif): headings, home and plant names, and scientific names in italic (the `.scientific-name` class).
- **Alegreya Sans**: everything else.

Body text is 17px because Alegreya Sans runs small. Headings follow a 1.25 ratio (h3 1.25rem, h2 1.6rem, h1 2.15rem). Long text such as plant descriptions is capped at about 68 characters per line.

## Color tokens

UI colors are CSS custom properties in `apps/web/src/theme.css`. Inline styles reference them as `var(--color-…)`, so a palette change happens in one file.

| Token | Value | Role |
|---|---|---|
| `--color-primary` | forest `#2f6b3a` | Brand, primary actions, the header |
| `--color-text` | bark `#2d2a24` | Body text |
| `--color-text-muted` | loam `#6b665a` | Secondary text, labels |
| `--color-bg` | lichen `#f1f3ec` | Page background |
| `--color-goldenrod` | `#c4922a` | Sunlight icons, the lot boundary, the focus ring |
| `--color-water` | `#3d7ea6` | Moisture icons |
| `--color-bloom` | aster violet `#8b5d9a` | Bloom calendar only |
| `--color-danger` | rust `#a4452c` | Destructive actions and errors |

Use `--color-on-primary` for text and icons placed on the primary green, not `--color-surface`. Terracotta was ruled out on purpose: on a cream background with a serif, it's the stock look of generated designs.

**Exception: map layers.** MapLibre paint properties can't read CSS variables, so map colors are hex values: the lot boundary in `components/map/mapColors.ts`, bed fills (`SUNLIGHT_COLORS`) in `lib/bedAttributes.ts`. They're picked for contrast against street and satellite base maps. The lot line matches the goldenrod token.

## Icons

UI icons come from [Lucide](https://lucide.dev) (`lucide-react`, ISC license). Lucide was chosen for its consistent stroke style, its large set of plant and garden icons (`Sprout`, `Leaf`, `TreeDeciduous`, `Shovel`, `Droplets`, `Sun`), and because only the icons you import end up in the bundle.

Conventions:

- Use Lucide only. Don't mix in other icon sets or Unicode symbols used as icons (▸, ×, ←).
- Sizes: 16px inside buttons and links, 18–20px for navigation and panel controls.
- **An icon that carries information gets a tooltip.** Use `InfoIcon` (or `Tooltip` directly) from `components/ui/`: it shows the label on hover and on keyboard focus, and gives the icon an accessible name. The sunlight and moisture icons (`ConditionIcons.tsx`), the bed color swatch, the bloom calendar, and the "no lot boundary" placeholder all follow this rule.
- Tooltips wrap at 260px. For an icon near a right edge (the last icon on a card, or a narrow panel), pass `align="end"` so the bubble lines up with the icon's right side instead of running off the edge.
- **Fit warning** (`components/plantings/FitWarning.tsx`): a goldenrod triangle on a planting whose species' sun or moisture needs don't match its bed. The tooltip gives the reasons in plain words.
- An icon next to a visible text label is decorative: it gets `aria-hidden` and no tooltip. An icon-only button needs an `aria-label`.

**Sunlight and moisture.** Sunlight is a sun, a cloud with sun, or a cloud. Moisture is a gauge of one to three drops, with waves for wet. A "variable" value shows both ends of its range (sun and cloud; drop and waves).

**Plant symbols.** Plants are drawn as plan symbols (below), not Lucide glyphs, so the catalog, the map and printed plans share one look.

## Signature elements

- **Bloom calendar** (`components/catalog/BloomCalendar.tsx`): a twelve-month strip with the bloom months filled in aster violet, on catalog cards and, larger, on the plant page. The current month's initial is bold so "what's flowering now" reads at a glance. Windows that wrap the year (Nov–Feb) are handled.
- **Plan symbols** (`lib/plantSymbol.ts`, `components/catalog/PlantSymbol.tsx`): the flat, top-down style of hand-drawn native garden plans such as the [Wild Ones designs](https://nativegardendesigns.wildones.org/). Each species is a circle filled with its bloom color (a palette of nine that stays distinct in print), or a foliage green by form, with a darker outline and a pattern inside: dot, ring, star, spokes, cross or petals, a tuft for grasses and sedges, fronds for ferns. Trees get a scalloped, see-through canopy so plants beneath still show. Symbols are drawn at the plant's mature spread; above 40 px across, the outline and pattern stay at their 40 px size, so a big canopy gets a thin edge and a small center mark. On the home map (`components/plants/PlantLayer.tsx`) placed plants are drawn this way at true size: a circle layer for most bodies (so the outline stays 1 px), scalloped canopy images for trees, and the pattern as an icon capped at 40 px. Planned plants are drawn at half opacity, and while arranging, plants outside the bed get a rust ring. They appear on catalog cards, the plant page (with a tooltip describing them), the species form (live preview) and the plant-form filter.
- **Lot thumbnails** (`components/homes/LotThumbnail.tsx`): each home in the list shows its lot outline, drawn from the imported parcel geometry.
- **Plan view** (map): the **Plan** base option hides the street or satellite map under a plain paper color and draws beds as mulch, so the map reads like the printed sheet.
- **Site features** (`lib/siteFeatures.ts`, `components/site/SiteLayer.tsx`): flat plan colors in the manner of the Wild Ones designs: pale green lawn, warm grays for paving and the house (a darker 2 px outline on buildings), tan for decks and gravel paths, a dashed brown fence line. Paths are drawn at their true width. Existing trees use the plant canopy symbol in a muted green with a trunk dot. Ground features sit under the beds; trees and garden objects sit over the beds but under the plants.
- **Map legend**: explains bed colors, the lot line, irrigation pipes and zones, and each kind of site feature on the map, showing only what the map has; it sits bottom-left on wide screens and under the map toolbar on phones.
- **Month strip** (maintenance calendar): twelve month buttons echoing the bloom calendar, each with its task count; the current month is outlined in goldenrod and the selected one filled forest green.
- **Irrigation sketch**: water reads in blues and slate (`lib/irrigation.ts`), kept apart from the bed sunlight colors. Pipes are dashed lines and zones are tinted areas with dashed edges. Markers are white Lucide icons on a colored disc with a white rim, so they hold up on street and satellite maps; the discs are drawn to canvas at runtime (`components/irrigation/markerImages.ts`). The selected item is outlined in goldenrod, the focus color.

## Interaction patterns

- **Actions menu.** Edit, delete, and rarely used actions for a home, yard, or bed live behind a "⋯" button (`components/ui/ActionMenu.tsx`), with destructive items in rust at the bottom. This keeps one primary action visible (for example **Draw a bed**). The menu supports Escape and the arrow keys.
- **Account menu.** The header's user menu holds **Sign out**, which calls `POST /auth/logout` to clear the httpOnly refresh cookie.
- **Responsive layout.** Below 768px the home map page stacks the map (55% of the screen), then the selected bed, then the home's details. Below 640px the header drops the wordmark and user name.
- **Map hover tooltips.** Map features that carry meaning (placed plants, site features other than lawn, irrigation pipes, zones, and markers) name themselves on hover in a dark bubble styled like `Tooltip`, using MapLibre popups with the `map-tooltip` class.
- **Floating editors.** Map editing tools (site features, irrigation, plant arranging) float over the map in a white panel: bottom-center on wide screens, under the toolbar on phones so the attribution stays visible. Map toolbar buttons drop their text below 768px.
- **Planting plan sheet** (`components/plan/`, `lib/plan/`): an SVG the size of the paper, in points, so it prints at a true architectural or engineering scale. The plan fills a ruled frame on the left; a panel on the right holds the title block (home in Alegreya, sheet name in italics), the plant list (each species' symbol, names, bloom months and count, shrinking to fit before it truncates), a north arrow and a four-segment scale bar. Flat colors match the map's plan view: mulched beds, the site-feature palette, a dash-dot lot line. Notes are small sans text on a white ground with a hairline leader and a dot at the spot. Bed names are bold, site labels italic, all with a white halo.
- **Shed poster** (maintenance): twelve month boxes flowing down four columns on a landscape sheet, each topped with a season rule (winter water blue, spring forest, summer goldenrod, fall rust). Months flow by column rather than sit in a fixed grid, so a busy month doesn't leave white space beside a quiet one. Its print sizes are set in points for reading at arm's length.
- **Print.** Pages print without the header, back links, filters' chrome, or buttons (`.no-print` plus print rules in `theme.css`). Report tables avoid splitting rows across pages.
- **Narrow phones.** Below 480px the header's nav links show only their icons, except for the current page.
- **Hover and disabled states.** Shared button styles are inline, so `theme.css` darkens hovered buttons with a filter. Links styled as buttons carry a `data-button` attribute to get the same hover.

## Other graphics

For illustrations and photos added later (empty states, onboarding, plant photos in the catalog):

- **Illustrations:** [unDraw](https://undraw.co) (free, recolorable to `--color-primary`), or custom SVGs that follow the palette above.
- **Plant photos:** Wikimedia Commons, iNaturalist, and the Lady Bird Johnson Wildflower Center. Use only images whose license you've checked, and store the license and credit alongside each image.
- Keep source SVGs in the repo, and keep them small and hand-editable.
