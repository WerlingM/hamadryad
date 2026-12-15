import { EXISTING_TREE_SYMBOL, SITE_KINDS, SITE_KIND_VALUES, describeSite, type SiteFeature } from "../../lib/siteFeatures";
import { canopyImageId, patternImageId } from "../plants/plantImages";

/** Lawn lets the base map show through a little; paving and buildings are solid, as on a drawn plan. */
const opacity = (kind: SiteFeature["properties"]["kind"]) => (kind === "LAWN" ? 0.6 : 0.9);

/** Site features with what the map layers paint them with: colors, stacking order, size and hover text. */
export function siteMapFeatures(features: SiteFeature[]): GeoJSON.FeatureCollection {
  return {
    type: "FeatureCollection",
    features: features.map((f) => {
      const info = SITE_KINDS[f.properties.kind] ?? SITE_KINDS.HOUSE;
      return {
        ...f,
        properties: {
          ...f.properties,
          sizeM: f.properties.sizeM ?? info.sizeM ?? 0,
          fill: info.fill,
          stroke: info.stroke,
          opacity: opacity(f.properties.kind),
          order: SITE_KIND_VALUES.indexOf(f.properties.kind),
          name: describeSite(f.properties),
          canopy: canopyImageId(EXISTING_TREE_SYMBOL),
          pattern: patternImageId(EXISTING_TREE_SYMBOL),
        },
      };
    }),
  };
}
