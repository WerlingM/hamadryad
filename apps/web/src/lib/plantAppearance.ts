import type { BloomColor, NativeStatus, PlantForm, SymbolPattern } from "../gql/graphql";

/** Labels in the order forms are offered: woody plants first, then herbaceous. */
export const PLANT_FORM_LABELS: Record<PlantForm, string> = {
  TREE: "Tree",
  SHRUB: "Shrub",
  VINE: "Vine",
  PERENNIAL: "Perennial (forb)",
  GRASS: "Grass",
  SEDGE: "Sedge or rush",
  FERN: "Fern",
};
export const PLANT_FORM_VALUES = Object.keys(PLANT_FORM_LABELS) as PlantForm[];

export const NATIVE_STATUS_LABELS: Record<NativeStatus, string> = {
  NATIVE: "Native",
  NON_NATIVE: "Non-native",
  INVASIVE: "Invasive",
};
export const NATIVE_STATUS_VALUES = Object.keys(NATIVE_STATUS_LABELS) as NativeStatus[];

/** Flower colors, chosen to stay distinct from each other and from the foliage greens, on screen and in print. */
export const BLOOM_COLORS: Record<BloomColor, { label: string; hex: string }> = {
  WHITE: { label: "White", hex: "#f7f5ee" },
  YELLOW: { label: "Yellow", hex: "#f2d43d" },
  ORANGE: { label: "Orange", hex: "#f28c28" },
  RED: { label: "Red", hex: "#d9383a" },
  PINK: { label: "Pink", hex: "#f3a3c4" },
  MAGENTA: { label: "Magenta", hex: "#d64fa6" },
  LAVENDER: { label: "Lavender", hex: "#b9a0e3" },
  PURPLE: { label: "Purple", hex: "#8650c2" },
  BLUE: { label: "Blue", hex: "#5b86d6" },
};
export const BLOOM_COLOR_VALUES = Object.keys(BLOOM_COLORS) as BloomColor[];

/**
 * Symbol fills for plants with no bloom color: a few shades per form (straw and blue-green for
 * grasses), so foliage plants of one form don't all look alike.
 */
export const FOLIAGE_COLORS: Record<PlantForm, string[]> = {
  TREE: ["#8cc27a", "#6fae6a", "#a9c98a"],
  SHRUB: ["#a6d08a", "#86b87c", "#b9cf8e"],
  VINE: ["#9cc58c", "#7fb07a"],
  PERENNIAL: ["#b8d89c", "#9cc79a", "#c6d6a0"],
  GRASS: ["#d4c38a", "#a8bfa8", "#c9b27a"],
  SEDGE: ["#9fc49a", "#b4c98e"],
  FERN: ["#5c9a58", "#4c8a62", "#73a95f"],
};

/** Typical mature width by form, for species with no spread recorded. */
export const DEFAULT_SPREAD_CM: Record<PlantForm, number> = {
  TREE: 900,
  SHRUB: 180,
  VINE: 120,
  PERENNIAL: 45,
  GRASS: 60,
  SEDGE: 30,
  FERN: 60,
};

export const SYMBOL_PATTERN_LABELS: Record<SymbolPattern, string> = {
  DOT: "Dot",
  RING: "Ring",
  STAR: "Star",
  SPOKES: "Spokes",
  CROSS: "Cross",
  PETALS: "Petals",
  TUFT: "Tuft (grass)",
  FROND: "Fronds (fern)",
};
export const SYMBOL_PATTERN_VALUES = Object.keys(SYMBOL_PATTERN_LABELS) as SymbolPattern[];
