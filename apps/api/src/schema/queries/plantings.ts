import { GraphQLError } from "graphql";
import { builder } from "../builder";
import { CAN_VIEW, requirePlantingRole } from "../../lib/homeAccess";

builder.queryField("planting", (t) =>
  t.prismaField({
    type: "Planting",
    nullable: true,
    authScopes: { authenticated: true },
    args: { id: t.arg.id({ required: true }) },
    resolve: async (query, _root, { id }, ctx) => {
      try {
        await requirePlantingRole(ctx, String(id), CAN_VIEW);
      } catch (err) {
        if (err instanceof GraphQLError && err.extensions.code === "NOT_FOUND") return null;
        throw err;
      }
      return ctx.prisma.planting.findUnique({ ...query, where: { id: String(id) } });
    },
  })
);
