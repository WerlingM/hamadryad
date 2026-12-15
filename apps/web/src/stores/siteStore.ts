import type { SiteFeature, SiteKind } from "../lib/siteFeatures";
import { createFeatureEditStore } from "./featureEditStore";

/** While editing site features, the tool is "select" or the kind of feature a map click draws. */
export const useSiteStore = createFeatureEditStore<SiteFeature, SiteKind>();
