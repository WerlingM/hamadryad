import type { Map as MapLibreMap } from "maplibre-gl";
import type { BaseLayer } from "../../stores/mapStore";

/** OpenFreeMap vector style: free, no API key. */
export const BASE_STYLE_URL = "https://tiles.openfreemap.org/styles/liberty";

export const SATELLITE_LAYER_ID = "satellite";
/** Plain paper under the plan view, which hides the base map. */
const PAPER_LAYER_ID = "plan-paper";
export const PLAN_PAPER = "#f7f4ea";

/** Each map's base style layers and their own visibility, so the plan view can hide and restore them. */
const baseLayers = new WeakMap<MapLibreMap, { id: string; visible: boolean }[]>();

/** Continental US, used when a home has no parcel yet. */
export const DEFAULT_VIEW = { center: [-98.5, 39.8] as [number, number], zoom: 3 };

/**
 * Prepare a freshly loaded base style for switching views without reloading it (so app layers
 * are never lost): note its own layers, add ESRI World Imagery as a hidden raster layer under
 * the labels, and a hidden paper background for the plan view.
 */
export function addBaseLayers(map: MapLibreMap): void {
  baseLayers.set(
    map,
    map.getStyle().layers.map((layer) => ({ id: layer.id, visible: layer.layout?.visibility !== "none" }))
  );
  map.addSource(SATELLITE_LAYER_ID, {
    type: "raster",
    tiles: ["https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"],
    tileSize: 256,
    maxzoom: 19,
    attribution: "Imagery © Esri, Maxar, Earthstar Geographics",
  });
  const firstLabelLayer = map.getStyle().layers.find((layer) => layer.type === "symbol");
  map.addLayer(
    { id: SATELLITE_LAYER_ID, type: "raster", source: SATELLITE_LAYER_ID, layout: { visibility: "none" } },
    firstLabelLayer?.id
  );
  map.addLayer({ id: PAPER_LAYER_ID, type: "background", layout: { visibility: "none" }, paint: { "background-color": PLAN_PAPER } });
}

/** Show the street map, satellite imagery, or (for the plan view) plain paper under the app's layers. */
export function showBaseLayer(map: MapLibreMap, base: BaseLayer): void {
  const vis = (show: boolean) => (show ? "visible" : "none");
  for (const { id, visible } of baseLayers.get(map) ?? []) map.setLayoutProperty(id, "visibility", vis(visible && base !== "plan"));
  map.setLayoutProperty(SATELLITE_LAYER_ID, "visibility", vis(base === "satellite"));
  map.setLayoutProperty(PAPER_LAYER_ID, "visibility", vis(base === "plan"));
}
