/**
 * @file Builds the web app's Content-Security-Policy from its runtime settings, so the policy
 * always allows exactly the map providers in use. The preview server sends it; on AWS,
 * CloudFront does.
 */

import type { RuntimeConfig } from "./runtimeConfig";

/**
 * Builds the policy.
 *
 * @param config - The deployment's runtime settings.
 * @returns The header's value.
 * @throws If a map address isn't a full URL.
 */
export function buildCsp({ map }: RuntimeConfig): string {
  const origins = [map.styleUrl, map.satelliteTilesUrl, ...map.otherHosts].map((url) => new URL(url).origin);
  const mapHosts = [...new Set(origins)].join(" ");
  return [
    "default-src 'self'",
    "script-src 'self'",
    // MapLibre fetches styles, tiles and fonts itself, some of them from its worker.
    `connect-src 'self' ${mapHosts}`,
    `img-src 'self' data: blob: ${mapHosts}`,
    "worker-src 'self' blob:",
    // React components and MapLibre set inline styles.
    "style-src 'self' 'unsafe-inline'",
    "font-src 'self' data:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}
