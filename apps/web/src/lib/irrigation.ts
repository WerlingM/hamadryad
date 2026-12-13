import { Cylinder, Droplet, Faucet, GitCommitVertical, MapPin, ShowerHead, type LucideIcon } from "lucide-react";

// Mirrors apps/api/src/lib/irrigationLayer.ts, which validates and normalizes every save.
export type IrrigationMarker = "SPRINKLER" | "DRIPPER" | "VALVE" | "SPIGOT" | "RAIN_BARREL" | "OTHER";
export type IrrigationColor = "blue" | "cyan" | "navy" | "slate";

export interface IrrigationProps {
  label: string | null;
  color: IrrigationColor;
  /** Named markerType because Terra Draw reserves "marker". */
  markerType?: IrrigationMarker;
}

export type IrrigationGeometry = GeoJSON.Point | GeoJSON.LineString | GeoJSON.Polygon;
export type IrrigationFeature = GeoJSON.Feature<IrrigationGeometry, IrrigationProps> & { id: string };

export const MARKERS: Record<IrrigationMarker, { label: string; icon: LucideIcon }> = {
  SPRINKLER: { label: "Sprinkler head", icon: ShowerHead },
  DRIPPER: { label: "Dripper", icon: Droplet },
  VALVE: { label: "Valve", icon: GitCommitVertical },
  SPIGOT: { label: "Spigot", icon: Faucet },
  RAIN_BARREL: { label: "Rain barrel", icon: Cylinder },
  OTHER: { label: "Other marker", icon: MapPin },
};
export const MARKER_VALUES = Object.keys(MARKERS) as IrrigationMarker[];

/** Blues and slate only: distinct from the bed sunlight colors (orange, teal, indigo) on the same map. */
export const COLORS: Record<IrrigationColor, { label: string; hex: string }> = {
  blue: { label: "Blue", hex: "#2b74c7" },
  cyan: { label: "Cyan", hex: "#138aa8" },
  navy: { label: "Navy", hex: "#22397a" },
  slate: { label: "Slate", hex: "#5a6878" },
};
export const COLOR_VALUES = Object.keys(COLORS) as IrrigationColor[];

export const KIND_LABELS: Record<IrrigationGeometry["type"], string> = {
  Point: "Marker",
  LineString: "Pipe",
  Polygon: "Zone",
};

/** "Sprinkler head: Front lawn", "Pipe: Main line", or just the kind when there's no label. */
export function describeFeature(feature: Pick<IrrigationFeature, "geometry" | "properties">): string {
  const { markerType, label } = feature.properties;
  const kind = feature.geometry.type === "Point" ? MARKERS[markerType ?? "OTHER"].label : KIND_LABELS[feature.geometry.type];
  return label ? `${kind}: ${label}` : kind;
}

/** The features of a saved layer (already validated by the API), or none. */
export function layerFeatures(featureCollection: unknown): IrrigationFeature[] {
  const fc = featureCollection as GeoJSON.FeatureCollection | null | undefined;
  return (fc?.features ?? []) as IrrigationFeature[];
}

export const toFeatureCollection = (features: IrrigationFeature[]): GeoJSON.FeatureCollection<IrrigationGeometry, IrrigationProps> => ({
  type: "FeatureCollection",
  features,
});
