import type { GeoJSONStoreFeatures, HexColor } from "terra-draw";
import { COLORS, type IrrigationColor, type IrrigationFeature, type IrrigationMarker } from "../../lib/irrigation";
import { useIrrigationStore } from "../../stores/irrigationStore";
import { useFeatureDraw, type FeatureDrawConfig } from "../featureLayer/useFeatureDraw";

const hex = (feature: GeoJSONStoreFeatures) => (COLORS[feature.properties.color as IrrigationColor] ?? COLORS.blue).hex as HexColor;
const isMarker = (tool: string): tool is IrrigationMarker => tool !== "select" && tool !== "line" && tool !== "zone";

const CONFIG: FeatureDrawConfig<IrrigationFeature, "line" | "zone" | IrrigationMarker> = {
  store: useIrrigationStore,
  modeForTool: (tool) => (tool === "select" ? "select" : tool === "line" ? "linestring" : tool === "zone" ? "polygon" : "point"),
  newProperties: (tool) => ({ color: "blue", label: null, ...(isMarker(tool) ? { markerType: tool } : {}) }),
  toProperties: ({ label, color, markerType }, geometry) => ({
    label: typeof label === "string" && label ? label : null,
    color: (color as IrrigationColor) ?? "blue",
    ...(geometry.type === "Point" ? { markerType: (markerType as IrrigationMarker) ?? "OTHER" } : {}),
  }),
  lineStyles: { lineStringColor: hex, lineStringWidth: 3, lineStringDash: [2, 1.5] },
  polygonStyles: { fillColor: hex, fillOpacity: 0.14, outlineColor: hex, outlineWidth: 2 },
};

/** Editing for the irrigation sketch: pipes, zones, and markers (drawn as icons by IrrigationLayer). */
export function IrrigationDrawControl() {
  useFeatureDraw(CONFIG);
  return null;
}
