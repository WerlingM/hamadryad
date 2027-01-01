/**
 * @file Connects Cognito sign-ins to the app's own users.
 */

import type { PrismaClient, User } from "@prisma/client";
import type { Identity } from "./tokens";
import { verifyAccessToken } from "./tokens";

/** The sign-in was genuine, but can't be matched to a user of the app. */
export class AccountProblem extends Error {}

/**
 * Finds or creates the user for a sign-in. The first time, someone who already has a user with the
 * same email address is linked to it. That requires a verified address, or anyone who could claim
 * it in Cognito would get the account.
 *
 * @param prisma - Database client.
 * @param identity - Who signed in.
 * @returns The user.
 * @throws AccountProblem if the address isn't verified or belongs to a different sign-in.
 */
export async function userForSignIn(prisma: PrismaClient, identity: Identity): Promise<User> {
  const { cognitoId, email, emailVerified, name } = identity;
  const linked = await prisma.user.findUnique({ where: { cognitoId } });
  if (linked && linked.email.toLowerCase() === email) return linked;
  if (!emailVerified) {
    // A changed address waits until it's confirmed; meanwhile the person keeps their account.
    if (linked) return linked;
    throw new AccountProblem("The email address isn't verified");
  }

  const holder = await prisma.user.findFirst({ where: { email: { equals: email, mode: "insensitive" } } });
  if (linked) {
    if (holder) throw new AccountProblem("The new email address belongs to another user");
    return prisma.user.update({ where: { id: linked.id }, data: { email } });
  }
  if (holder?.cognitoId) throw new AccountProblem("The email address is linked to a different sign-in");
  if (holder) return prisma.user.update({ where: { id: holder.id }, data: { cognitoId } });
  return prisma.user.create({ data: { cognitoId, email, displayName: name ?? email.split("@")[0] } });
}

/**
 * Finds the user making a request from its access token.
 *
 * @param prisma - Database client.
 * @param authorization - The request's Authorization header.
 * @returns The user, or null without a valid token.
 */
export async function userForRequest(prisma: PrismaClient, authorization: string | undefined): Promise<User | null> {
  if (!authorization?.startsWith("Bearer ")) return null;
  let cognitoId: string;
  try {
    cognitoId = await verifyAccessToken(authorization.slice("Bearer ".length));
  } catch {
    return null;
  }
  return prisma.user.findUnique({ where: { cognitoId } });
}
