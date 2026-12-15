import { builder } from "../builder";
import { CAN_EDIT, requireBedRole } from "../../lib/homeAccess";
import { invalid } from "../../lib/geojson";
import { layoutConflict, parseLayout, requireInsideBed, savePositions } from "../../lib/plantPositions";

const PlantingPositionsInput = builder.inputType("PlantingPositionsInput", {
  fields: (t) => ({
    plantingId: t.id({ required: true }),
    positions: t.field({ type: "JSON", required: true, description: "[[longitude, latitude], …], one per plant; [] clears." }),
  }),
});

const sameTime = (a: Date | null, b: Date | null) => (a?.getTime() ?? null) === (b?.getTime() ?? null);

builder.mutationField("saveBedLayout", (t) =>
  t.prismaField({
    type: "Bed",
    authScopes: { authenticated: true },
    description:
      "Replace where the listed plantings' plants stand in a bed; plantings not listed are unchanged. A planting with plants " +
      "placed takes their count as its quantity. Fails with CONFLICT if the layout changed since baseLayoutUpdatedAt.",
    args: {
      bedId: t.arg.id({ required: true }),
      plantings: t.arg({ type: [PlantingPositionsInput], required: true }),
      baseLayoutUpdatedAt: t.arg({ type: "DateTime", required: false, description: "Bed.layoutUpdatedAt when arranging began." }),
    },
    resolve: async (query, _root, args, ctx) => {
      const bedId = String(args.bedId);
      await requireBedRole(ctx, bedId, CAN_EDIT);
      const layout = parseLayout(args.plantings);
      const base = args.baseLayoutUpdatedAt ? new Date(args.baseLayoutUpdatedAt) : null;

      await ctx.prisma.$transaction(async (tx) => {
        const ids = layout.map((l) => l.plantingId);
        const inBed = await tx.planting.count({ where: { id: { in: ids }, bedId } });
        if (inBed !== ids.length) invalid("Every planting must belong to this bed.");
        await requireInsideBed(tx, bedId, layout);

        const current = await tx.bed.findUniqueOrThrow({ where: { id: bedId }, select: { layoutUpdatedAt: true } });
        if (!sameTime(current.layoutUpdatedAt, base)) throw layoutConflict();
        // Conditional on the version just checked, in case another save lands in between.
        const { count } = await tx.bed.updateMany({
          where: { id: bedId, layoutUpdatedAt: current.layoutUpdatedAt },
          data: { layoutUpdatedAt: new Date() },
        });
        if (count === 0) throw layoutConflict();
        await savePositions(tx, layout);
      });

      return ctx.prisma.bed.findUniqueOrThrow({ ...query, where: { id: bedId } });
    },
  })
);
