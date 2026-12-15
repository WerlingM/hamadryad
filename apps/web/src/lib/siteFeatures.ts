import { resolveSymbol, type ResolvedSymbol } from "./plantSymbol";

// Mirrors apps/api/src/lib/siteLayer.ts, which validates and normalizes every save.
export type SiteKind =
  | "HOUSE"
  | "OUTBUILDING"
  | "DECK"
  | "DRIVEWAY"
  | "WALKWAY"
  | "LAWN"
  | "PATH"
  | "FENCE"
  | "TREE"
  | "STEPPING_STONE"
  | "ROCK"
  | "BIRDBATH"
  | "COMPOST";

export type SiteGeometry = GeoJSON.Point | GeoJSON.LineString | GeoJSON.Polygon;

export interface SiteProps {
  kind: SiteKind;
  label: string | null;
  /** Diameter of a point, width of a path, in meters; absent for kinds without a size. */
  sizeM?: number;
}

export type SiteFeature = GeoJSON.Feature<SiteGeometry, SiteProps> & { id: string };

interface KindInfo {
  label: string;
  geometry: SiteGeometry["type"];
  /** Flat plan colors: a fill and a darker edge. */
  fill: string;
  stroke: string;
  /** Default size in meters, for kinds that have one. */
  sizeM?: number;
}

/** In drawing order for areas: lawn at the bottom, buildings on top. */
export const SITE_KINDS: Record<SiteKind, KindInfo> = {
  LAWN: { label: "Lawn", geometry: "Polygon", fill: "#b5d48c", stroke: "#86ad5c" },
  DRIVEWAY: { label: "Driveway", geometry: "Polygon", fill: "#b0aea8", stroke: "#75736d" },
  WALKWAY: { label: "Sidewalk or walkway", geometry: "Polygon", fill: "#dedad1", stroke: "#9d998f" },
  DECK: { label: "Deck or patio", geometry: "Polygon", fill: "#caa175", stroke: "#7e5d3a" },
  OUTBUILDING: { label: "Shed or garage", geometry: "Polygon", fill: "#c9bcaa", stroke: "#5e5347" },
  HOUSE: { label: "House", geometry: "Polygon", fill: "#b9ab99", stroke: "#4f463b" },
  PATH: { label: "Garden path", geometry: "LineString", fill: "#dccaa2", stroke: "#a8946a", sizeM: 0.9 },
  FENCE: { label: "Fence", geometry: "LineString", fill: "#7a6650", stroke: "#5a4a38" },
  TREE: { label: "Existing tree", geometry: "Point", fill: "#86a06a", stroke: "#4a5a3a", sizeM: 6 },
  STEPPING_STONE: { label: "Stepping stone", geometry: "Point", fill: "#b8b2a7", stroke: "#78726a", sizeM: 0.45 },
  ROCK: { label: "Boulder or rock", geometry: "Point", fill: "#9d978d", stroke: "#5f5a53", sizeM: 0.6 },
  BIRDBATH: { label: "Birdbath", geometry: "Point", fill: "#a9d4e4", stroke: "#5b8a9d", sizeM: 0.6 },
  COMPOST: { label: "Compost bin", geometry: "Point", fill: "#8c6c4b", stroke: "#4e3a27", sizeM: 1.2 },
};

export const SITE_KIND_VALUES = Object.keys(SITE_KINDS) as SiteKind[];

export const GEOMETRY_GROUPS: { geometry: SiteGeometry["type"]; label: string }[] = [
  { geometry: "Polygon", label: "Areas" },
  { geometry: "LineString", label: "Lines" },
  { geometry: "Point", label: "Points" },
];

export const kindsFor = (geometry: SiteGeometry["type"]) => SITE_KIND_VALUES.filter((k) => SITE_KINDS[k].geometry === geometry);

/** What a site feature's size means, for kinds that have one. */
export const sizeLabel = (kind: SiteKind) => (kind === "TREE" ? "Canopy width" : "Width");

/** "House", or "House: Main house" when labeled. */
export function describeSite(props: Pick<SiteProps, "kind" | "label">): string {
  const kind = SITE_KINDS[props.kind]?.label ?? "Site feature";
  return props.label ? `${kind}: ${props.label}` : kind;
}

/** Existing trees are drawn like planted ones, in a muted green with a trunk dot. */
export const EXISTING_TREE_SYMBOL: ResolvedSymbol = resolveSymbol({
  scientificName: "existing tree",
  form: "TREE",
  symbolPattern: "DOT",
  symbolColor: SITE_KINDS.TREE.fill,
});
