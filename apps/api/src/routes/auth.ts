/**
 * @file REST routes for signing in and out. The API sits between the browser and Cognito, so the
 * page only ever holds a short-lived access token and the refresh token stays in an httpOnly cookie.
 */

import { randomBytes } from "node:crypto";
import type { Express, Response } from "express";
import {
  clearRefreshCookie,
  readRefreshCookie,
  setConfirmedCookie,
  setPendingCookie,
  setRefreshCookie,
  takePendingCookie,
} from "../lib/auth/cookies";
import {
  SignInRejected,
  exchangeCode,
  refreshTokens,
  revokeToken,
  signInPageUrl,
  signOutPageUrl,
} from "../lib/auth/oauth";
import { authSettings } from "../lib/auth/settings";
import { verifyIdToken } from "../lib/auth/tokens";
import { AccountProblem, userForSignIn } from "../lib/auth/users";
import { prisma } from "../lib/prisma";
import { limitByIp } from "../lib/rateLimit";
import { registerMfaRoutes } from "./mfa";

const MAX_RETURN_LENGTH = 500;
const random = () => randomBytes(32).toString("base64url");

/**
 * Limits where a sign-in may end up to pages of this app, so a link to our sign-in can't be used
 * to send people elsewhere.
 *
 * @param target - Page asked for, from the URL.
 * @returns The page's path, or the home page if the target isn't ours.
 */
export function safeReturnPath(target: unknown): string {
  if (typeof target !== "string" || !target.startsWith("/") || target.length > MAX_RETURN_LENGTH) return "/";
  const { appOrigin } = authSettings();
  try {
    const url = new URL(target, appOrigin);
    return url.origin === appOrigin ? `${url.pathname}${url.search}` : "/";
  } catch {
    return "/";
  }
}

/**
 * Sends the browser to Cognito's sign-in page.
 *
 * @param res - Response to redirect.
 * @param returnTo - Page of the app to come back to.
 * @param confirming - Whether someone already signed in is confirming their password.
 */
function goToSignIn(res: Response, returnTo: string, confirming: boolean): void {
  const pending = { state: random(), nonce: random(), verifier: random(), returnTo, confirming };
  setPendingCookie(res, pending);
  res.redirect(signInPageUrl(pending));
}

/**
 * Adds the sign-in routes.
 * GET /auth/login: goes to Cognito's sign-in page. ?returnTo= is the page to come back to.
 * GET /auth/confirm: asks someone already signed in for their password again, then returns to
 * /account, where they can change two-step sign-in (see mfa.ts).
 * GET /auth/callback: where Cognito returns. Sets the refresh cookie and goes back to the app,
 * or to /login with ?error= if something went wrong.
 * POST /auth/refresh: trades the cookie for an access token, as { token }.
 * POST /auth/logout: ends the session and returns { url }, which the browser must visit to sign
 * out of Cognito's own pages too.
 *
 * @param app - Express app to add the routes to.
 */
export function registerAuthRoutes(app: Express): void {
  // Pages refresh on load and every 15 minutes, so this only stops hammering.
  const limit = limitByIp({ limit: 100, windowMs: 15 * 60_000 }, "sign-in requests");
  app.use("/auth", (_req, res, next) => {
    res.set("Cache-Control", "no-store");
    next();
  });

  app.get("/auth/login", limit, (req, res) => {
    goToSignIn(res, safeReturnPath(req.query.returnTo), false);
  });

  app.get("/auth/confirm", limit, (_req, res) => {
    goToSignIn(res, "/account?confirmed", true);
  });

  app.get("/auth/callback", limit, async (req, res) => {
    const { appOrigin } = authSettings();
    const pending = takePendingCookie(req, res);
    try {
      const { code, state } = req.query;
      if (!pending || state !== pending.state || typeof code !== "string") throw new SignInRejected("unexpected callback");
      const tokens = await exchangeCode(code, pending.verifier);
      if (!tokens.idToken || !tokens.refreshToken) throw new Error("Cognito returned an incomplete sign-in");
      const identity = await verifyIdToken(tokens.idToken, pending.nonce);
      if (pending.confirming) {
        // The session they already have carries on; this sign-in only unlocks account settings.
        setConfirmedCookie(res, tokens.accessToken);
      } else {
        await userForSignIn(prisma, identity);
        setRefreshCookie(res, tokens.refreshToken);
      }
      res.redirect(`${appOrigin}${pending.returnTo}`);
    } catch (err) {
      console.error("Sign-in failed:", err instanceof Error ? err.message : err);
      const page = pending?.confirming ? "/account" : "/login";
      res.redirect(`${appOrigin}${page}?error=${err instanceof AccountProblem ? "account" : "sign-in"}`);
    }
  });

  app.post("/auth/refresh", limit, async (req, res) => {
    const current = readRefreshCookie(req);
    if (!current) {
      res.status(401).json({ error: "Not signed in" });
      return;
    }
    try {
      const { accessToken, refreshToken } = await refreshTokens(current);
      if (refreshToken) setRefreshCookie(res, refreshToken);
      res.json({ token: accessToken });
    } catch (err) {
      if (err instanceof SignInRejected) {
        clearRefreshCookie(res);
        res.status(401).json({ error: "The session has ended" });
        return;
      }
      // Cognito can't be reached: keep the cookie, so the session survives.
      console.error("Could not refresh a session:", err);
      res.status(503).json({ error: "Sign-in is unavailable. Try again shortly." });
    }
  });

  app.post("/auth/logout", async (req, res) => {
    const current = readRefreshCookie(req);
    clearRefreshCookie(res);
    if (current) await revokeToken(current).catch((err) => console.error("Could not revoke a session:", err));
    res.json({ url: signOutPageUrl() });
  });

  registerMfaRoutes(app, limit);
}
