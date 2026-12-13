import { z } from "zod";
import { GraphQLError } from "graphql";
import { Moisture, Sunlight } from "@prisma/client";
import { builder } from "../builder";
import { MoistureEnum, SunlightEnum } from "../enums";
import { CAN_EDIT, requireBedRole, requireUser, requireYardRole } from "../../lib/homeAccess";
import { parseInput } from "../../lib/validation";
import { parseBedPolygon, saveBedGeometry } from "../../lib/bedGeometry";
import { deleteWithPhotos } from "../../lib/photoCleanup";

const name = z.string().trim().min(1, "is required").max(200);
const description = z.string().trim().max(5000).nullable().optional();
const sortOrder = z.number().int().min(0).max(10000);

const createSchema = z.object({
  name,
  description,
  sunlight: z.nativeEnum(Sunlight),
  moisture: z.nativeEnum(Moisture),
  sortOrder: sortOrder.nullish(),
});
const updateSchema = z.object({
  name: name.optional(),
  description,
  sunlight: z.nativeEnum(Sunlight).optional(),
  moisture: z.nativeEnum(Moisture).optional(),
  sortOrder: sortOrder.optional(),
});
const commentSchema = z.string().trim().min(1, "Comment is empty").max(5000);

const CreateBedInput = builder.inputType("CreateBedInput", {
  fields: (t) => ({
    name: t.string({ required: true }),
    description: t.string(),
    sunlight: t.field({ type: SunlightEnum, required: true }),
    moisture: t.field({ type: MoistureEnum, required: true }),
    geometry: t.field({ type: "JSON", required: true, description: "GeoJSON Polygon in WGS 84." }),
    sortOrder: t.int({ description: "Defaults to after the last bed in the yard." }),
  }),
});

const UpdateBedInput = builder.inputType("UpdateBedInput", {
  fields: (t) => ({
    name: t.string(),
    description: t.string(),
    sunlight: t.field({ type: SunlightEnum }),
    moisture: t.field({ type: MoistureEnum }),
    yardId: t.id({ description: "Move the bed to another yard in the same home." }),
    geometry: t.field({ type: "JSON", description: "Replacement GeoJSON Polygon in WGS 84." }),
    sortOrder: t.int(),
  }),
});

builder.mutationField("createBed", (t) =>
  t.prismaField({
    type: "Bed",
    authScopes: { authenticated: true },
    args: {
      yardId: t.arg.id({ required: true }),
      input: t.arg({ type: CreateBedInput, required: true }),
    },
    resolve: async (query, _root, args, ctx) => {
      const yardId = String(args.yardId);
      await requireYardRole(ctx, yardId, CAN_EDIT);
      const { sortOrder: requested, ...data } = parseInput(createSchema, args.input);
      const polygon = parseBedPolygon(args.input.geometry);

      const id = await ctx.prisma.$transaction(async (tx) => {
        let sortOrder = requested;
        if (sortOrder == null) {
          const { _max } = await tx.bed.aggregate({ where: { yardId }, _max: { sortOrder: true } });
          sortOrder = (_max.sortOrder ?? -1) + 1;
        }
        const bed = await tx.bed.create({ data: { ...data, sortOrder, yardId }, select: { id: true } });
        await saveBedGeometry(tx, bed.id, polygon);
        return bed.id;
      });

      return ctx.prisma.bed.findUniqueOrThrow({ ...query, where: { id } });
    },
  })
);

builder.mutationField("updateBed", (t) =>
  t.prismaField({
    type: "Bed",
    authScopes: { authenticated: true },
    args: {
      id: t.arg.id({ required: true }),
      input: t.arg({ type: UpdateBedInput, required: true }),
    },
    resolve: async (query, _root, args, ctx) => {
      const id = String(args.id);
      const homeId = await requireBedRole(ctx, id, CAN_EDIT);
      const data = parseInput(updateSchema, args.input);
      const polygon = args.input.geometry == null ? null : parseBedPolygon(args.input.geometry);

      const yardId = args.input.yardId == null ? undefined : String(args.input.yardId);
      if (yardId && (await requireYardRole(ctx, yardId, CAN_EDIT)) !== homeId) {
        throw new GraphQLError("A bed can only move to a yard in the same home.", {
          extensions: { code: "BAD_USER_INPUT" },
        });
      }

      await ctx.prisma.$transaction(async (tx) => {
        await tx.bed.update({ where: { id }, data: { ...data, yardId }, select: { id: true } });
        if (polygon) await saveBedGeometry(tx, id, polygon);
      });

      return ctx.prisma.bed.findUniqueOrThrow({ ...query, where: { id } });
    },
  })
);

builder.mutationField("deleteBed", (t) =>
  t.boolean({
    authScopes: { authenticated: true },
    args: { id: t.arg.id({ required: true }) },
    resolve: async (_root, { id }, ctx) => {
      await requireBedRole(ctx, String(id), CAN_EDIT);
      await deleteWithPhotos(ctx, { planting: { bedId: String(id) } }, () =>
        ctx.prisma.bed.delete({ where: { id: String(id) } })
      );
      return true;
    },
  })
);

builder.mutationField("addBedComment", (t) =>
  t.prismaField({
    type: "BedComment",
    authScopes: { authenticated: true },
    args: {
      bedId: t.arg.id({ required: true }),
      body: t.arg.string({ required: true }),
    },
    resolve: async (query, _root, args, ctx) => {
      const bedId = String(args.bedId);
      await requireBedRole(ctx, bedId, CAN_EDIT);
      const body = parseInput(commentSchema, args.body);
      return ctx.prisma.bedComment.create({ ...query, data: { bedId, body, authorId: requireUser(ctx).id } });
    },
  })
);
