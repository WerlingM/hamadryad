import type { Prisma } from "@prisma/client";
import { builder } from "../builder";
import { CAN_EDIT, requireHomeRole, requireUser } from "../../lib/homeAccess";
import { parseSiteLayer } from "../../lib/siteLayer";
import { saveFeatureLayer } from "../../lib/featureLayer";

builder.mutationField("saveSiteLayer", (t) =>
  t.prismaField({
    type: "SiteLayer",
    authScopes: { authenticated: true },
    description:
      "Replace all of the home's site features (house, paving, lawn, existing trees). Fails with CONFLICT if it changed since baseUpdatedAt " +
      "(the updatedAt you loaded, or null if there were none yet), so one person's save never silently overwrites another's.",
    args: {
      homeId: t.arg.id({ required: true }),
      featureCollection: t.arg({ type: "JSON", required: true }),
      baseUpdatedAt: t.arg({ type: "DateTime", required: false }),
    },
    resolve: async (query, _root, args, ctx) => {
      const homeId = String(args.homeId);
      await requireHomeRole(ctx, homeId, CAN_EDIT);
      await saveFeatureLayer(ctx.prisma, (tx) => tx.siteLayer, {
        homeId,
        featureCollection: parseSiteLayer(args.featureCollection) as unknown as Prisma.InputJsonValue,
        base: args.baseUpdatedAt ? new Date(args.baseUpdatedAt) : null,
        updatedById: requireUser(ctx).id,
        what: "site features",
      });
      return ctx.prisma.siteLayer.findUniqueOrThrow({ ...query, where: { homeId } });
    },
  })
);
