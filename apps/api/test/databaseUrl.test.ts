/**
 * @file Checks the connection string built from separate settings, above all that it verifies
 * the database's certificate by default.
 */

import assert from "node:assert/strict";
import { test } from "node:test";
import { databaseUrl } from "../src/lib/databaseUrl";

const login = { DB_HOST: "db.example.com", DB_USER: "app", DB_PASSWORD: "p@ss/w:rd?#%" };

test("the connection string keeps special characters and verifies TLS", () => {
  const url = new URL(databaseUrl(login)!);
  assert.equal(decodeURIComponent(url.password), login.DB_PASSWORD);
  assert.equal(url.host, "db.example.com:5432");
  assert.equal(url.pathname, "/hamadryad");
  assert.equal(url.search, "?sslmode=require&sslaccept=strict");
});

test("without DB_HOST, DATABASE_URL applies", () => {
  assert.equal(databaseUrl({ DB_PASSWORD: "x" }), undefined);
});

test("a host without a login is refused", () => {
  assert.throws(() => databaseUrl({ DB_HOST: "db.example.com" }), /DB_USER/);
});
