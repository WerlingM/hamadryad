import { invalid } from "./geojson";
import { parseFeatureLayer, toLabel, type LayerFeatureCollection, type LayerGeometry } from "./featureLayer";

/**
 * Kinds of site feature, by the geometry each is drawn as, with the default size in meters:
 * a point's diameter (tree canopy, rock) or a line's width (path). Areas have no size.
 */
export const SITE_KINDS = {
  Polygon: { HOUSE: 0, OUTBUILDING: 0, DECK: 0, DRIVEWAY: 0, WALKWAY: 0, LAWN: 0 },
  LineString: { PATH: 0.9, FENCE: 0 },
  Point: { TREE: 6, STEPPING_STONE: 0.45, ROCK: 0.6, BIRDBATH: 0.6, COMPOST: 1.2 },
} as const satisfies Record<LayerGeometry["type"], Record<string, number>>;

const SHAPE_NAMES: Record<LayerGeometry["type"], string> = { Polygon: "an area", LineString: "a line", Point: "a point" };

/** Sizes are clamped to this range, in meters. */
const MIN_SIZE_M = 0.1;
const MAX_SIZE_M = 40;

interface SiteProperties {
  kind: string;
  label: string | null;
  sizeM?: number;
}

function toSize(raw: unknown, fallback: number): number {
  const n = typeof raw === "number" && Number.isFinite(raw) ? raw : fallback;
  return Math.round(Math.min(MAX_SIZE_M, Math.max(MIN_SIZE_M, n)) * 100) / 100;
}

/** Validate and normalize a whole site layer: a kind that suits the geometry, a label, and a size where one applies. */
export function parseSiteLayer(raw: unknown): LayerFeatureCollection<SiteProperties> {
  return parseFeatureLayer(raw, {
    noun: "site feature",
    maxFeatures: 1000,
    maxPositions: 50_000,
    toProperties: (props, geometry) => {
      const kinds: Record<string, number> = SITE_KINDS[geometry.type];
      const kind = String(props.kind);
      if (!Object.hasOwn(kinds, kind)) invalid(`"${kind.slice(0, 40)}" isn't a kind of site feature drawn as ${SHAPE_NAMES[geometry.type]}.`);
      const label = toLabel(props.label);
      return kinds[kind] ? { kind, label, sizeM: toSize(props.sizeM, kinds[kind]) } : { kind, label };
    },
  });
}
