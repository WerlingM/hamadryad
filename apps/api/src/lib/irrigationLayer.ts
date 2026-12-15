import { parseFeatureLayer, toLabel, type LayerFeatureCollection } from "./featureLayer";

/** Marker types for point features; each has its own icon in the web app. */
export const IRRIGATION_MARKERS = ["SPRINKLER", "DRIPPER", "VALVE", "SPIGOT", "RAIN_BARREL", "OTHER"] as const;
/** Named colors rather than hex, so the map can keep its palette consistent. */
export const IRRIGATION_COLORS = ["blue", "cyan", "navy", "slate"] as const;

type Marker = (typeof IRRIGATION_MARKERS)[number];
type Color = (typeof IRRIGATION_COLORS)[number];

interface IrrigationProperties {
  label: string | null;
  color: Color;
  markerType?: Marker;
}

/** Validate and normalize a whole irrigation layer: label, color, and markerType for points. */
export function parseIrrigationLayer(raw: unknown): LayerFeatureCollection<IrrigationProperties> {
  return parseFeatureLayer(raw, {
    noun: "irrigation item",
    maxFeatures: 500,
    maxPositions: 20_000,
    toProperties: (props, geometry) => {
      const label = toLabel(props.label);
      const color = IRRIGATION_COLORS.includes(props.color as Color) ? (props.color as Color) : "blue";
      if (geometry.type !== "Point") return { label, color };
      const markerType = IRRIGATION_MARKERS.includes(props.markerType as Marker) ? (props.markerType as Marker) : "OTHER";
      return { label, color, markerType };
    },
  });
}
