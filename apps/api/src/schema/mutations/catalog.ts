import { Prisma } from "@prisma/client";
import { GraphQLError } from "graphql";
import { builder } from "../builder";
import { BloomColorEnum, MoistureExtEnum, NativeStatusEnum, PlantFormEnum, SunlightExtEnum, SymbolPatternEnum } from "../enums";
import { createSpeciesSchema, updateSpeciesSchema } from "../../lib/catalogInput";
import { parseInput, uuid } from "../../lib/validation";

export const ExternalLinkInput = builder.inputType("ExternalLinkInput", {
  fields: (t) => ({
    label: t.string({ required: true }),
    url: t.string({ required: true }),
  }),
});

const speciesFields = (required: boolean) =>
  builder.inputType(required ? "CreateCatalogSpeciesInput" : "UpdateCatalogSpeciesInput", {
    fields: (t) => ({
      commonName: t.string({ required }),
      scientificName: t.string({ required, description: "Must be unique in the catalog." }),
      description: t.string(),
      nativeRange: t.string(),
      sunlight: t.field({ type: SunlightExtEnum, required }),
      moisture: t.field({ type: MoistureExtEnum, required }),
      bloomMonthStart: t.int({ description: "1–12; set with bloomMonthEnd, or clear both." }),
      bloomMonthEnd: t.int({ description: "1–12; may be before bloomMonthStart for winter bloom." }),
      matureHeightCm: t.int(),
      matureSpreadCm: t.int(),
      form: t.field({ type: PlantFormEnum }),
      nativeStatus: t.field({ type: NativeStatusEnum }),
      bloomColor: t.field({ type: BloomColorEnum }),
      symbolPattern: t.field({ type: SymbolPatternEnum, description: "Null for automatic." }),
      symbolColor: t.string({ description: "#rrggbb, or null for automatic." }),
      tags: t.stringList({ description: "Normalized to lowercase-hyphenated and de-duplicated." }),
      externalLinks: t.field({ type: [ExternalLinkInput], description: "Replaces the full list." }),
    }),
  });

const CreateCatalogSpeciesInput = speciesFields(true);
const UpdateCatalogSpeciesInput = speciesFields(false);

/** Translate a unique-constraint violation on scientificName into a user-facing error. */
async function withDuplicateCheck<T>(run: () => Promise<T>): Promise<T> {
  try {
    return await run();
  } catch (err) {
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
      throw new GraphQLError("scientificName: a species with that scientific name is already in the catalog", {
        extensions: { code: "BAD_USER_INPUT" },
      });
    }
    throw err;
  }
}

builder.mutationField("createCatalogSpecies", (t) =>
  t.prismaField({
    type: "CatalogSpecies",
    authScopes: { authenticated: true },
    args: { input: t.arg({ type: CreateCatalogSpeciesInput, required: true }) },
    resolve: (query, _root, args, ctx) => {
      const data = parseInput(createSpeciesSchema, args.input);
      return withDuplicateCheck(() => ctx.prisma.catalogSpecies.create({ ...query, data }));
    },
  })
);

builder.mutationField("updateCatalogSpecies", (t) =>
  t.prismaField({
    type: "CatalogSpecies",
    authScopes: { authenticated: true },
    args: {
      id: t.arg.id({ required: true }),
      input: t.arg({ type: UpdateCatalogSpeciesInput, required: true }),
    },
    resolve: async (query, _root, args, ctx) => {
      const id = String(args.id);
      const exists = uuid.safeParse(id).success && (await ctx.prisma.catalogSpecies.count({ where: { id } })) > 0;
      if (!exists) throw new GraphQLError("Species not found", { extensions: { code: "NOT_FOUND" } });

      const data = parseInput(updateSpeciesSchema, args.input);
      return withDuplicateCheck(() => ctx.prisma.catalogSpecies.update({ ...query, where: { id }, data }));
    },
  })
);

builder.mutationField("deleteCatalogSpecies", (t) =>
  t.boolean({
    authScopes: { authenticated: true },
    description: "Refused while any planting uses the species; remove or change those plantings first.",
    args: { id: t.arg.id({ required: true }) },
    resolve: async (_root, args, ctx) => {
      const id = String(args.id);
      const species = uuid.safeParse(id).success
        ? await ctx.prisma.catalogSpecies.findUnique({ where: { id }, select: { _count: { select: { plantings: true } } } })
        : null;
      if (!species) throw new GraphQLError("Species not found", { extensions: { code: "NOT_FOUND" } });

      const inUse = (count: number) =>
        new GraphQLError(
          `This species is used by ${count} planting${count === 1 ? "" : "s"}. Remove or change ${count === 1 ? "it" : "them"} first.`,
          { extensions: { code: "BAD_USER_INPUT" } }
        );
      if (species._count.plantings > 0) throw inUse(species._count.plantings);
      try {
        await ctx.prisma.catalogSpecies.delete({ where: { id } });
      } catch (err) {
        // A planting was added between the count and the delete.
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2003") {
          throw inUse(await ctx.prisma.planting.count({ where: { speciesId: id } }));
        }
        throw err;
      }
      return true;
    },
  })
);
