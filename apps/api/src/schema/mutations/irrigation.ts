import { GraphQLError } from "graphql";
import { Prisma } from "@prisma/client";
import { builder } from "../builder";
import { CAN_EDIT, requireHomeRole, requireUser } from "../../lib/homeAccess";
import { parseIrrigationLayer } from "../../lib/irrigationLayer";

const conflict = () =>
  new GraphQLError(
    "Someone else saved this home's irrigation sketch after you started editing. Reload to see their changes, then make yours again.",
    { extensions: { code: "CONFLICT" } }
  );

const sameTime = (a: Date | null, b: Date | null) => (a?.getTime() ?? null) === (b?.getTime() ?? null);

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
      const featureCollection = parseIrrigationLayer(args.featureCollection) as unknown as Prisma.InputJsonValue;
      const base = args.baseUpdatedAt ? new Date(args.baseUpdatedAt) : null;
      const updatedById = requireUser(ctx).id;

      try {
        await ctx.prisma.$transaction(async (tx) => {
          const current = await tx.irrigationLayer.findUnique({ where: { homeId }, select: { updatedAt: true } });
          if (!sameTime(current?.updatedAt ?? null, base)) throw conflict();
          if (!current) {
            await tx.irrigationLayer.create({ data: { homeId, featureCollection, updatedById } });
            return;
          }
          // Conditional on the version we just checked, in case another save lands in between.
          const { count } = await tx.irrigationLayer.updateMany({
            where: { homeId, updatedAt: current.updatedAt },
            data: { featureCollection, updatedById },
          });
          if (count === 0) throw conflict();
        });
      } catch (err) {
        // Two first-ever saves racing: the loser hits the unique homeId.
        if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") throw conflict();
        throw err;
      }

      return ctx.prisma.irrigationLayer.findUniqueOrThrow({ ...query, where: { homeId } });
    },
  })
);
