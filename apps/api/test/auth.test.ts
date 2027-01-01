/**
 * @file Checks signing in through Cognito: the full round trip, how people are matched to
 * existing users, and that forged, replayed, misdirected or old-style sign-ins are refused.
 */

import assert from "node:assert/strict";
import { createHmac } from "node:crypto";
import type { Server } from "node:http";
import type { AddressInfo } from "node:net";
import { after, before, beforeEach, test } from "node:test";
import type { PrismaClient, User } from "@prisma/client";
import cookieParser from "cookie-parser";
import express from "express";
import { CLIENT, POOL, accessToken, calls, jwks, next, startCognito, stopCognito } from "./fakeCognito";

const APP = "http://localhost:5173";
let users: Partial<User>[] = [];

/** The few user queries sign-in makes, over an array. */
const fakePrisma = {
  user: {
    findUnique: async ({ where }: { where: { cognitoId: string } }) => users.find((u) => u.cognitoId === where.cognitoId) ?? null,
    findFirst: async ({ where }: { where: { email: { equals: string } } }) =>
      users.find((u) => u.email?.toLowerCase() === where.email.equals.toLowerCase()) ?? null,
    update: async ({ where, data }: { where: { id: string }; data: Partial<User> }) => Object.assign(users.find((u) => u.id === where.id)!, data),
    create: async ({ data }: { data: Partial<User> }) => (users.push({ id: `user-${users.length + 1}`, ...data }), users.at(-1)),
  },
} as unknown as PrismaClient;
(globalThis as unknown as { prisma: PrismaClient }).prisma = fakePrisma;

let server: Server;
let base: string;
let auth: typeof import("../src/lib/auth/users");
let routes: typeof import("../src/routes/auth");

before(async () => {
  console.error = () => undefined; // Refused sign-ins are logged, and most of these are refused.
  const signInUrl = await startCognito();
  Object.assign(process.env, { COGNITO_USER_POOL_ID: POOL, COGNITO_CLIENT_ID: CLIENT, COGNITO_CLIENT_SECRET: "s3cret", COGNITO_SIGN_IN_URL: signInUrl, APP_ORIGIN: APP });
  const { tokenVerifiers } = await import("../src/lib/auth/tokens");
  tokenVerifiers().access.cacheJwks(jwks as never);
  tokenVerifiers().id.cacheJwks(jwks as never);
  auth = await import("../src/lib/auth/users");
  routes = await import("../src/routes/auth");
  const app = express().use(cookieParser(), express.json());
  routes.registerAuthRoutes(app);
  await new Promise<void>((resolve) => (server = app.listen(0, "127.0.0.1", resolve)));
  base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;
});
after(() => {
  stopCognito();
  server.closeAllConnections();
  server.close();
});
beforeEach(() => {
  users = [];
  calls.length = 0;
  next.fail = null;
  next.claims = { sub: "cognito-1", email: "Ann@Example.com", email_verified: true };
});

const cookies = (res: Response) => res.headers.getSetCookie();
const cookieHeader = (res: Response) => cookies(res).map((c) => c.split(";")[0]).join("; ");
const go = (path: string, init: RequestInit = {}) => fetch(base + path, { redirect: "manual", ...init });

/**
 * Starts a sign-in and returns from Cognito.
 *
 * @param change - Alters the callback: its query, cookie, or the page to return to.
 * @returns The callback's response.
 */
async function signIn(change: { code?: string; state?: string; cookie?: string; nonce?: string; returnTo?: string } = {}): Promise<Response> {
  const start = await go(`/auth/login?returnTo=${encodeURIComponent(change.returnTo ?? "/homes/1?tab=2")}`);
  const sent = new URL(start.headers.get("location")!).searchParams;
  assert.equal(sent.get("code_challenge_method"), "S256");
  next.challenge = sent.get("code_challenge")!;
  next.claims.nonce = change.nonce ?? sent.get("nonce");
  const query = new URLSearchParams({ code: change.code ?? "good-code", state: change.state ?? sent.get("state")! });
  return go(`/auth/callback?${query}`, { headers: { cookie: change.cookie ?? cookieHeader(start) } });
}
const assertRefused = (res: Response, reason = "sign-in") => {
  assert.equal(res.headers.get("location"), `${APP}/login?error=${reason}`);
  assert.ok(!cookies(res).some((c) => c.startsWith("cognito_refresh=")), "no session is started");
};

test("signing in creates a user, starts a session and returns to the page", async () => {
  const res = await signIn();
  assert.equal(res.headers.get("location"), `${APP}/homes/1?tab=2`);
  const refresh = cookies(res).find((c) => c.startsWith("cognito_refresh="))!;
  assert.match(refresh, /^cognito_refresh=refresh-1;.*Path=\/auth;.*HttpOnly; SameSite=Strict$/);
  assert.equal(calls[0].authorization, `Basic ${Buffer.from(`${CLIENT}:s3cret`).toString("base64")}`);
  assert.deepEqual(users, [{ id: "user-1", cognitoId: "cognito-1", email: "ann@example.com", displayName: "ann" }]);
});

test("an existing user is linked by verified email, once", async () => {
  users = [{ id: "old", email: "ann@example.com", cognitoId: null }];
  await signIn();
  await signIn();
  assert.deepEqual(users, [{ id: "old", email: "ann@example.com", cognitoId: "cognito-1" }]);
});

