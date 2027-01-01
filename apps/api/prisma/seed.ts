/**
 * @file Loads starting data: the plant catalog, an admin account and, in development, sample
 * homes. With --catalog-only it loads just the catalog, for AWS, where accounts come from Cognito.
 */

import { prisma } from "../src/lib/prisma";
import { hashPassword } from "../src/lib/auth";
import { seedHomes } from "./seedHomes";
import { seedCatalog } from "./seedCatalog";

/** Creates the admin account if it doesn't exist, and sample homes outside production. */
async function seedAccounts() {
  const email = process.env.SEED_ADMIN_EMAIL;
  const password = process.env.SEED_ADMIN_PASSWORD;
  const displayName = process.env.SEED_ADMIN_DISPLAY_NAME ?? "Admin";

  if (!email || !password) {
    throw new Error(
      "SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD must be set. Copy .env.example to .env and fill them in."
    );
  }

  let user = await prisma.user.findUnique({ where: { email } });
  if (user) {
    console.log(`Admin user already exists: ${email} — skipping.`);
  } else {
    const passwordHash = await hashPassword(password);
    user = await prisma.user.create({
      data: { email, displayName, passwordHash },
    });
    console.log(`Created admin user: ${user.email} (id: ${user.id})`);
  }

  // Sample homes help in development; a real deployment starts with none.
  if (process.env.NODE_ENV !== "production") await seedHomes(prisma, user.id);
}

/** Runs the requested parts of the seed. Safe to repeat: existing data is kept. */
async function main() {
  if (!process.argv.includes("--catalog-only")) await seedAccounts();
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
