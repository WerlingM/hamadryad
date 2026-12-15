import { access } from "node:fs/promises";
import path from "node:path";
import { GraphQLError } from "graphql";
import { Prisma } from "@prisma/client";
import { builder } from "../builder";
import { PlantingStatusEnum } from "../enums";
import { ExternalLinkInput } from "./catalog";
import { CAN_EDIT, requireBedRole, requirePlantingPhotoRole, requirePlantingRole, requireUser } from "../../lib/homeAccess";
import { parseInput } from "../../lib/validation";
import { commentSchema, createPlantingSchema, photoSchema, updatePlantingSchema } from "../../lib/plantingInput";
import { deleteWithPhotos } from "../../lib/photoCleanup";
import { placedCount } from "../../lib/plantPositions";
import { UPLOAD_DIR, isStorageName } from "../../lib/photoStorage";

const badInput = (message: string) => new GraphQLError(message, { extensions: { code: "BAD_USER_INPUT" } });

const plantingFields = (required: boolean) =>
  builder.inputType(required ? "CreatePlantingInput" : "UpdatePlantingInput", {
    fields: (t) => ({
      speciesId: t.id({ required }),
      nickname: t.string(),
      datePurchased: t.field({ type: "Date" }),
      datePlanted: t.field({ type: "Date" }),
      source: t.string({ description: "Where it came from, e.g. a nursery." }),
      pricePaidCents: t.int({ description: "Total for all plants in this planting, in cents." }),
      quantity: t.int({ description: "Defaults to 1." }),
      status: t.field({ type: PlantingStatusEnum, description: "Defaults to PLANTED." }),
      maintenanceNotes: t.string(),
      externalLinks: t.field({ type: [ExternalLinkInput], description: "Replaces the full list." }),
    }),
  });

const CreatePlantingInput = plantingFields(true);
const UpdatePlantingInput = plantingFields(false);

const PlantingPhotoInput = builder.inputType("PlantingPhotoInput", {
  fields: (t) => ({
    storagePath: t.string({ required: true, description: "As returned by POST /upload." }),
    caption: t.string(),
    takenAt: t.field({ type: "Date" }),
  }),
});

async function requireSpecies(ctx: Parameters<typeof requireUser>[0], speciesId: string | undefined) {
  if (speciesId && (await ctx.prisma.catalogSpecies.count({ where: { id: speciesId } })) === 0) {
    throw badInput("speciesId: that species isn't in the catalog");
  }
}

builder.mutationField("createPlanting", (t) =>
  t.prismaField({
    type: "Planting",
    authScopes: { authenticated: true },
    args: {
      bedId: t.arg.id({ required: true }),
      input: t.arg({ type: CreatePlantingInput, required: true }),
    },
    resolve: async (query, _root, args, ctx) => {
      const bedId = String(args.bedId);
      await requireBedRole(ctx, bedId, CAN_EDIT);
      const data = parseInput(createPlantingSchema, args.input);
      await requireSpecies(ctx, data.speciesId);
      return ctx.prisma.planting.create({ ...query, data: { ...data, bedId } });
    },
  })
);

builder.mutationField("updatePlanting", (t) =>
  t.prismaField({
    type: "Planting",
    authScopes: { authenticated: true },
    args: {
      id: t.arg.id({ required: true }),
      input: t.arg({ type: UpdatePlantingInput, required: true }),
    },
    resolve: async (query, _root, args, ctx) => {
      const id = String(args.id);
      await requirePlantingRole(ctx, id, CAN_EDIT);
      const data = parseInput(updatePlantingSchema, args.input);
      await requireSpecies(ctx, data.speciesId);
      if (data.quantity !== undefined) {
        const placed = await placedCount(ctx.prisma, id);
        if (placed > 0 && data.quantity !== placed) {
          throw badInput(`quantity: ${placed} plants are placed on the map, so the count follows them. Add or remove plants on the map instead.`);
        }
      }
      return ctx.prisma.planting.update({ ...query, where: { id }, data });
    },
  })
);

builder.mutationField("deletePlanting", (t) =>
  t.boolean({
    authScopes: { authenticated: true },
    args: { id: t.arg.id({ required: true }) },
    resolve: async (_root, args, ctx) => {
      const id = String(args.id);
      await requirePlantingRole(ctx, id, CAN_EDIT);
      await deleteWithPhotos(ctx, { plantingId: id }, () => ctx.prisma.planting.delete({ where: { id } }));
      return true;
    },
  })
);

builder.mutationField("addPlantingComment", (t) =>
  t.prismaField({
    type: "PlantingComment",
    authScopes: { authenticated: true },
    args: {
      plantingId: t.arg.id({ required: true }),
      body: t.arg.string({ required: true }),
    },
    resolve: async (query, _root, args, ctx) => {
      const plantingId = String(args.plantingId);
      await requirePlantingRole(ctx, plantingId, CAN_EDIT);
      const body = parseInput(commentSchema, args.body);
      return ctx.prisma.plantingComment.create({ ...query, data: { plantingId, body, authorId: requireUser(ctx).id } });
    },
  })
);

builder.mutationField("addPlantingPhoto", (t) =>
  t.prismaField({
    type: "PlantingPhoto",
    authScopes: { authenticated: true },
    args: {
      plantingId: t.arg.id({ required: true }),
      input: t.arg({ type: PlantingPhotoInput, required: true }),
    },
    resolve: async (query, _root, args, ctx) => {
      const plantingId = String(args.plantingId);
      await requirePlantingRole(ctx, plantingId, CAN_EDIT);
      const { storagePath, ...data } = parseInput(photoSchema, args.input);
      const exists =
        isStorageName(storagePath) &&
        (await access(path.join(UPLOAD_DIR, storagePath)).then(
          () => true,
          () => false
        ));
      if (!exists) throw badInput("storagePath: upload the photo first");

      try {
        return await ctx.prisma.plantingPhoto.create({
          ...query,
          data: { ...data, storagePath, plantingId, uploadedById: requireUser(ctx).id },
        });
      } catch (err) {
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") {
          throw badInput("storagePath: that photo is already attached");
        }
        throw err;
      }
    },
  })
);

builder.mutationField("deletePlantingPhoto", (t) =>
  t.boolean({
    authScopes: { authenticated: true },
    args: { id: t.arg.id({ required: true }) },
    resolve: async (_root, args, ctx) => {
      const id = String(args.id);
      await requirePlantingPhotoRole(ctx, id, CAN_EDIT);
      await deleteWithPhotos(ctx, { id }, () => ctx.prisma.plantingPhoto.delete({ where: { id } }));
      return true;
    },
  })
);
