/**
 * @file The map's base layers: street map, satellite imagery and plain paper, and switching
 * between them. The providers come from the deployment's settings.
 */

import type { Map as MapLibreMap } from "maplibre-gl";
import type { BaseLayer } from "../../stores/mapStore";
import { getConfig } from "../../lib/config";

export const SATELLITE_LAYER_ID = "satellite";
/** Plain paper under the plan view, which hides the base map. */
const PAPER_LAYER_ID = "plan-paper";
export const PLAN_PAPER = "#f7f4ea";

/** Each map's base style layers and their own visibility, so the plan view can hide and restore them. */
const baseLayers = new WeakMap<MapLibreMap, { id: string; visible: boolean }[]>();

/** Continental US, used when a home has no parcel yet. */
export const DEFAULT_VIEW = { center: [-98.5, 39.8] as [number, number], zoom: 3 };

/**
 * Prepares a freshly loaded base style for switching views without reloading it (so app layers
 * are never lost): notes its own layers, adds satellite imagery as a hidden raster layer under
 * the labels, and a hidden paper background for the plan view.
 *
 * @param map - Map whose style has loaded.
 */
export function addBaseLayers(map: MapLibreMap): void {
  baseLayers.set(
    map,
    map.getStyle().layers.map((layer) => ({ id: layer.id, visible: layer.layout?.visibility !== "none" }))
  );
  const { satelliteTilesUrl, satelliteAttribution } = getConfig().map;
  map.addSource(SATELLITE_LAYER_ID, {
    type: "raster",
    tiles: [satelliteTilesUrl],
    tileSize: 256,
    maxzoom: 19,
    attribution: satelliteAttribution,
  });
  const firstLabelLayer = map.getStyle().layers.find((layer) => layer.type === "symbol");
  map.addLayer(
    { id: SATELLITE_LAYER_ID, type: "raster", source: SATELLITE_LAYER_ID, layout: { visibility: "none" } },
    firstLabelLayer?.id
  );
  map.addLayer({ id: PAPER_LAYER_ID, type: "background", layout: { visibility: "none" }, paint: { "background-color": PLAN_PAPER } });
}

/**
 * Shows the street map, satellite imagery, or (for the plan view) plain paper under the app's layers.
 *
 * @param map - Map prepared by addBaseLayers.
 * @param base - What to show.
 */
export function showBaseLayer(map: MapLibreMap, base: BaseLayer): void {
  const vis = (show: boolean) => (show ? "visible" : "none");
  for (const { id, visible } of baseLayers.get(map) ?? []) map.setLayoutProperty(id, "visibility", vis(visible && base !== "plan"));
  map.setLayoutProperty(SATELLITE_LAYER_ID, "visibility", vis(base === "satellite"));
  map.setLayoutProperty(PAPER_LAYER_ID, "visibility", vis(base === "plan"));
}