test("an unverified email or one linked to someone else can't take over a user", async () => {
  users = [{ id: "old", email: "ann@example.com", cognitoId: null }];
  next.claims.email_verified = false;
  assertRefused(await signIn(), "account");
  next.claims.email_verified = true;
  users[0].cognitoId = "cognito-other";
  assertRefused(await signIn(), "account");
  assert.equal(users[0].cognitoId, "cognito-other");
});

test("a changed email follows the person, unless another user has it", async () => {
  users = [{ id: "a", email: "before@example.com", cognitoId: "cognito-1" }];
  await signIn();
  assert.equal(users[0].email, "ann@example.com");
  users = [{ id: "a", email: "before@example.com", cognitoId: "cognito-1" }, { id: "b", email: "ann@example.com", cognitoId: null }];
  assertRefused(await signIn(), "account");
});

test("callbacks that don't match a sign-in started here are refused", async () => {
  assertRefused(await signIn({ state: "wrong" }));
  assertRefused(await signIn({ cookie: "" }));
  assertRefused(await signIn({ code: "stolen-code" }));
  assertRefused(await signIn({ nonce: "from-another-sign-in" }));
  assert.equal(users.length, 0);
});

test("sign-ins return only to our own pages", () => {
  assert.equal(routes.safeReturnPath("/catalog?x=1"), "/catalog?x=1");
  for (const bad of ["https://evil.example", "//evil.example", "/\\evil.example", "/\t/evil.example", "javascript:alert(1)", ["/a"], undefined]) {
    assert.equal(routes.safeReturnPath(bad), "/", String(bad));
  }
});

test("refreshing returns an access token and replaces the cookie", async () => {
  const res = await go("/auth/refresh", { method: "POST", headers: { cookie: "cognito_refresh=refresh-1" } });
  users = [{ id: "a", email: "ann@example.com", cognitoId: "cognito-1" }];
  const { token } = (await res.json()) as { token: string };
  assert.equal((await auth.userForRequest(fakePrisma, `Bearer ${token}`))?.id, "a");
  assert.match(cookies(res)[0], /^cognito_refresh=refresh-2;/);
  assert.equal((await go("/auth/refresh", { method: "POST" })).status, 401);
});

test("a cookie left from the old password sign-in doesn't get in the way", async () => {
  const res = await go("/auth/refresh", { method: "POST", headers: { cookie: "refresh_token=old-jwt; cognito_refresh=refresh-1" } });
  assert.equal(res.status, 200);
  assert.equal(calls[0].form.get("refresh_token"), "refresh-1");
});

test("an ended session is cleared, but an outage or our own mistake keeps it", async () => {
  const refresh = () => go("/auth/refresh", { method: "POST", headers: { cookie: "cognito_refresh=r" } });
  next.fail = { status: 400, error: "invalid_grant" };
  const ended = await refresh();
  assert.equal(ended.status, 401);
  assert.match(cookies(ended)[0], /^cognito_refresh=;/);
  for (const fail of [{ status: 500, error: "" }, { status: 400, error: "invalid_client" }]) {
    next.fail = fail;
    const res = await refresh();
    assert.equal(res.status, 503);
    assert.equal(cookies(res).length, 0);
  }
});

test("signing out revokes the session and leads to Cognito's sign-out page", async () => {
  const res = await go("/auth/logout", { method: "POST", headers: { cookie: "cognito_refresh=refresh-1" } });
  const url = new URL(((await res.json()) as { url: string }).url);
  assert.equal(url.pathname, "/logout");
  assert.equal(url.searchParams.get("logout_uri"), `${APP}/login`);
  assert.equal(calls[0].path, "/oauth2/revoke");
  assert.equal(calls[0].form.get("token"), "refresh-1");
  assert.match(cookies(res)[0], /^cognito_refresh=;/);
});

test("forged, expired, foreign, wrong-purpose and old-style tokens are refused", async () => {
  users = [{ id: "a", email: "ann@example.com", cognitoId: "cognito-1" }];
  const check = async (token: string) => (await auth.userForRequest(fakePrisma, `Bearer ${token}`))?.id ?? null;
  assert.equal(await check(accessToken("cognito-1")), "a");
  assert.equal(await check(accessToken("cognito-1", {}, true)), null);
  assert.equal(await check(accessToken("cognito-1", { exp: 1 })), null);
  assert.equal(await check(accessToken("cognito-1", { client_id: "another-app" })), null);
  assert.equal(await check(accessToken("cognito-1", { iss: "https://cognito-idp.us-east-1.amazonaws.com/us-east-1_Other1234" })), null);
  assert.equal(await check(accessToken("cognito-1", { token_use: "id", aud: CLIENT })), null);
  const part = (v: unknown) => Buffer.from(JSON.stringify(v)).toString("base64url");
  const old = `${part({ alg: "HS256", typ: "JWT" })}.${part({ sub: "a", email: "ann@example.com", type: "access", exp: 9999999999 })}`;
  assert.equal(await check(`${old}.${createHmac("sha256", "JWT_SECRET").update(old).digest("base64url")}`), null);
  assert.equal(await check("nonsense"), null);
});
