/**
 * @file Checks two-step sign-in settings: they need a fresh password confirmation by the same
 * person, and the token that can change an account never reaches the page.
 */

import assert from "node:assert/strict";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, beforeEach, test } from "node:test";
import cookieParser from "cookie-parser";
import express from "express";
import { CLIENT, POOL, accessToken, jwks, next, startCognito, stopCognito } from "./fakeCognito";

const user = { id: "a", email: "ann@example.com", cognitoId: "cognito-1" };
(globalThis as unknown as { prisma: unknown }).prisma = {
  user: { findUnique: async ({ where }: { where: { cognitoId: string } }) => (where.cognitoId === user.cognitoId ? user : null) },
};

/** Calls made to Cognito's user API, and the error the next one returns. */
let calls: { operation: string; body: Record<string, unknown> }[] = [];
let failWith: string | null = null;
const realFetch = globalThis.fetch;
globalThis.fetch = async (input, init) => {
  if (!String(input).startsWith("https://cognito-idp.us-east-1.amazonaws.com/")) return realFetch(input, init);
  const operation = new Headers(init?.headers).get("x-amz-target")!.split(".")[1];
  calls.push({ operation, body: JSON.parse(String(init?.body)) });
  if (failWith) return Response.json({ __type: failWith }, { status: 400 });
  return Response.json({ SecretCode: "ABCD", Status: "SUCCESS", UserMFASettingList: ["SOFTWARE_TOKEN_MFA"] });
};

let server: Server;
let base: string;
before(async () => {
  console.error = () => undefined;
  Object.assign(process.env, { COGNITO_USER_POOL_ID: POOL, COGNITO_CLIENT_ID: CLIENT, COGNITO_CLIENT_SECRET: "s", COGNITO_SIGN_IN_URL: await startCognito(), APP_ORIGIN: "http://localhost:5173" });
  const { tokenVerifiers } = await import("../src/lib/auth/tokens");
  tokenVerifiers().access.cacheJwks(jwks as never);
  tokenVerifiers().id.cacheJwks(jwks as never);
  const app = express().use(cookieParser(), express.json());
  (await import("../src/routes/auth")).registerAuthRoutes(app);
  await new Promise<void>((resolve) => (server = app.listen(0, "127.0.0.1", resolve)));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
after(() => {
  stopCognito();
  server.closeAllConnections();
  server.close();
});
beforeEach(() => {
  calls = [];
  failWith = null;
});

/**
 * Calls a two-step route.
 *
 * @param path - Path below /auth/mfa.
 * @param confirmedAs - Cognito ID that confirmed their password, if anyone did.
 * @param body - JSON body; its absence makes it a GET.
 * @param session - Cognito ID of the page's session.
 * @returns The response.
 */
const mfa = (path: string, confirmedAs: string | null, body?: object, session = "cognito-1") =>
  realFetch(`${base}/auth/mfa${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${accessToken(session)}`,
      ...(confirmedAs && { cookie: `confirmed=${accessToken(confirmedAs)}` }),
    },
    body: body && JSON.stringify(body),
  });

test("confirming asks for the password and keeps the token out of the page's reach", async () => {
  const start = await realFetch(`${base}/auth/confirm`, { redirect: "manual" });
  const sent = new URL(start.headers.get("location")!).searchParams;
  assert.equal(sent.get("prompt"), "login");
  assert.match(sent.get("scope")!, /aws\.cognito\.signin\.user\.admin/);
  next.challenge = sent.get("code_challenge")!;
  next.claims = { sub: "cognito-1", email: user.email, email_verified: true, nonce: sent.get("nonce") };
  const cookie = start.headers.getSetCookie()[0].split(";")[0];
  const back = await realFetch(`${base}/auth/callback?code=good-code&state=${sent.get("state")}`, { redirect: "manual", headers: { cookie } });
  assert.equal(back.headers.get("location"), "http://localhost:5173/account?confirmed");
  const set = back.headers.getSetCookie();
  assert.match(set.find((c) => c.startsWith("confirmed="))!, /Max-Age=600; Path=\/auth\/mfa;.*HttpOnly; SameSite=Strict/);
  assert.ok(!set.some((c) => c.startsWith("cognito_refresh=")), "the existing session is left alone");
});

test("an ordinary sign-in never asks for the powerful scope", async () => {
  const start = await realFetch(`${base}/auth/login`, { redirect: "manual" });
  assert.doesNotMatch(start.headers.get("location")!, /user\.admin|prompt/);
});

test("nothing works without a confirmation by the same person", async () => {
  for (const [path, body] of [["", undefined], ["/start", {}], ["/enable", { code: "123456" }], ["/disable", {}]] as const) {
    assert.equal((await mfa(path, null, body)).status, 403, path);
    assert.equal((await mfa(path, "cognito-2", body)).status, 403, path);
    assert.equal((await mfa(path, "cognito-1", body, "cognito-unknown")).status, 401, path);
  }
  assert.equal(calls.length, 0);
});

test("setting up returns a key, then a code turns it on and ends the confirmation", async () => {
  const key = (await (await mfa("/start", "cognito-1", {})).json()) as { uri: string };
  assert.equal(key.uri, "otpauth://totp/Hamadryad%3Aann%40example.com?secret=ABCD&issuer=Hamadryad");
  const res = await mfa("/enable", "cognito-1", { code: "123 456" });
  assert.deepEqual(await res.json(), { enabled: true });
  assert.match(res.headers.getSetCookie()[0], /^confirmed=;/);
  assert.deepEqual(calls.map((c) => c.operation), ["AssociateSoftwareToken", "VerifySoftwareToken", "SetUserMFAPreference"]);
  assert.equal(calls[1].body.UserCode, "123456");
  assert.deepEqual(calls[2].body.SoftwareTokenMfaSettings, { Enabled: true, PreferredMfa: true });
});

test("turning it off", async () => {
  assert.deepEqual(await (await mfa("", "cognito-1")).json(), { enabled: true });
  assert.deepEqual(await (await mfa("/disable", "cognito-1", {})).json(), { enabled: false });
  assert.deepEqual(calls[1].body.SoftwareTokenMfaSettings, { Enabled: false, PreferredMfa: false });
});

test("a wrong code can be retried, an expired confirmation can't, and an outage is reported", async () => {
  assert.equal((await mfa("/enable", "cognito-1", { code: "12" })).status, 400);
  assert.equal(calls.length, 0);
  for (const [error, status, cleared] of [["EnableSoftwareTokenMFAException", 400, false], ["NotAuthorizedException", 403, true], ["InternalErrorException", 503, false]] as const) {
    failWith = error;
    const res = await mfa("/enable", "cognito-1", { code: "123456" });
    assert.equal(res.status, status, error);
    assert.equal(res.headers.getSetCookie().length > 0, cleared, error);
  }
});
