/**
 * @file REST routes for turning two-step sign-in on and off. They need two things: the page's usual
 * access token, and a cookie showing that the same person confirmed their password in the last ten
 * minutes. The cookie holds the more powerful token this takes, which the page never sees.
 */

import type { Express, Request, RequestHandler, Response } from "express";
import { clearConfirmedCookie, readConfirmedCookie } from "../lib/auth/cookies";
import { ConfirmationExpired, WrongCode, disableMfa, enableMfa, mfaEnabled, startMfa } from "../lib/auth/mfa";
import { verifyAccessToken } from "../lib/auth/tokens";
import { userForRequest } from "../lib/auth/users";
import { prisma } from "../lib/prisma";

interface Confirmed {
  req: Request;
  res: Response;
  /** Access token from the confirmation. */
  token: string;
  email: string;
}

/**
 * Wraps a route so it runs only for someone who has just confirmed their password. Answers 401 if
 * they aren't signed in, and 403 if they need to confirm again.
 *
 * @param action - Does the work and returns the response body.
 * @returns The route handler.
 */
const confirmed =
  (action: (request: Confirmed) => Promise<object>): RequestHandler =>
  async (req, res) => {
    try {
      const user = await userForRequest(prisma, req.headers.authorization);
      if (!user) {
        res.status(401).json({ error: "Not signed in" });
        return;
      }
      const token = readConfirmedCookie(req);
      // They may have confirmed as somebody else, whose account this page mustn't change.
      const confirmedId = token && (await verifyAccessToken(token).catch(() => null));
      if (!token || confirmedId !== user.cognitoId) throw new ConfirmationExpired();
      res.json(await action({ req, res, token, email: user.email }));
    } catch (err) {
      if (err instanceof WrongCode) {
        res.status(400).json({ error: "That code didn't work. Wait for the next one and try again." });
      } else if (err instanceof ConfirmationExpired) {
        clearConfirmedCookie(res);
        res.status(403).json({ error: "Confirm your password again to continue." });
      } else {
        console.error("Two-step sign-in settings failed:", err);
        res.status(503).json({ error: "Two-step sign-in settings are unavailable. Try again shortly." });
      }
    }
  };

/**
 * Adds the two-step sign-in routes. The confirmation itself starts at GET /auth/confirm.
 * GET /auth/mfa: whether it's on, as { enabled }.
 * POST /auth/mfa/start: a new authenticator key, as { secret, uri }.
 * POST /auth/mfa/enable: turns it on, given { code } from the authenticator app.
 * POST /auth/mfa/disable: turns it off.
 *
 * @param app - Express app to add the routes to.
 * @param limit - Limits requests per visitor.
 */
export function registerMfaRoutes(app: Express, limit: RequestHandler): void {
  app.get("/auth/mfa", limit, confirmed(async ({ token }) => ({ enabled: await mfaEnabled(token) })));
  app.post("/auth/mfa/start", limit, confirmed(({ token, email }) => startMfa(token, email)));
  app.post(
    "/auth/mfa/enable",
    limit,
    confirmed(async ({ req, res, token }) => {
      const code = String(req.body?.code ?? "").replace(/\s/g, "");
      if (!/^\d{6}$/.test(code)) throw new WrongCode();
      await enableMfa(token, code);
      clearConfirmedCookie(res);
      return { enabled: true };
    })
  );
  app.post(
    "/auth/mfa/disable",
    limit,
    confirmed(async ({ res, token }) => {
      await disableMfa(token);
      clearConfirmedCookie(res);
      return { enabled: false };
    })
  );
}
