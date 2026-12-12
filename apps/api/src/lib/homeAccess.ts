import { GraphQLError } from "graphql";
import type { MemberRole } from "@prisma/client";
import type { GraphQLContext } from "../context";
import { uuid } from "./validation";

export const CAN_VIEW: MemberRole[] = ["OWNER", "EDITOR", "VIEWER"];
export const CAN_EDIT: MemberRole[] = ["OWNER", "EDITOR"];
export const OWNER_ONLY: MemberRole[] = ["OWNER"];

type AuthedUser = NonNullable<GraphQLContext["user"]>;

export function requireUser(ctx: GraphQLContext): AuthedUser {
  if (!ctx.user) {
    throw new GraphQLError("Not authenticated", { extensions: { code: "UNAUTHENTICATED" } });
  }
  return ctx.user;
}

function notFound(what: string): GraphQLError {
  return new GraphQLError(`${what} not found`, { extensions: { code: "NOT_FOUND" } });
}

/**
 * Ensure the current user is a member of the home with one of the allowed roles.
 * Non-members get NOT_FOUND so home IDs are not leaked.
 */
export async function requireHomeRole(
  ctx: GraphQLContext,
  homeId: string,
  allowed: MemberRole[]
): Promise<void> {
  const user = requireUser(ctx);
  if (!uuid.safeParse(homeId).success) throw notFound("Home");

  const member = await ctx.prisma.homeMember.findUnique({
    where: { homeId_userId: { homeId, userId: user.id } },
    select: { role: true },
  });
  if (!member) throw notFound("Home");
  if (!allowed.includes(member.role)) {
    throw new GraphQLError("You do not have permission to do that", {
      extensions: { code: "FORBIDDEN" },
    });
  }
}

/**
 * Check the user's role on the home that owns some child record (yard, bed, ...).
 * Missing records and records in homes the user can't see both report NOT_FOUND.
 */
async function requireChildRole(
  ctx: GraphQLContext,
  what: string,
  id: string,
  allowed: MemberRole[],
  findHomeId: (id: string) => Promise<string | null>
): Promise<string> {
  requireUser(ctx);
  if (!uuid.safeParse(id).success) throw notFound(what);

  const homeId = await findHomeId(id);
  if (!homeId) throw notFound(what);

  try {
    await requireHomeRole(ctx, homeId, allowed);
  } catch (err) {
    if (err instanceof GraphQLError && err.extensions.code === "NOT_FOUND") throw notFound(what);
    throw err;
  }
  return homeId;
}

/** Check the user's role on a yard's home. Returns the home ID. */
export function requireYardRole(ctx: GraphQLContext, yardId: string, allowed: MemberRole[]): Promise<string> {
  return requireChildRole(ctx, "Yard", yardId, allowed, async (id) => {
    const yard = await ctx.prisma.yard.findUnique({ where: { id }, select: { homeId: true } });
    return yard?.homeId ?? null;
  });
}

/** Check the user's role on a bed's home. Returns the home ID. */
export function requireBedRole(ctx: GraphQLContext, bedId: string, allowed: MemberRole[]): Promise<string> {
  return requireChildRole(ctx, "Bed", bedId, allowed, async (id) => {
    const bed = await ctx.prisma.bed.findUnique({ where: { id }, select: { yard: { select: { homeId: true } } } });
    return bed?.yard.homeId ?? null;
  });
}
