/**
 * @file Builds the context each GraphQL request runs with: who is asking, and the data loaders.
 */

import type { Request, Response } from "express";
import { prisma } from "./lib/prisma";
import { userForRequest } from "./lib/auth/users";
import { createLoaders, type Loaders } from "./lib/loaders";

export interface GraphQLContext {
  req: Request;
  res: Response;
  user: {
    id: string;
    email: string;
    displayName: string;
  } | null;
  prisma: typeof prisma;
  loaders: Loaders;
}

/**
 * Creates the context for one request.
 *
 * @param http - The Express request and response.
 * @returns The context; `user` is null unless the request has a valid access token.
 */
export async function createContext({
  req,
  res,
}: {
  req: Request;
  res: Response;
}): Promise<GraphQLContext> {
  const user = await userForRequest(prisma, req.headers.authorization);
  return { req, res, user, prisma, loaders: createLoaders(prisma) };
}
