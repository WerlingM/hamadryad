/**
 * @file Health check for load balancers and monitoring.
 */

import type { Express } from "express";
import { prisma } from "../lib/prisma";

const TIMEOUT_MS = 3000;

/**
 * Checks that the database answers a query in time.
 *
 * @returns Whether it did.
 */
async function databaseReachable(): Promise<boolean> {
  let timer: NodeJS.Timeout | undefined;
  const timeout = new Promise<false>((resolve) => {
    timer = setTimeout(() => resolve(false), TIMEOUT_MS);
  });
  const query = prisma.$queryRaw`SELECT 1`.then(
    () => true,
    () => false
  );
  return Promise.race([query, timeout]).finally(() => clearTimeout(timer));
}

/**
 * Adds GET /health: 200 when the API and its database work, 503 when the database can't be
 * reached. It's public, so it gives no details; the API's log has them.
 *
 * @param app - Express app to add the route to.
 */
export function registerHealthRoute(app: Express): void {
  app.get("/health", async (_req, res) => {
    const reachable = await databaseReachable();
    res
      .status(reachable ? 200 : 503)
      .set("Cache-Control", "no-store")
      .json({ status: reachable ? "ok" : "unavailable", database: reachable ? "ok" : "unreachable" });
  });
}
