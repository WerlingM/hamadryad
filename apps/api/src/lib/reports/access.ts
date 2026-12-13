import type { GraphQLContext } from "../../context";
import { CAN_VIEW, requireHomeRole, requireUser } from "../homeAccess";

/** The one home asked for (if the user can view it), or every home the user belongs to. */
export async function reportHomeIds(ctx: GraphQLContext, homeId?: string | null): Promise<string[]> {
  if (homeId) {
    await requireHomeRole(ctx, homeId, CAN_VIEW);
    return [homeId];
  }
  const user = requireUser(ctx);
  const memberships = await ctx.prisma.homeMember.findMany({ where: { userId: user.id }, select: { homeId: true } });
  return memberships.map((m) => m.homeId);
}
