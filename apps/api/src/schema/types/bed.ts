import { builder } from "../builder";
import { MoistureEnum, SunlightEnum } from "../enums";
import { PlantingFilter } from "./planting";

export const BedRef = builder.prismaObject("Bed", {
  fields: (t) => ({
    id: t.exposeID("id"),
    yard: t.relation("yard"),
    name: t.exposeString("name"),
    description: t.exposeString("description", { nullable: true }),
    sunlight: t.expose("sunlight", { type: SunlightEnum }),
    moisture: t.expose("moisture", { type: MoistureEnum }),
    geometry: t.field({
      type: "JSON",
      nullable: true,
      description: "Bed outline as a GeoJSON Polygon geometry.",
      resolve: (bed, _args, ctx) => ctx.loaders.bedGeometry.load(bed.id),
    }),
    sortOrder: t.exposeInt("sortOrder"),
    layoutUpdatedAt: t.expose("layoutUpdatedAt", {
      type: "DateTime",
      nullable: true,
      description: "When plant positions were last saved; pass to saveBedLayout as baseLayoutUpdatedAt.",
    }),
    comments: t.relation("comments", {
      description: "Comment log, newest first.",
      query: { orderBy: { createdAt: "desc" } },
    }),
    plantings: t.relation("plantings", {
      description: "Plantings in this bed, oldest first.",
      args: { filter: t.arg({ type: PlantingFilter }) },
      query: ({ filter }) => ({
        where: {
          status: filter?.status ?? undefined,
          speciesId: filter?.speciesId ? String(filter.speciesId) : undefined,
        },
        orderBy: { createdAt: "asc" },
      }),
    }),
    createdAt: t.expose("createdAt", { type: "DateTime" }),
    updatedAt: t.expose("updatedAt", { type: "DateTime" }),
  }),
});

builder.prismaObject("BedComment", {
  fields: (t) => ({
    id: t.exposeID("id"),
    body: t.exposeString("body"),
    author: t.relation("author"),
    createdAt: t.expose("createdAt", { type: "DateTime" }),
  }),
});
