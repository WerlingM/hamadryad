import type { MoistureExt, SunlightExt } from "../gql/graphql";
import { MOISTURE_LABELS, SUNLIGHT_LABELS } from "./bedAttributes";

export const SUNLIGHT_EXT_LABELS: Record<SunlightExt, string> = { ...SUNLIGHT_LABELS, VARIABLE: "Sun to shade" };
export const MOISTURE_EXT_LABELS: Record<MoistureExt, string> = { ...MOISTURE_LABELS, VARIABLE: "Dry to wet" };
export const SUNLIGHT_EXT_VALUES = Object.keys(SUNLIGHT_EXT_LABELS) as SunlightExt[];
export const MOISTURE_EXT_VALUES = Object.keys(MOISTURE_EXT_LABELS) as MoistureExt[];

/** Tags that describe what kind of plant it is; every other tag is about wildlife value or garden use. */
export const PLANT_TYPE_TAGS = new Set([
  "tree",
  "shade-tree",
  "shrub",
  "perennial",
  "grass",
  "fern",
  "vine",
  "groundcover",
  "spring-ephemeral",
  "evergreen",
]);

export const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** "Jun–Aug", "Nov–Feb", or null when no bloom window is recorded. */
export function formatBloom(start?: number | null, end?: number | null): string | null {
  if (!start || !end) return null;
  return start === end ? MONTHS[start - 1] : `${MONTHS[start - 1]}–${MONTHS[end - 1]}`;
}

/** Months (1–12) inside a bloom window; windows may wrap the year, e.g. Nov–Feb. */
export function bloomMonths(start?: number | null, end?: number | null): Set<number> {
  const months = new Set<number>();
  if (!start || !end) return months;
  for (let m = start; ; m = (m % 12) + 1) {
    months.add(m);
    if (m === end) break;
  }
  return months;
}

/** Split a comma-separated tag string into trimmed, non-empty tags. The API normalizes case. */
export const parseTags = (text: string): string[] =>
  text
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
