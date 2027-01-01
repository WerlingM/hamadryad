/**
 * @file Talks to Cognito's OAuth endpoints: where to send people to sign in and out, and trading
 * sign-in codes and refresh tokens for new tokens.
 */

import { createHash } from "node:crypto";
import type { PendingSignIn } from "./cookies";
import { authSettings } from "./settings";

const TIMEOUT_MS = 10_000;

/** Cognito refused a code or token, as opposed to being unreachable. */
export class SignInRejected extends Error {}

export interface Tokens {
  accessToken: string;
  /** Present after a sign-in, not after a refresh. */
  idToken?: string;
  refreshToken?: string;
}

const callbackUrl = () => `${authSettings().appOrigin}/auth/callback`;

/**
 * Sends a form to one of Cognito's endpoints, authenticated as this app.
 *
 * @param path - Endpoint path.
 * @param form - Form fields.
 * @returns The response, which was successful.
 * @throws SignInRejected if Cognito refused the request; another error if it couldn't be reached.
 */
async function post(path: string, form: Record<string, string>): Promise<Response> {
  const { signInUrl, clientId, clientSecret } = authSettings();
  const res = await fetch(`${signInUrl}${path}`, {
    method: "POST",
    headers: { authorization: `Basic ${Buffer.from(`${clientId}:${clientSecret}`).toString("base64")}` },
    body: new URLSearchParams(form),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (res.ok) return res;
  const { error } = (await res.json().catch(() => ({}))) as { error?: string };
  // Only invalid_grant is about the person's code or token. Others, such as a wrong client secret,
  // are our fault and mustn't sign anyone out.
  if (error === "invalid_grant") throw new SignInRejected(error);
  throw new Error(`Cognito ${path} answered ${res.status} ${error ?? ""}`.trim());
}

/**
 * Requests tokens.
 *
 * @param form - Fields for the token endpoint.
 * @returns The new tokens.
 */
async function requestTokens(form: Record<string, string>): Promise<Tokens> {
  const body = (await (await post("/oauth2/token", form)).json()) as Record<string, string | undefined>;
  if (!body.access_token) throw new Error("Cognito returned no access token");
  return { accessToken: body.access_token, idToken: body.id_token, refreshToken: body.refresh_token };
}

/**
 * Builds the address of the sign-in page.
 *
 * @param request - Random values that tie the answer to this request, and whether someone already
 * signed in is confirming their password. That always asks for it, and the token that results may
 * change account settings.
 * @returns The URL to send the browser to.
 */
export function signInPageUrl({ state, nonce, verifier, confirming }: Omit<PendingSignIn, "returnTo">): string {
  const { signInUrl, clientId } = authSettings();
  const query = new URLSearchParams({
    response_type: "code",
    client_id: clientId,
    redirect_uri: callbackUrl(),
    scope: `openid email profile${confirming ? " aws.cognito.signin.user.admin" : ""}`,
    ...(confirming && { prompt: "login" }),
    state,
    nonce,
    code_challenge_method: "S256",
    code_challenge: createHash("sha256").update(verifier).digest("base64url"),
  });
  return `${signInUrl}/oauth2/authorize?${query}`;
}

/**
 * Builds the address that ends the session on the sign-in pages and returns to the app.
 *
 * @returns The URL to send the browser to.
 */
export function signOutPageUrl(): string {
  const { signInUrl, clientId, appOrigin } = authSettings();
  return `${signInUrl}/logout?${new URLSearchParams({ client_id: clientId, logout_uri: `${appOrigin}/login` })}`;
}

/**
 * Trades the code from a completed sign-in for tokens.
 *
 * @param code - Code from the callback.
 * @param verifier - PKCE secret whose hash was sent with the sign-in request.
 * @returns The tokens.
 */
export const exchangeCode = (code: string, verifier: string) =>
  requestTokens({ grant_type: "authorization_code", code, code_verifier: verifier, redirect_uri: callbackUrl() });

/**
 * Trades a refresh token for a new access token and a replacement refresh token.
 *
 * @param refreshToken - The current refresh token.
 * @returns The tokens.
 */
export const refreshTokens = (refreshToken: string) =>
  requestTokens({ grant_type: "refresh_token", refresh_token: refreshToken });

/**
 * Cancels a refresh token and the access tokens that came from it.
 *
 * @param refreshToken - The token to cancel.
 */
export async function revokeToken(refreshToken: string): Promise<void> {
  await post("/oauth2/revoke", { token: refreshToken });
}
