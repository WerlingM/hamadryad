/**
 * @file Loads config.json, the settings a deployment can change without rebuilding the app, and
 * makes them available once the app starts.
 */

import { parseRuntimeConfig, type RuntimeConfig } from "../../config/runtimeConfig";

let config: RuntimeConfig | undefined;

/**
 * Loads the settings. Call once, before rendering.
 *
 * @throws If the file can't be loaded or is incomplete.
 */
export async function loadConfig(): Promise<void> {
  const res = await fetch("/config.json", { cache: "no-cache" });
  if (!res.ok) throw new Error(`config.json: HTTP ${res.status}`);
  config = parseRuntimeConfig(await res.json());
}

/**
 * Reads the loaded settings.
 *
 * @returns The settings.
 * @throws If loadConfig hasn't finished.
 */
export function getConfig(): RuntimeConfig {
  if (!config) throw new Error("The app's settings haven't been loaded");
  return config;
}
