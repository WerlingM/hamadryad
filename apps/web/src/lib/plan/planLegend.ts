import type { MoistureExt, PlantForm } from "../../gql/graphql";
import { bloomMonths } from "../catalogAttributes";
import type { PlanPlant } from "./planModel";

export type LegendGrouping = "form" | "moisture";

const FORM_GROUPS: Record<PlantForm, string> = {
  TREE: "Trees",
  SHRUB: "Shrubs",
  VINE: "Vines",
  PERENNIAL: "Perennials",
  GRASS: "Grasses",
  SEDGE: "Sedges and rushes",
  FERN: "Ferns",
};

/** Wettest first, the way a rain garden is read from its low center outward. */
const MOISTURE_GROUPS: Record<MoistureExt, string> = {
  WET: "Wet soil",
  MOIST: "Moist soil",
  AVERAGE: "Average soil",
  DRY: "Dry soil",
  VARIABLE: "Dry to wet soil",
};

export interface LegendEntry {
  species: PlanPlant["species"];
  count: number;
}

export interface LegendGroup {
  label: string;
  entries: LegendEntry[];
}

/** Each species on the sheet once, with how many are drawn, grouped by form or by moisture and sorted by name. */
export function legendGroups(plants: PlanPlant[], grouping: LegendGrouping): LegendGroup[] {
  const bySpecies = new Map<string, LegendEntry>();
  for (const { species } of plants) {
    const entry = bySpecies.get(species.id) ?? { species, count: 0 };
    entry.count++;
    bySpecies.set(species.id, entry);
  }
  const labels: Record<string, string> = grouping === "form" ? FORM_GROUPS : MOISTURE_GROUPS;
  const keyOf = (e: LegendEntry) => (grouping === "form" ? (e.species.form ?? "PERENNIAL") : (e.species.moisture ?? ""));
  return [...Object.keys(labels), ""]
    .map((key) => ({
      label: labels[key] ?? "Moisture not recorded",
      entries: [...bySpecies.values()].filter((e) => keyOf(e) === key).sort((a, b) => a.species.commonName.localeCompare(b.species.commonName)),
    }))
    .filter((g) => g.entries.length > 0);
}

/** Whether a species blooms in `month` (1–12). */
export const bloomsIn = (species: { bloomMonthStart?: number | null; bloomMonthEnd?: number | null }, month: number) =>
  bloomMonths(species.bloomMonthStart, species.bloomMonthEnd).has(month);
