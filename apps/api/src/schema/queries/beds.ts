import { GraphQLError } from "graphql";
import { builder } from "../builder";
import { CAN_VIEW, requireBedRole } from "../../lib/homeAccess";

builder.queryField("bed", (t) =>
  t.prismaField({
    type: "Bed",
    nullable: true,
    authScopes: { authenticated: true },
    args: { id: t.arg.id({ required: true }) },
    resolve: async (query, _root, { id }, ctx) => {
      try {
        await requireBedRole(ctx, String(id), CAN_VIEW);
      } catch (err) {
        if (err instanceof GraphQLError && err.extensions.code === "NOT_FOUND") return null;
        throw err;
      }
      return ctx.prisma.bed.findUnique({ ...query, where: { id: String(id) } });
    },
  })
);
