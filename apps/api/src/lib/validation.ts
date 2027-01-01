/**
 * @file Shared input validation.
 */

import { GraphQLError } from "graphql";
import { z } from "zod";

/**
 * Parses input against a schema.
 *
 * @param schema - The zod schema.
 * @param input - Input to check.
 * @returns The parsed input.
 * @throws GraphQLError with code BAD_USER_INPUT, naming the first problem.
 */
export function parseInput<T extends z.ZodType>(schema: T, input: unknown): z.infer<T> {
  const parsed = schema.safeParse(input);
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    const field = issue.path.join(".");
    throw new GraphQLError(field ? `${field}: ${issue.message}` : issue.message, {
      extensions: { code: "BAD_USER_INPUT" },
    });
  }
  return parsed.data;
}

/** An ID. guid() accepts any UUID-shaped value, as PostgreSQL does; uuid() also checks version bits. */
export const uuid = z.guid("Invalid ID");
