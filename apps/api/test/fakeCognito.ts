/**
 * @file A stand-in for Cognito: issues real signed tokens and answers the token endpoints, so the
 * sign-in routes can be tested without AWS.
 */

import { createHash, generateKeyPairSync, sign } from "node:crypto";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { text } from "node:stream/consumers";

export const POOL = "us-east-1_TestPool1";
export const CLIENT = "test-client";
const { publicKey, privateKey } = generateKeyPairSync("rsa", { modulusLength: 2048 });
const stranger = generateKeyPairSync("rsa", { modulusLength: 2048 }).privateKey;

export const jwks = { keys: [{ ...publicKey.export({ format: "jwk" }), kid: "k1", alg: "RS256", use: "sig" }] };

const encode = (value: unknown) => Buffer.from(JSON.stringify(value)).toString("base64url");

/**
 * Issues a token.
 *
 * @param claims - Claims that add to or replace those of a valid token.
 * @param forged - Signs with a key that isn't the pool's.
 * @returns The token.
 */
export function issue(claims: Record<string, unknown>, forged = false): string {
  const now = Math.floor(Date.now() / 1000);
  const body = { iss: `https://cognito-idp.us-east-1.amazonaws.com/${POOL}`, iat: now, auth_time: now, exp: now + 900, jti: "j", origin_jti: "o", ...claims };
  const content = `${encode({ alg: "RS256", kid: "k1" })}.${encode(body)}`;
  return `${content}.${sign("sha256", Buffer.from(content), forged ? stranger : privateKey).toString("base64url")}`;
}

/** Issues an access token for a person. */
export const accessToken = (sub: string, claims = {}, forged = false) =>
  issue({ sub, client_id: CLIENT, token_use: "access", scope: "openid", username: sub, version: 2, ...claims }, forged);

/** What the next sign-in returns, and how the token endpoint behaves. */
export const next = { claims: {} as Record<string, unknown>, challenge: "", fail: null as null | { status: number; error: string } };
/** Requests received, newest last. */
export const calls: { path: string; form: URLSearchParams; authorization?: string }[] = [];

const server = createServer(async (req, res) => {
  const form = new URLSearchParams(await text(req));
  calls.push({ path: req.url ?? "", form, authorization: req.headers.authorization });
  const reply = (status: number, body: unknown) => res.writeHead(status, { "content-type": "application/json" }).end(JSON.stringify(body));
  if (next.fail) return reply(next.fail.status, { error: next.fail.error });
  if (req.url === "/oauth2/revoke") return reply(200, {});
  const sub = String(next.claims.sub);
  if (form.get("grant_type") === "refresh_token") return reply(200, { access_token: accessToken(sub), refresh_token: "refresh-2" });
  const challenge = createHash("sha256").update(form.get("code_verifier") ?? "").digest("base64url");
  if (form.get("code") !== "good-code" || challenge !== next.challenge) return reply(400, { error: "invalid_grant" });
  const id_token = issue({ aud: CLIENT, token_use: "id", "cognito:username": sub, ...next.claims });
  reply(200, { access_token: accessToken(sub), id_token, refresh_token: "refresh-1" });
});

/**
 * Starts the stand-in.
 *
 * @returns Its address.
 */
export async function startCognito(): Promise<string> {
  await new Promise<void>((resolve) => server.listen(0, "127.0.0.1", resolve));
  return `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
}

/** Stops the stand-in. */
export function stopCognito(): void {
  server.closeAllConnections();
  server.close();
}
