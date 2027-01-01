/**
 * @file Command that applies or checks database migrations, run by hand when a release changes
 * the schema: `node dist/cli/migrate.js deploy` or `status`. It runs Prisma's own command with
 * the connection string the API would use.
 */

import { spawnSync } from "node:child_process";
import path from "node:path";
import { databaseUrl } from "../lib/databaseUrl";

const action = process.argv[2];
if (action !== "deploy" && action !== "status") {
  console.error("Usage: migrate.js deploy | status");
  process.exit(2);
}

const prismaCli = path.join(path.dirname(require.resolve("prisma/package.json")), "build", "index.js");
const url = databaseUrl(process.env);
const { status } = spawnSync(process.execPath, [prismaCli, "migrate", action], {
  stdio: "inherit",
  env: { ...process.env, ...(url ? { DATABASE_URL: url } : {}) },
});
process.exit(status ?? 1);
