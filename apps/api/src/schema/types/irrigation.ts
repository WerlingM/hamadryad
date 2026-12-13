import { builder } from "../builder";

builder.prismaObject("IrrigationLayer", {
  description: "A home's irrigation sketch: lines (pipes), areas (zones), and points (markers).",
  fields: (t) => ({
    id: t.exposeID("id"),
    featureCollection: t.expose("featureCollection", {
      type: "JSON",
      description:
        "GeoJSON FeatureCollection. Properties: label (string or null), color (blue, cyan, navy, slate), " +
        "and for points, markerType (SPRINKLER, DRIPPER, VALVE, SPIGOT, RAIN_BARREL, OTHER).",
    }),
    updatedAt: t.expose("updatedAt", {
      type: "DateTime",
      description: "Pass back as saveIrrigationLayer's baseUpdatedAt to detect conflicting saves.",
    }),
    updatedBy: t.relation("updatedBy", { nullable: true }),
  }),
});
