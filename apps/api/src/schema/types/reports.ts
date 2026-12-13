import type { Bed, CatalogSpecies, Planting } from "@prisma/client";
import { builder } from "../builder";
import { MAINTENANCE_TASKS, type MaintenanceTask } from "../../lib/reports/maintenanceRules";
import { BedRef } from "./bed";
import { CatalogSpeciesRef } from "./catalog";
import { PlantingRef } from "./planting";

export const MaintenanceTaskEnum = builder.enumType("MaintenanceTask", { values: MAINTENANCE_TASKS });

export const PurchaseHistoryFilter = builder.inputType("PurchaseHistoryFilter", {
  fields: (t) => ({
    homeId: t.id({ description: "Limit to one home; all your homes when omitted." }),
    from: t.field({ type: "Date", description: "Purchased on or after." }),
    to: t.field({ type: "Date", description: "Purchased on or before." }),
    source: t.string({ description: "Source contains this text (case-insensitive)." }),
  }),
});

export interface BedSummaryShape {
  bed: Bed;
  plantedCount: number;
  plannedCount: number;
  removedCount: number;
  plantCount: number;
  speciesCount: number;
  totalSpentCents: number;
}

export const BedSummary = builder.objectRef<BedSummaryShape>("BedSummary").implement({
  description: "Counts and spend for one bed. Counts are plantings (rows); plantCount sums their quantities.",
  fields: (t) => ({
    bed: t.field({ type: BedRef, resolve: (s) => s.bed }),
    plantedCount: t.exposeInt("plantedCount", { description: "Plantings currently growing." }),
    plannedCount: t.exposeInt("plannedCount"),
    removedCount: t.exposeInt("removedCount"),
    plantCount: t.exposeInt("plantCount", { description: "Plants currently growing (sum of quantities)." }),
    speciesCount: t.exposeInt("speciesCount", { description: "Distinct species currently growing." }),
    totalSpentCents: t.exposeInt("totalSpentCents", { description: "Total paid across all plantings, including removed ones." }),
  }),
});

export interface MaintenanceItemShape {
  month: number;
  task: MaintenanceTask;
  detail: string;
  species: CatalogSpecies;
  plantings: Planting[];
}

export const MaintenanceItem = builder.objectRef<MaintenanceItemShape>("MaintenanceItem").implement({
  description: "One seasonal task for one species, covering every planting of it in scope.",
  fields: (t) => ({
    month: t.exposeInt("month", { description: "1–12." }),
    task: t.expose("task", { type: MaintenanceTaskEnum }),
    detail: t.exposeString("detail"),
    species: t.field({ type: CatalogSpeciesRef, resolve: (i) => i.species }),
    plantings: t.field({ type: [PlantingRef], resolve: (i) => i.plantings }),
  }),
});

export interface CrossHomeCandidateShape {
  species: CatalogSpecies;
  sourcePlantings: Planting[];
  fittingBeds: Bed[];
}

export const CrossHomeCandidate = builder.objectRef<CrossHomeCandidateShape>("CrossHomeCandidate").implement({
  description: "A species growing at the source home that suits one or more beds at the target home.",
  fields: (t) => ({
    species: t.field({ type: CatalogSpeciesRef, resolve: (c) => c.species }),
    sourcePlantings: t.field({ type: [PlantingRef], description: "Where it's growing at the source home.", resolve: (c) => c.sourcePlantings }),
    fittingBeds: t.field({ type: [BedRef], description: "Target beds whose sun and moisture suit it.", resolve: (c) => c.fittingBeds }),
  }),
});
