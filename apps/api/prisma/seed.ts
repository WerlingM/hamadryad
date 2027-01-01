/**
 * @file Loads starting data: the plant catalog and, in development, sample homes. With
 * --catalog-only it loads just the catalog. Accounts themselves come from Cognito.
 */

import { prisma } from "../src/lib/prisma";
import { seedCatalog } from "./seedCatalog";
import { seedHomes } from "./seedHomes";

/** Creates sample homes for SEED_OWNER_EMAIL, who gets them on first signing in with that address. */
async function seedSampleHomes() {
  const email = process.env.SEED_OWNER_EMAIL?.trim().toLowerCase();
  if (!email) {
    console.log("No sample homes: set SEED_OWNER_EMAIL to the address you sign in with to get them.");
    return;
  }
  const owner =
    (await prisma.user.findFirst({ where: { email: { equals: email, mode: "insensitive" } } })) ??
    (await prisma.user.create({ data: { email, displayName: email.split("@")[0] } }));
  await seedHomes(prisma, owner.id);
}

/** Runs the requested parts of the seed. Safe to repeat: existing data is kept. */
async function main() {
  const catalogOnly = process.argv.includes("--catalog-only") || process.env.NODE_ENV === "production";
  if (!catalogOnly) await seedSampleHomes();
  await seedCatalog(prisma);
}

main()
  .catch((err) => {
    console.error("Seed failed:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
