import { invalid, isObject, toPolygon, toPosition, type PositionBudget } from "./geojson";

/** Marker types for point features; each has its own icon in the web app. */
export const IRRIGATION_MARKERS = ["SPRINKLER", "DRIPPER", "VALVE", "SPIGOT", "RAIN_BARREL", "OTHER"] as const;
/** Named colors rather than hex, so the map can keep its palette consistent. */
export const IRRIGATION_COLORS = ["blue", "cyan", "navy", "slate"] as const;

type Marker = (typeof IRRIGATION_MARKERS)[number];
type Color = (typeof IRRIGATION_COLORS)[number];

const MAX_FEATURES = 500;
const MAX_POSITIONS = 20_000;
const MAX_LABEL = 100;

interface IrrigationProperties {
  label: string | null;
  color: Color;
  markerType?: Marker;
}

type IrrigationGeometry =
  | { type: "Point"; coordinates: [number, number] }
  | { type: "LineString"; coordinates: [number, number][] }
  | { type: "Polygon"; coordinates: [number, number][][] };

export interface IrrigationFeatureCollection {
  type: "FeatureCollection";
  features: { type: "Feature"; id: string; geometry: IrrigationGeometry; properties: IrrigationProperties }[];
}

function toGeometry(raw: unknown, budget: PositionBudget): IrrigationGeometry {
  if (!isObject(raw)) invalid("Each irrigation item needs a geometry.");
  switch (raw.type) {
    case "Point":
      return { type: "Point", coordinates: toPosition(raw.coordinates, budget) };
    case "LineString": {
      if (!Array.isArray(raw.coordinates) || raw.coordinates.length < 2) invalid("A line needs at least 2 points.");
      return { type: "LineString", coordinates: raw.coordinates.map((p) => toPosition(p, budget)) };
    }
    case "Polygon":
      return { type: "Polygon", coordinates: toPolygon(raw.coordinates, budget) };
    default:
      return invalid("Irrigation items must be points, lines, or areas.");
  }
}

function toProperties(raw: unknown, geometry: IrrigationGeometry): IrrigationProperties {
  const props = isObject(raw) ? raw : {};
  const label = typeof props.label === "string" ? props.label.trim().slice(0, MAX_LABEL) || null : null;
  const color = IRRIGATION_COLORS.includes(props.color as Color) ? (props.color as Color) : "blue";
  if (geometry.type !== "Point") return { label, color };
  const markerType = IRRIGATION_MARKERS.includes(props.markerType as Marker) ? (props.markerType as Marker) : "OTHER";
  return { label, color, markerType };
}

/**
 * Validate and normalize a whole irrigation layer. Keeps only the known properties (label,
 * color, and markerType for points), so client drawing state never ends up in the database.
 */
export function parseIrrigationLayer(raw: unknown): IrrigationFeatureCollection {
  if (!isObject(raw) || raw.type !== "FeatureCollection" || !Array.isArray(raw.features)) {
    invalid("The irrigation layer must be a GeoJSON FeatureCollection.");
  }
  if (raw.features.length > MAX_FEATURES) invalid(`An irrigation layer can hold up to ${MAX_FEATURES} items.`);

  const budget: PositionBudget = { used: 0, max: MAX_POSITIONS };
  const ids = new Set<string>();
  const features = raw.features.map((feature) => {
    if (!isObject(feature) || feature.type !== "Feature") invalid("Every irrigation item must be a GeoJSON Feature.");
    const id = typeof feature.id === "string" || typeof feature.id === "number" ? String(feature.id).slice(0, 64) : "";
    if (!id || ids.has(id)) invalid("Every irrigation item needs a unique id.");
    ids.add(id);
    const geometry = toGeometry(feature.geometry, budget);
    return { type: "Feature" as const, id, geometry, properties: toProperties(feature.properties, geometry) };
  });
  return { type: "FeatureCollection", features };
}
