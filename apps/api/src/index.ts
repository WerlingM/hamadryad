/**
 * @file API entry point: sets up Express with the REST routes and GraphQL, and shuts down cleanly.
 */

import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@as-integrations/express4";
import { schema } from "./schema/index";
import { createContext } from "./context";
import { authSettings } from "./lib/auth/settings";
import { prisma } from "./lib/prisma";
import { registerUploadRoutes } from "./routes/uploads";
import { registerHealthRoute } from "./routes/health";
import { photoSigningKey } from "./lib/photoUrls";
import { photoStore } from "./lib/storage";
import { formatGraphQLError } from "./lib/graphqlErrors";
import { registerAuthRoutes } from "./routes/auth";

const PORT = parseInt(process.env.API_PORT ?? "3001", 10);
const IS_DEV = process.env.NODE_ENV !== "production";

/** Starts the API. */
async function main() {
  // Fail at startup, not on first use, if these settings are wrong.
  photoSigningKey();
  photoStore();
  const { appOrigin } = authSettings();

  const app = express();
  // Behind the web container's nginx (and any TLS proxy in front of it), the client's
  // address comes from X-Forwarded-For. TRUST_PROXY is the number of proxies to trust.
  app.set("trust proxy", parseInt(process.env.TRUST_PROXY ?? "0", 10));

  app.use(
    helmet({
      // Apollo Sandbox loads CDN resources in dev — relax CSP accordingly.
      crossOriginEmbedderPolicy: !IS_DEV,
      contentSecurityPolicy: IS_DEV ? false : undefined,
    })
  );

  app.use(
    cors({
      origin: appOrigin,
      credentials: true,
    })
  );

  app.use(cookieParser());
  // Parcel GeoJSON uploads can exceed the 100 KB default.
  app.use(express.json({ limit: "5mb" }));

  registerAuthRoutes(app);

  // ── REST: photo upload and serving ─────────────────────────────────────────
  registerUploadRoutes(app);

  // ── Apollo Server ──────────────────────────────────────────────────────────
  const server = new ApolloServer({
    schema,
    // Codegen and Apollo Sandbox use introspection in development; production doesn't need it.
    introspection: IS_DEV,
    formatError: formatGraphQLError(IS_DEV),
  });

  await server.start();

  app.use(
    "/graphql",
    expressMiddleware(server, { context: createContext })
  );

  // ── Health check ───────────────────────────────────────────────────────────
  registerHealthRoute(app);

  const httpServer = app.listen(PORT, () => {
    console.log(`API listening on http://localhost:${PORT}`);
    console.log(`GraphQL endpoint: http://localhost:${PORT}/graphql`);
  });

  // In a container Node runs as process 1, which gets no default signal handling: without
  // this, `podman stop` waits out its timeout and then kills the API mid-request.
  const shutdown = (signal: string) => {
    console.log(`${signal} received, shutting down`);
    httpServer.close(async () => {
      await server.stop();
      await prisma.$disconnect();
      process.exit(0);
    });
    setTimeout(() => process.exit(1), 8000).unref();
  };
  process.once("SIGTERM", () => shutdown("SIGTERM"));
  process.once("SIGINT", () => shutdown("SIGINT"));
}

main().catch((err) => {
  console.error("Failed to start API:", err);
  process.exit(1);
});
