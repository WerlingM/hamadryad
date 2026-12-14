import { readFileSync } from "node:fs";
import { join } from "node:path";
import type { PrismaClient } from "@prisma/client";
import { createSpeciesSchema } from "../src/lib/catalogInput";

const FIXTURE = join(__dirname, "fixtures", "virginia-natives.json");

/** Fields added to the fixture after its first release; filled in on existing rows only where still empty. */
const BACKFILL_FIELDS = ["matureSpreadCm", "form", "nativeStatus", "bloomColor", "symbolPattern"] as const;

/**
 * Add the starter native-species catalog. Species already present (by scientific name) keep
 * their values so edits made in the app survive a re-seed; only empty backfill fields are filled.
 */
export async function seedCatalog(prisma: PrismaClient): Promise<void> {
  const raw: unknown[] = JSON.parse(readFileSync(FIXTURE, "utf8"));
  const species = raw.map((entry) => createSpeciesSchema.parse(entry));

  const existing = await prisma.catalogSpecies.findMany();
  const byName = new Map(existing.map((s) => [s.scientificName, s]));
  const toAdd = species.filter((s) => !byName.has(s.scientificName));
  if (toAdd.length) await prisma.catalogSpecies.createMany({ data: toAdd });

  let backfilled = 0;
  for (const entry of species) {
    const row = byName.get(entry.scientificName);
    if (!row) continue;
    const data = Object.fromEntries(
      BACKFILL_FIELDS.filter((f) => row[f] == null && entry[f] != null).map((f) => [f, entry[f]])
    );
    if (Object.keys(data).length) {
      await prisma.catalogSpecies.update({ where: { id: row.id }, data });
      backfilled++;
    }
  }

  console.log(
    `Catalog: added ${toAdd.length} species, ${species.length - toAdd.length} already present` +
      (backfilled ? `, filled in new fields on ${backfilled}.` : ".")
  );
}
