import type { Prisma } from "@prisma/client";
import { builder } from "../builder";
import { MoistureExtEnum, NativeStatusEnum, PlantFormEnum, SunlightExtEnum } from "../enums";
import { CatalogConnectionRef } from "../types/catalog";
import { searchCatalogIds } from "../../lib/catalogSearch";
import { decodeCursor, encodeCursor } from "../../lib/cursor";
import { normalizeTags } from "../../lib/catalogInput";
import { uuid } from "../../lib/validation";

const DEFAULT_PAGE = 20;
const MAX_PAGE = 100;

const CatalogFilter = builder.inputType("CatalogFilter", {
  fields: (t) => ({
    search: t.string({ description: "Full-text, prefix-matching search over names, native range, and description." }),
    sunlight: t.field({
      type: SunlightExtEnum,
      description: "Species with this sunlight, plus VARIABLE species (which tolerate a range).",
    }),
    moisture: t.field({
      type: MoistureExtEnum,
      description: "Species with this moisture, plus VARIABLE species (which tolerate a range).",
    }),
    form: t.field({ type: PlantFormEnum }),
    nativeStatus: t.field({ type: NativeStatusEnum }),
    tags: t.stringList({ description: "Species having every one of these tags." }),
  }),
});

/** A specific tolerance also matches VARIABLE species; filtering on VARIABLE itself is exact. */
const withVariable = <T extends string>(value: T): T | { in: T[] } =>
  value === "VARIABLE" ? value : { in: [value, "VARIABLE" as T] };

builder.queryField("catalog", (t) =>
  t.field({
    type: CatalogConnectionRef,
    authScopes: { authenticated: true },
    description: "Browse and search the shared species catalog, sorted by common name.",
    args: {
      filter: t.arg({ type: CatalogFilter }),
      first: t.arg.int({ description: `Page size, default ${DEFAULT_PAGE}, max ${MAX_PAGE}.` }),
      after: t.arg.string({ description: "endCursor of the previous page." }),
    },
    resolve: async (_root, { filter, first, after }, ctx) => {
      const take = Math.min(Math.max(first ?? DEFAULT_PAGE, 1), MAX_PAGE);
      const where: Prisma.CatalogSpeciesWhereInput = {};
      if (filter?.search?.trim()) where.id = { in: await searchCatalogIds(ctx.prisma, filter.search) };
      if (filter?.sunlight) where.sunlight = withVariable(filter.sunlight);
      if (filter?.moisture) where.moisture = withVariable(filter.moisture);
      if (filter?.form) where.form = filter.form;
      if (filter?.nativeStatus) where.nativeStatus = filter.nativeStatus;
      const tags = normalizeTags(filter?.tags ?? []);
      if (tags.length) where.tags = { hasEvery: tags };

      const [rows, totalCount] = await Promise.all([
        ctx.prisma.catalogSpecies.findMany({
          where,
          orderBy: [{ commonName: "asc" }, { id: "asc" }],
          take: take + 1,
          ...(after ? { cursor: { id: decodeCursor(after) }, skip: 1 } : {}),
        }),
        ctx.prisma.catalogSpecies.count({ where }),
      ]);

      const page = rows.slice(0, take);
      const edges = page.map((node) => ({ node, cursor: encodeCursor(node.id) }));
      return {
        edges,
        totalCount,
        pageInfo: {
          hasNextPage: rows.length > take,
          hasPreviousPage: !!after,
          startCursor: edges[0]?.cursor ?? null,
          endCursor: edges.at(-1)?.cursor ?? null,
        },
      };
    },
  })
);

builder.queryField("catalogSpecies", (t) =>
  t.prismaField({
    type: "CatalogSpecies",
    nullable: true,
    authScopes: { authenticated: true },
    args: { id: t.arg.id({ required: true }) },
    resolve: (query, _root, { id }, ctx) => {
      if (!uuid.safeParse(id).success) return null;
      return ctx.prisma.catalogSpecies.findUnique({ ...query, where: { id: String(id) } });
    },
  })
);

builder.queryField("catalogTags", (t) =>
  t.stringList({
    authScopes: { authenticated: true },
    description: "Every tag used in the catalog, alphabetically, for filter pickers.",
    resolve: async (_root, _args, ctx) => {
      const rows = await ctx.prisma.$queryRaw<{ tag: string }[]>`
        SELECT DISTINCT unnest(tags) AS tag FROM catalog_species ORDER BY tag`;
      return rows.map((r) => r.tag);
    },
  })
);
