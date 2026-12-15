import { builder } from "../builder";

builder.prismaObject("SiteLayer", {
  description: "A home's site features: the house, paving, lawn, existing trees and other things the beds sit among.",
  fields: (t) => ({
    id: t.exposeID("id"),
    featureCollection: t.expose("featureCollection", {
      type: "JSON",
      description:
        "GeoJSON FeatureCollection. Properties: kind, label (string or null), and sizeM for kinds with a size. " +
        "Areas: HOUSE, OUTBUILDING, DECK, DRIVEWAY, WALKWAY, LAWN. Lines: PATH (sizeM = width), FENCE. " +
        "Points (sizeM = diameter): TREE, STEPPING_STONE, ROCK, BIRDBATH, COMPOST.",
    }),
    updatedAt: t.expose("updatedAt", {
      type: "DateTime",
      description: "Pass back as saveSiteLayer's baseUpdatedAt to detect conflicting saves.",
    }),
    updatedBy: t.relation("updatedBy", { nullable: true }),
  }),
});
