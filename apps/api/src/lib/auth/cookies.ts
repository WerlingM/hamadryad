/**
 * @file The two sign-in cookies, which scripts in the page can't read: the refresh token, and the
 * details of a sign-in in progress.
 */

import type { CookieOptions, Request, Response } from "express";

// Not "refresh_token": browsers may still hold a cookie of that name from the old password sign-in,
// on a longer path, and would send it ahead of this one.
const REFRESH = "cognito_refresh";
const PENDING = "sign_in";
const DAY_MS = 24 * 60 * 60 * 1000;

/** A sign-in that has gone to Cognito and not come back yet. */
export interface PendingSignIn {
  state: string;
  nonce: string;
  verifier: string;
  returnTo: string;
}

/**
 * Options both cookies share. Secure (HTTPS-only) in production unless COOKIE_SECURE is "false",
 * for a deployment served over plain HTTP on a home network.
 */
const common = (): CookieOptions => ({
  httpOnly: true,
  secure: process.env.NODE_ENV === "production" && process.env.COOKIE_SECURE !== "false",
});
const refreshOptions = (): CookieOptions => ({ ...common(), sameSite: "strict", path: "/auth" });
// Lax, because the browser arrives at the callback from Cognito's site.
const pendingOptions = (): CookieOptions => ({ ...common(), sameSite: "lax", path: "/auth/callback" });

/**
 * Reads the refresh token.
 *
 * @param req - Request to read from.
 * @returns The token, or undefined if the browser has none.
 */
export const readRefreshCookie = (req: Request): string | undefined => req.cookies[REFRESH];

/**
 * Stores the refresh token.
 *
 * @param res - Response to add the cookie to.
 * @param token - The refresh token.
 */
export function setRefreshCookie(res: Response, token: string): void {
  res.cookie(REFRESH, token, { ...refreshOptions(), maxAge: 30 * DAY_MS });
}

/**
 * Removes the refresh token.
 *
 * @param res - Response that clears the cookie.
 */
export function clearRefreshCookie(res: Response): void {
  res.clearCookie(REFRESH, refreshOptions());
}

/**
 * Remembers a sign-in while the browser is at Cognito, for up to ten minutes.
 *
 * @param res - Response to add the cookie to.
 * @param pending - The sign-in's details.
 */
export function setPendingCookie(res: Response, pending: PendingSignIn): void {
  res.cookie(PENDING, JSON.stringify(pending), { ...pendingOptions(), maxAge: 10 * 60 * 1000 });
}

/**
 * Reads and removes the sign-in in progress, so each can finish only once.
 *
 * @param req - Callback request.
 * @param res - Response that clears the cookie.
 * @returns The sign-in's details, or null if there is none.
 */
export function takePendingCookie(req: Request, res: Response): PendingSignIn | null {
  res.clearCookie(PENDING, pendingOptions());
  try {
    const pending = JSON.parse(req.cookies[PENDING]) as Partial<PendingSignIn>;
    const complete = [pending.state, pending.nonce, pending.verifier, pending.returnTo].every((v) => typeof v === "string" && v);
    return complete ? (pending as PendingSignIn) : null;
  } catch {
    return null;
  }
}
