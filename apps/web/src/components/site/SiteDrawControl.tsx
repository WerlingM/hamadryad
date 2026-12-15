import type { GeoJSONStoreFeatures, HexColor } from "terra-draw";
import { SITE_KINDS, type SiteFeature, type SiteKind } from "../../lib/siteFeatures";
import { useSiteStore } from "../../stores/siteStore";
import { useFeatureDraw, type DrawMode, type FeatureDrawConfig } from "../featureLayer/useFeatureDraw";

const MODES: Record<SiteFeature["geometry"]["type"], DrawMode> = { Point: "point", LineString: "linestring", Polygon: "polygon" };

/** The kind being drawn (still unset on a half-drawn shape) or already saved. */
const kindOf = (f: GeoJSONStoreFeatures): SiteKind => {
  const kind = (f.properties.kind as SiteKind | undefined) ?? useSiteStore.getState().tool;
  return Object.hasOwn(SITE_KINDS, kind) ? (kind as SiteKind) : "HOUSE";
};
const drawing = (f: GeoJSONStoreFeatures) => !!f.properties.currentlyDrawing;
const fill = (f: GeoJSONStoreFeatures) => SITE_KINDS[kindOf(f)].fill as HexColor;
const stroke = (f: GeoJSONStoreFeatures) => SITE_KINDS[kindOf(f)].stroke as HexColor;

const CONFIG: FeatureDrawConfig<SiteFeature, SiteKind> = {
  store: useSiteStore,
  modeForTool: (tool) => (tool === "select" ? "select" : MODES[SITE_KINDS[tool].geometry]),
  newProperties: (kind) => ({ kind, label: null, ...(SITE_KINDS[kind].sizeM ? { sizeM: SITE_KINDS[kind].sizeM } : {}) }),
  toProperties: ({ kind, label, sizeM }) => {
    const k = kind as SiteKind;
    return {
      kind: k,
      label: typeof label === "string" && label ? label : null,
      ...(SITE_KINDS[k]?.sizeM ? { sizeM: typeof sizeM === "number" ? sizeM : SITE_KINDS[k].sizeM } : {}),
    };
  },
  // SiteLayer paints finished items in full, so Terra Draw shows only a shape being drawn and thin edit guides.
  lineStyles: { lineStringColor: stroke, lineStringWidth: (f) => (drawing(f) ? 3 : 1) },
  polygonStyles: { fillColor: fill, fillOpacity: (f) => (drawing(f) ? 0.6 : 0), outlineColor: stroke, outlineWidth: (f) => (drawing(f) ? 2 : 1) },
};

/** Editing for site features: areas, lines and points, painted by SiteLayer. */
export function SiteDrawControl() {
  useFeatureDraw(CONFIG);
  return null;
}
