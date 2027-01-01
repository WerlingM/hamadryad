/**
 * @file Command that creates or updates the app's own database login: `node dist/cli/appLogin.js`.
 * The login can read and change data but not the schema. Run it with the main login, after the
 * first migration and whenever the password changes. Later tables are covered automatically.
 */

import type { Prisma } from "@prisma/client";
import { prisma } from "../lib/prisma";

const DATA_ACCESS = "SELECT, INSERT, UPDATE, DELETE";

/**
 * Runs a statement built by PostgreSQL's format(), which quotes names (%I) and text (%L) safely.
 * Statements such as CREATE ROLE don't accept ordinary query parameters.
 *
 * @param tx - Transaction to run it in.
 * @param template - format() template.
 * @param values - Values for the template.
 */
async function run(tx: Prisma.TransactionClient, template: string, ...values: string[]): Promise<void> {
  const [{ sql }] = await tx.$queryRaw<{ sql: string }[]>`SELECT format(${template}, VARIADIC ${values}::text[]) AS sql`;
  await tx.$executeRawUnsafe(sql);
}

/** Creates or updates the login and its permissions, all or nothing. */
async function main(): Promise<void> {
  const login = process.env.APP_DB_USER || "hamadryad_app";
  const password = process.env.APP_DB_PASSWORD;
  if (!password) throw new Error("APP_DB_PASSWORD must be set");

  await prisma.$transaction(async (tx) => {
    const [{ owner, exists }] = await tx.$queryRaw<{ owner: string; exists: boolean }[]>`
      SELECT current_user::text AS owner, EXISTS (SELECT FROM pg_roles WHERE rolname = ${login}) AS exists`;
    if (login === owner) throw new Error("APP_DB_USER must not be the login this command runs with");

    await run(tx, `${exists ? "ALTER" : "CREATE"} ROLE %I LOGIN PASSWORD %L`, login, password);
    await run(tx, "GRANT USAGE ON SCHEMA public TO %I", login);

    // Only our own tables: PostGIS's belong to the database service, which already lets everyone read them.
    const tables = await tx.$queryRaw<{ name: string }[]>`
      SELECT tablename::text AS name FROM pg_tables
      WHERE schemaname = 'public' AND tableowner = current_user AND tablename <> '_prisma_migrations'`;
    for (const { name } of tables) await run(tx, `GRANT ${DATA_ACCESS} ON public.%I TO %I`, name, login);

    await run(tx, `ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ${DATA_ACCESS} ON TABLES TO %I`, login);
    await run(tx, "ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE ON SEQUENCES TO %I", login);
    console.log(`${exists ? "Updated" : "Created"} the login ${login}, with access to ${tables.length} tables.`);
  });
}

main()
  .catch((err) => {
    console.error("Could not set up the app's login:", err instanceof Error ? err.message : err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
