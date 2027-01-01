/**
 * @file API entry point: sets up Express with the REST routes and GraphQL, and shuts down cleanly.
 */

import express from "express";
import cors from "cors";
import helmet from "helmet";
import cookieParser from "cookie-parser";
import { ApolloServer } from "@apollo/server";
import { expressMiddleware } from "@apollo/server/express4";
import { schema } from "./schema/index";
import { createContext } from "./context";
import {
  verifyRefreshToken,
  signAccessToken,
  signRefreshToken,
  setRefreshCookie,
  clearRefreshCookie,
} from "./lib/auth";
import { prisma } from "./lib/prisma";
import { registerUploadRoutes } from "./routes/uploads";
import { registerHealthRoute } from "./routes/health";
import { photoSigningKey } from "./lib/photoUrls";
import { photoStore } from "./lib/storage";
import { formatGraphQLError } from "./lib/graphqlErrors";
import { createRateLimiter, limitByIp } from "./lib/rateLimit";

const PORT = parseInt(process.env.API_PORT ?? "3001", 10);
const IS_DEV = process.env.NODE_ENV !== "production";

/** Starts the API. */
async function main() {
  // Fail at startup, not on the first photo, if these settings are wrong.
  photoSigningKey();
  photoStore();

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
      origin: IS_DEV ? "http://localhost:5173" : process.env.CORS_ORIGIN,
      credentials: true,
    })
  );

  app.use(cookieParser());
  // Parcel GeoJSON uploads can exceed the 100 KB default.
  app.use(express.json({ limit: "5mb" }));

  // ── REST: token refresh ────────────────────────────────────────────────────
  // Pages refresh on load and every 15 minutes, so this only stops token hammering.
  const refreshes = createRateLimiter({ limit: 100, windowMs: 15 * 60_000 });
  app.post("/auth/refresh", limitByIp(refreshes, "token refreshes"), async (req, res) => {
    const token: string | undefined = req.cookies["refresh_token"];
    if (!token) {
      res.status(401).json({ error: "No refresh token" });
      return;
    }

    try {
      const payload = verifyRefreshToken(token);

      const user = await prisma.user.findUnique({
        where: { id: payload.sub },
        select: { id: true, email: true },
      });

      if (!user) {
        clearRefreshCookie(res);
        res.status(401).json({ error: "User not found" });
        return;
      }

      // Rotate refresh token on every use.
      const newRefreshToken = signRefreshToken(user.id);
      const newAccessToken = signAccessToken({ sub: user.id, email: user.email });

      setRefreshCookie(res, newRefreshToken);

      res.json({ token: newAccessToken });
    } catch {
      clearRefreshCookie(res);
      res.status(401).json({ error: "Invalid or expired refresh token" });
    }
  });

  // ── REST: sign out ─────────────────────────────────────────────────────────
  // The refresh cookie is httpOnly, so only the server can clear it.
  app.post("/auth/logout", (_req, res) => {
    clearRefreshCookie(res);
    res.status(204).end();
  });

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
