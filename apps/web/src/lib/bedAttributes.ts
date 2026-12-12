import type { Moisture, Sunlight } from "../gql/graphql";

export const SUNLIGHT_LABELS: Record<Sunlight, string> = {
  FULL_SUN: "Full sun",
  PART_SHADE: "Part shade",
  FULL_SHADE: "Full shade",
};

/** Bed fill colors; chosen to stand out on both the street map and satellite imagery. */
export const SUNLIGHT_COLORS: Record<Sunlight, string> = {
  FULL_SUN: "#f57c00",
  PART_SHADE: "#26a69a",
  FULL_SHADE: "#3949ab",
};

export const MOISTURE_LABELS: Record<Moisture, string> = {
  DRY: "Dry",
  AVERAGE: "Average",
  MOIST: "Moist",
  WET: "Wet",
};

export const SUNLIGHT_VALUES = Object.keys(SUNLIGHT_LABELS) as Sunlight[];
export const MOISTURE_VALUES = Object.keys(MOISTURE_LABELS) as Moisture[];
