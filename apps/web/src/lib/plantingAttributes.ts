import type { Moisture, MoistureExt, PlantingStatus, Sunlight, SunlightExt } from "../gql/graphql";
import { MOISTURE_LABELS, SUNLIGHT_LABELS } from "./bedAttributes";
import { MOISTURE_EXT_LABELS, SUNLIGHT_EXT_LABELS } from "./catalogAttributes";

export const STATUS_LABELS: Record<PlantingStatus, string> = {
  PLANNED: "Planned",
  PLANTED: "Planted",
  REMOVED: "Removed",
};
export const STATUS_VALUES = Object.keys(STATUS_LABELS) as PlantingStatus[];

/** 1200 -> "$12.00"; null when no price is recorded. */
export function formatPrice(cents?: number | null): string | null {
  if (cents == null) return null;
  return (cents / 100).toLocaleString(undefined, { style: "currency", currency: "USD" });
}

/** "12", "12.5", "$12.50" -> cents; "" -> null; undefined when it isn't a valid amount. */
export function parsePrice(text: string): number | null | undefined {
  const clean = text.replace(/[$,\s]/g, "");
  if (!clean) return null;
  if (!/^\d+(\.\d{1,2})?$/.test(clean)) return undefined;
  return Math.round(parseFloat(clean) * 100);
}

/** "2024-05-10" -> "May 10, 2024". Parsed as a local date so it never shifts a day across time zones. */
export function formatDay(iso?: string | null): string | null {
  if (!iso) return null;
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString(undefined, { dateStyle: "medium" });
}

/**
 * Mismatches between what a species tolerates and what a bed offers, as sentences for a warning
 * tooltip. Empty when it fits. VARIABLE species tolerate any condition.
 */
export function conditionMismatches(
  species: { sunlight: SunlightExt; moisture: MoistureExt },
  bed: { sunlight: Sunlight; moisture: Moisture }
): string[] {
  const issues: string[] = [];
  if (species.sunlight !== "VARIABLE" && species.sunlight !== bed.sunlight) {
    issues.push(`Prefers ${SUNLIGHT_EXT_LABELS[species.sunlight].toLowerCase()}; this bed is ${SUNLIGHT_LABELS[bed.sunlight].toLowerCase()}.`);
  }
  if (species.moisture !== "VARIABLE" && species.moisture !== bed.moisture) {
    issues.push(`Prefers ${MOISTURE_EXT_LABELS[species.moisture].toLowerCase()} soil; this bed is ${MOISTURE_LABELS[bed.moisture].toLowerCase()}.`);
  }
  return issues;
}
