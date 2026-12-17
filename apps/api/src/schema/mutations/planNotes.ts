import { z } from "zod";
import { GraphQLError } from "graphql";
import { builder } from "../builder";
import { CAN_EDIT, requireHomeRole } from "../../lib/homeAccess";
import { parseInput } from "../../lib/validation";

const text = z.string().trim().min(1, "is required").max(300);
const position = z.tuple([z.number().min(-180).max(180), z.number().min(-90).max(90)]);

const createSchema = z.object({ text, anchor: position, label: position });
const updateSchema = z.object({ text: text.optional(), anchor: position.optional(), label: position.optional() });

const anchorColumns = ([anchorLng, anchorLat]: [number, number]) => ({ anchorLng, anchorLat });
const labelColumns = ([labelLng, labelLat]: [number, number]) => ({ labelLng, labelLat });

const PlanNoteInput = builder.inputType("PlanNoteInput", {
  fields: (t) => ({
    text: t.string(),
    anchor: t.floatList({ description: "[lng, lat] of the spot the note points to." }),
    label: t.floatList({ description: "[lng, lat] where the note's text sits." }),
  }),
});

/** Notes can be changed by the home's owners and editors. */
async function requireNoteHome(ctx: Parameters<typeof requireHomeRole>[0], id: string) {
  const note = await ctx.prisma.planNote.findUnique({ where: { id }, select: { homeId: true } });
  if (!note) throw new GraphQLError("Note not found.", { extensions: { code: "NOT_FOUND" } });
  await requireHomeRole(ctx, note.homeId, CAN_EDIT);
}

builder.mutationField("createPlanNote", (t) =>
  t.prismaField({
    type: "PlanNote",
    authScopes: { authenticated: true },
    args: { homeId: t.arg.id({ required: true }), input: t.arg({ type: PlanNoteInput, required: true }) },
    resolve: async (query, _root, args, ctx) => {
      const homeId = String(args.homeId);
      await requireHomeRole(ctx, homeId, CAN_EDIT);
      const input = parseInput(createSchema, args.input);
      return ctx.prisma.planNote.create({ ...query, data: { homeId, text: input.text, ...anchorColumns(input.anchor), ...labelColumns(input.label) } });
    },
  })
);

builder.mutationField("updatePlanNote", (t) =>
  t.prismaField({
    type: "PlanNote",
    authScopes: { authenticated: true },
    args: { id: t.arg.id({ required: true }), input: t.arg({ type: PlanNoteInput, required: true }) },
    resolve: async (query, _root, args, ctx) => {
      const id = String(args.id);
      await requireNoteHome(ctx, id);
      const input = parseInput(updateSchema, args.input);
      return ctx.prisma.planNote.update({ ...query, where: { id }, data: {
          text: input.text,
          ...(input.anchor && anchorColumns(input.anchor)),
          ...(input.label && labelColumns(input.label)),
        },
      });
    },
  })
);

builder.mutationField("deletePlanNote", (t) =>
  t.boolean({
    authScopes: { authenticated: true },
    args: { id: t.arg.id({ required: true }) },
    resolve: async (_root, args, ctx) => {
      const id = String(args.id);
      await requireNoteHome(ctx, id);
      await ctx.prisma.planNote.delete({ where: { id } });
      return true;
    },
  })
);
