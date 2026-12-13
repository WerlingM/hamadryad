import type { PrismaClient } from "@prisma/client";
import type { BedSummaryShape, CrossHomeCandidateShape, MaintenanceItemShape } from "../../schema/types/reports";
import { speciesFitsBed } from "./fit";
import { MAINTENANCE_TASKS, plantingTasks } from "./maintenanceRules";

const bedOrder = [{ yard: { sortOrder: "asc" as const } }, { yard: { createdAt: "asc" as const } }, { sortOrder: "asc" as const }, { createdAt: "asc" as const }];

export async function bedSummaries(prisma: PrismaClient, homeId: string): Promise<BedSummaryShape[]> {
  const beds = await prisma.bed.findMany({
    where: { yard: { homeId } },
    orderBy: bedOrder,
    include: { plantings: { select: { status: true, quantity: true, pricePaidCents: true, speciesId: true } } },
  });
  return beds.map(({ plantings, ...bed }) => {
    const planted = plantings.filter((p) => p.status === "PLANTED");
    return {
      bed,
      plantedCount: planted.length,
      plannedCount: plantings.filter((p) => p.status === "PLANNED").length,
      removedCount: plantings.filter((p) => p.status === "REMOVED").length,
      plantCount: planted.reduce((sum, p) => sum + p.quantity, 0),
      speciesCount: new Set(planted.map((p) => p.speciesId)).size,
      totalSpentCents: plantings.reduce((sum, p) => sum + (p.pricePaidCents ?? 0), 0),
    };
  });
}

/** One item per (month, task, species), listing every planting it covers. */
export async function maintenanceItems(prisma: PrismaClient, homeIds: string[], today: Date): Promise<MaintenanceItemShape[]> {
  const plantings = await prisma.planting.findMany({
    where: { bed: { yard: { homeId: { in: homeIds } } }, status: { not: "REMOVED" } },
    include: { species: true },
    orderBy: { createdAt: "asc" },
  });
  const items = new Map<string, MaintenanceItemShape>();
  for (const planting of plantings) {
    for (const { month, task, detail } of plantingTasks(planting, today)) {
      const key = `${month}|${task}|${planting.speciesId}`;
      const item = items.get(key) ?? { month, task, detail, species: planting.species, plantings: [] };
      item.plantings.push(planting);
      items.set(key, item);
    }
  }
  const taskOrder = (t: string) => MAINTENANCE_TASKS.indexOf(t as (typeof MAINTENANCE_TASKS)[number]);
  return [...items.values()].sort(
    (a, b) => a.month - b.month || taskOrder(a.task) - taskOrder(b.task) || a.species.commonName.localeCompare(b.species.commonName)
  );
}

export async function crossHomeCandidates(prisma: PrismaClient, sourceHomeId: string, targetHomeId: string): Promise<CrossHomeCandidateShape[]> {
  const [sourcePlantings, targetBeds, targetSpecies] = await Promise.all([
    prisma.planting.findMany({
      where: { bed: { yard: { homeId: sourceHomeId } }, status: "PLANTED" },
      include: { species: true },
      orderBy: { createdAt: "asc" },
    }),
    prisma.bed.findMany({ where: { yard: { homeId: targetHomeId } }, orderBy: bedOrder }),
    prisma.planting.findMany({
      where: { bed: { yard: { homeId: targetHomeId } }, status: { not: "REMOVED" } },
      select: { speciesId: true },
      distinct: ["speciesId"],
    }),
  ]);
  const alreadyThere = new Set(targetSpecies.map((p) => p.speciesId));

  const bySpecies = new Map<string, CrossHomeCandidateShape>();
  for (const { species, ...planting } of sourcePlantings) {
    if (alreadyThere.has(species.id)) continue;
    const candidate = bySpecies.get(species.id) ?? { species, sourcePlantings: [], fittingBeds: targetBeds.filter((bed) => speciesFitsBed(species, bed)) };
    candidate.sourcePlantings.push({ ...planting, speciesId: species.id });
    bySpecies.set(species.id, candidate);
  }
  return [...bySpecies.values()]
    .filter((c) => c.fittingBeds.length > 0)
    .sort((a, b) => b.fittingBeds.length - a.fittingBeds.length || a.species.commonName.localeCompare(b.species.commonName));
}
