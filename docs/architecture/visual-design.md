# Visual Design

[Architecture & Design](index.md) · [Docs home](../index.md)

How Hamadryad looks: the logo, color tokens, icons, and where to get other graphics.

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

## Color tokens

UI colors are CSS custom properties in `apps/web/src/theme.css`. Inline styles reference them as `var(--color-…)`, so a palette change happens in one file. The tokens fall into three groups:

- **Brand:** primary forest green, soft and border tints of it for chips and highlights, a leaf green, and a cream used inside the logo.
- **Neutrals:** page background, surface (cards, panels), text, muted text, and three border strengths.
- **Status:** danger, for destructive actions and errors.

Use `--color-on-primary` for text and icons placed on the primary green, not `--color-surface`.

**Exception: map layers.** MapLibre paint properties can't read CSS variables, so the colors for parcel outlines, bed fills, the draw tool, and sunlight swatches stay as hex values in the map components and `lib/bedAttributes.ts`. Those colors are picked for contrast against street and satellite base maps, not to match the UI palette.

## Icons

UI icons come from [Lucide](https://lucide.dev) (`lucide-react`, ISC license). Lucide was chosen for its consistent stroke style, its large set of plant and garden icons (`Sprout`, `Leaf`, `TreeDeciduous`, `Shovel`, `Droplets`, `Sun`), and because only the icons you import end up in the bundle.

Conventions:

- Use Lucide only. Don't mix in other icon sets or Unicode symbols used as icons (▸, ×, ←).
- Sizes: 16px inside buttons and links, 18px for navigation and panel controls.
- Decorative icons that sit next to a text label get `aria-hidden`. An icon-only button needs an `aria-label`.
- Shared button styles are `inline-flex` with a gap, so an icon and its label line up without extra wrapping markup.

**Map symbols (future).** Point markers for plantings (Sprint 6) should start from the same Lucide glyphs, registered with MapLibre as images, so the map and the UI share one visual language.

## Other graphics

For illustrations and photos added later (empty states, onboarding, plant photos in the catalog):

- **Illustrations:** [unDraw](https://undraw.co) (free, recolorable to `--color-primary`), or custom SVGs that follow the palette above.
- **Plant photos:** Wikimedia Commons, iNaturalist, and the Lady Bird Johnson Wildflower Center. Use only images whose license you've checked, and store the license and credit alongside each image.
- Keep source SVGs in the repo, and keep them small and hand-editable.
