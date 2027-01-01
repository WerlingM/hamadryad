/**
 * @file Checks the runtime settings that ship with the app, and the security policy built from them.
 */

import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { buildCsp } from "../config/csp";
import { parseRuntimeConfig } from "../config/runtimeConfig";

const shipped = JSON.parse(readFileSync("public/config.json", "utf8"));

test("the policy allows the configured map providers and no others", () => {
  const config = parseRuntimeConfig(shipped);
  const map = { ...config.map, styleUrl: "https://maps.example.com/style.json?key=1", otherHosts: ["https://fonts.example.com/a"] };
  const csp = buildCsp({ map });
  assert.match(csp, /connect-src 'self' https:\/\/maps\.example\.com https:\/\/server\.arcgisonline\.com https:\/\/fonts\.example\.com;/);
  assert.doesNotMatch(csp, /openfreemap|\*/);
  assert.match(csp, /script-src 'self';/);
});

test("incomplete settings are refused", () => {
  assert.throws(() => parseRuntimeConfig(null), /styleUrl/);
  assert.throws(() => parseRuntimeConfig({ map: { ...shipped.map, satelliteTilesUrl: "" } }), /satelliteTilesUrl/);
});
