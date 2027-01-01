/**
 * @file The shape of config.json: settings each deployment can change without rebuilding the web
 * app. Shared by the app, which loads the file, and by whatever builds the security policy from it.
 */

export interface RuntimeConfig {
  map: {
    /** MapLibre style for the street map. */
    styleUrl: string;
    /** Satellite image tiles, with {z}, {x} and {y} in the address. */
    satelliteTilesUrl: string;
    /** Credit the imagery provider requires. Shown as HTML. */
    satelliteAttribution: string;
    /** Further addresses the style loads from (tiles, fonts, icons), if not the style's own. */
    otherHosts: string[];
  };
}

/**
 * Checks that a value read from config.json is complete.
 *
 * @param value - Parsed JSON.
 * @returns The same value, typed.
 * @throws If a setting is missing or has the wrong type.
 */
export function parseRuntimeConfig(value: unknown): RuntimeConfig {
  const map = (value as Partial<RuntimeConfig> | null)?.map;
  for (const key of ["styleUrl", "satelliteTilesUrl", "satelliteAttribution"] as const) {
    if (typeof map?.[key] !== "string" || !map[key]) throw new Error(`config.json: map.${key} is missing`);
  }
  if (!Array.isArray(map?.otherHosts)) throw new Error("config.json: map.otherHosts must be a list");
  return value as RuntimeConfig;
}
