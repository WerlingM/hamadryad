import type { Prisma } from "@prisma/client";
import { builder } from "../builder";
import { CAN_EDIT, requireHomeRole, requireUser } from "../../lib/homeAccess";
import { parseIrrigationLayer } from "../../lib/irrigationLayer";
import { saveFeatureLayer } from "../../lib/featureLayer";

builder.mutationField("saveIrrigationLayer", (t) =>
  t.prismaField({
    type: "IrrigationLayer",
    authScopes: { authenticated: true },
    description:
      "Replace the home's whole irrigation sketch. Fails with CONFLICT if it changed since baseUpdatedAt " +
      "(the updatedAt you loaded, or null if there was no sketch yet), so one person's save never silently overwrites another's.",
    args: {
      homeId: t.arg.id({ required: true }),
      featureCollection: t.arg({ type: "JSON", required: true }),
      baseUpdatedAt: t.arg({ type: "DateTime", required: false }),
    },
    resolve: async (query, _root, args, ctx) => {
      const homeId = String(args.homeId);
      await requireHomeRole(ctx, homeId, CAN_EDIT);
      await saveFeatureLayer(ctx.prisma, (tx) => tx.irrigationLayer, {
        homeId,
        featureCollection: parseIrrigationLayer(args.featureCollection) as unknown as Prisma.InputJsonValue,
        base: args.baseUpdatedAt ? new Date(args.baseUpdatedAt) : null,
        updatedById: requireUser(ctx).id,
        what: "irrigation sketch",
      });
      return ctx.prisma.irrigationLayer.findUniqueOrThrow({ ...query, where: { homeId } });
    },
  })
);
