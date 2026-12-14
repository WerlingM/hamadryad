import type { BloomColor, PlantForm, SymbolPattern } from "../gql/graphql";
import { BLOOM_COLORS, FOLIAGE_COLORS } from "./plantAppearance";

/**
 * Plan symbols in the style of hand-drawn native garden plans: each plant is a top-down circle
 * (scalloped canopy for trees) filled with its bloom or foliage color, with a pattern inside to
 * tell species of the same color apart. Shapes are plain data in a 100×100 box centered on the
 * plant, so the catalog, the map and printed sheets all draw the same symbol.
 */

export interface SymbolSpecies {
  scientificName: string;
  form?: PlantForm | null;
  bloomColor?: BloomColor | null;
  symbolPattern?: SymbolPattern | null;
  symbolColor?: string | null;
}

export interface ResolvedSymbol {
  form: PlantForm;
  pattern: SymbolPattern;
  fill: string;
  stroke: string;
  /** Tree canopies are see-through so the plants beneath them still show. */
  fillOpacity: number;
}

interface Paint {
  fill?: string;
  stroke?: string;
  strokeWidth?: number;
  fillOpacity?: number;
}

export type SymbolShape = ({ kind: "circle"; cx: number; cy: number; r: number } | { kind: "path"; d: string }) & Paint;

export interface SymbolDrawing {
  shapes: SymbolShape[];
  /** Scale for the pattern shapes, about the center (50, 50). Below 1 for large plants. */
  patternScale: number;
  /** How many of `shapes`, from the start, are the body; the rest are the pattern. */
  bodyCount: number;
}

const C = 50; // center
const R = 46; // outline radius; the rest is room for the stroke
/**
 * Drawn larger than this many pixels across, a symbol keeps its outline width and pattern at
 * this size: a big tree canopy gets a thin edge and a small center mark, as on a drawn plan.
 */
const PATTERN_PX = 40;

/** Patterns picked from by name, so species of one form and color usually differ. Grasses and ferns always use their own. */
const PATTERN_POOLS: Record<PlantForm, SymbolPattern[]> = {
  TREE: ["DOT", "SPOKES", "RING", "CROSS", "STAR", "PETALS"],
  SHRUB: ["DOT", "SPOKES", "RING", "CROSS", "STAR"],
  VINE: ["SPOKES", "RING"],
  PERENNIAL: ["STAR", "PETALS", "DOT", "CROSS", "RING", "SPOKES"],
  GRASS: ["TUFT"],
  SEDGE: ["TUFT"],
  FERN: ["FROND"],
};

/** Small stable hash (FNV-1a) so a species keeps its pattern across sessions. */
function hash(text: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 0x01000193);
  return h >>> 0;
}

/** Mix a #rrggbb color toward dark bark brown, for outlines and patterns. */
function darken(hex: string, amount = 0.55): string {
  const bark = [0x2d, 0x2a, 0x24];
  const rgb = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return `#${rgb.map((c, i) => Math.round(c + (bark[i] - c) * amount).toString(16).padStart(2, "0")).join("")}`;
}

/** Fill in everything a species leaves blank. Species with no form are drawn as perennials. */
export function resolveSymbol(species: SymbolSpecies): ResolvedSymbol {
  const form = species.form ?? "PERENNIAL";
  const pool = PATTERN_POOLS[form];
  const shades = FOLIAGE_COLORS[form];
  const h = hash(species.scientificName);
  const pattern = species.symbolPattern ?? pool[h % pool.length];
  const fill = species.symbolColor ?? (species.bloomColor ? BLOOM_COLORS[species.bloomColor].hex : shades[Math.floor(h / pool.length) % shades.length]);
  return { form, pattern, fill, stroke: darken(fill), fillOpacity: form === "TREE" ? 0.45 : 1 };
}

const polar = (r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return `${(C + r * Math.cos(a)).toFixed(2)} ${(C + r * Math.sin(a)).toFixed(2)}`;
};
const rays = (count: number, from: number, to: number, offset = 0) =>
  Array.from({ length: count }, (_, i) => `M${polar(from, offset + (360 / count) * i)}L${polar(to, offset + (360 / count) * i)}`).join("");

/** A canopy outline of bumps around the circle, like a tree drawn in plan. */
function scallopPath(bumps = 11): string {
  const step = 360 / bumps;
  const bulge = R * Math.sin((Math.PI * step) / 360) * 1.05; // arc radius that bows each bump outward
  let d = `M${polar(R - 3, 0)}`;
  for (let i = 1; i <= bumps; i++) d += `A${bulge.toFixed(2)} ${bulge.toFixed(2)} 0 0 1 ${polar(R - 3, step * i)}`;
  return `${d}Z`;
}

function patternShapes(pattern: SymbolPattern, ink: string): SymbolShape[] {
  const line = (d: string, strokeWidth: number): SymbolShape => ({ kind: "path", d, stroke: ink, strokeWidth, fill: "none" });
  switch (pattern) {
    case "DOT":
      return [{ kind: "circle", cx: C, cy: C, r: 8, fill: ink }];
    case "RING":
      return [{ kind: "circle", cx: C, cy: C, r: 21, fill: "none", stroke: ink, strokeWidth: 4 }];
    case "STAR": {
      const points = Array.from({ length: 10 }, (_, i) => polar(i % 2 ? 12 : 29, i * 36));
      return [{ kind: "path", d: `M${points.join("L")}Z`, fill: ink }];
    }
    case "SPOKES":
      return [line(rays(8, 9, 33), 4), { kind: "circle", cx: C, cy: C, r: 4, fill: ink }];
    case "CROSS":
      return [line(rays(4, 0, 30, 45), 6)];
    case "PETALS": {
      const petal = (deg: number) => `M${polar(6, deg - 22)}Q${polar(34, deg - 30)} ${polar(32, deg)}Q${polar(34, deg + 30)} ${polar(6, deg + 22)}Z`;
      return [
        { kind: "path", d: [0, 72, 144, 216, 288].map(petal).join(""), fill: "none", stroke: ink, strokeWidth: 3.5 },
        { kind: "circle", cx: C, cy: C, r: 6, fill: ink },
      ];
    }
    case "TUFT":
      return [line(rays(16, 3, R - 4), 2.5)];
    case "FROND": {
      const frond = (deg: number) => `M${polar(4, deg)}Q${polar(26, deg - 16)} ${polar(R - 4, deg)}Q${polar(26, deg + 16)} ${polar(4, deg)}Z`;
      return [{ kind: "path", d: [0, 60, 120, 180, 240, 300].map(frond).join(""), fill: ink, fillOpacity: 0.55, stroke: ink, strokeWidth: 2 }];
    }
  }
}

/** The shapes that draw a symbol `sizePx` across, back to front. */
export function symbolDrawing(symbol: ResolvedSymbol, sizePx: number): SymbolDrawing {
  const { form, pattern, fill, stroke, fillOpacity } = symbol;
  const patternScale = Math.min(1, PATTERN_PX / sizePx);
  const strokeWidth = (form === "VINE" ? 4 : 3) * patternScale;
  const body: SymbolShape =
    form === "TREE"
      ? { kind: "path", d: scallopPath(), fill, fillOpacity, stroke, strokeWidth }
      : { kind: "circle", cx: C, cy: C, r: R - 2, fill, fillOpacity, stroke, strokeWidth };
  return { shapes: [body, ...patternShapes(pattern, stroke)], patternScale, bodyCount: 1 };
}
