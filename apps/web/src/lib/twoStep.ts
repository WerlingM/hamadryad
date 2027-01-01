/**
 * @file Calls the API's two-step sign-in routes. They work for ten minutes after the person
 * confirms their password at CONFIRM_URL.
 */

import { authFetch } from "./authFetch";

/** Visiting this asks for the password again, then returns to /account?confirmed. */
export const CONFIRM_URL = "/auth/confirm";

/** The password confirmation has run out. */
export class NeedsConfirmation extends Error {}

/** A new key for an authenticator app. */
export interface AuthenticatorKey {
  secret: string;
  /** The key as a link, for a QR code. */
  uri: string;
}

/**
 * Sends a request.
 *
 * @param path - Path below /auth/mfa.
 * @param method - HTTP method.
 * @param body - JSON body, if any.
 * @returns The response body.
 * @throws NeedsConfirmation if the password must be confirmed again; an Error to show otherwise.
 */
async function request<T>(path: string, method: "GET" | "POST", body?: object): Promise<T> {
  const res = await authFetch(`/auth/mfa${path}`, {
    method,
    headers: { "content-type": "application/json" },
    body: body && JSON.stringify(body),
  });
  const data = (await res.json().catch(() => ({}))) as T & { error?: string };
  if (res.status === 403) throw new NeedsConfirmation(data.error);
  if (!res.ok) throw new Error(data.error ?? "The server isn't responding right now. Try again in a moment.");
  return data;
}

/** Checks whether two-step sign-in is on. */
export const getTwoStep = () => request<{ enabled: boolean }>("", "GET");
/** Creates a key for an authenticator app. */
export const startTwoStep = () => request<AuthenticatorKey>("/start", "POST");
/** Turns two-step sign-in on, given a code from the authenticator app. */
export const enableTwoStep = (code: string) => request<{ enabled: boolean }>("/enable", "POST", { code });
/** Turns two-step sign-in off. */
export const disableTwoStep = () => request<{ enabled: boolean }>("/disable", "POST");
