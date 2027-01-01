/**
 * @file Turns errors into messages that are safe and useful to show people.
 */

import type { GraphQLFormattedError } from "graphql";
import { unwrapResolverError } from "@apollo/server/errors";
import { Prisma } from "@prisma/client";
import { ZodError } from "zod";

const SERVER_ERROR = "Something went wrong on the server. Try again, and if it keeps happening, check the API logs.";

/**
 * Builds an error without internal details.
 *
 * @param formatted - The error as Apollo formatted it.
 * @param message - Message to show.
 * @param code - Error code for the client.
 * @returns The clean error.
 */
function clean(formatted: GraphQLFormattedError, message: string, code: string): GraphQLFormattedError {
  return { message, locations: formatted.locations, path: formatted.path, extensions: { code } };
}

/**
 * Explains a database error.
 *
 * @param err - The Prisma error.
 * @returns A client-facing message and code, or null to treat it as a server fault.
 */
function prismaError(err: Prisma.PrismaClientKnownRequestError): [string, string] | null {
  switch (err.code) {
    case "P2002": {
      const target = err.meta?.target;
      const names = Array.isArray(target) ? target.map(String) : typeof target === "string" ? [target] : ["value"];
      // scientificName → scientific name
      const field = names.map((n) => n.replace(/([a-z])([A-Z])/g, "$1 $2").toLowerCase()).join(" and ");
      return [`That ${field} is already in use.`, "BAD_USER_INPUT"];
    }
    case "P2025":
      return ["Not found. It may have been deleted.", "NOT_FOUND"];
    case "P2003":
      return ["That refers to something that no longer exists.", "BAD_USER_INPUT"];
    case "P2023":
      return ["Invalid ID.", "BAD_USER_INPUT"];
    default:
      return null;
  }
}

/**
 * Apollo formatError: maps database and validation errors to plain GraphQL errors, and in
 * production hides the details of anything unexpected (logging it instead).
 *
 * @param isDev - Whether to keep the details of unexpected errors.
 * @returns The formatError function.
 */
export function formatGraphQLError(isDev: boolean) {
  return (formatted: GraphQLFormattedError, error: unknown): GraphQLFormattedError => {
    const original = unwrapResolverError(error);

    if (original instanceof Prisma.PrismaClientKnownRequestError) {
      const known = prismaError(original);
      if (known) return clean(formatted, ...known);
    }
    if (original instanceof ZodError) {
      const issue = original.issues[0];
      const field = issue?.path.join(".");
      return clean(formatted, field ? `${field}: ${issue.message}` : (issue?.message ?? "Invalid input."), "BAD_USER_INPUT");
    }

    const code = formatted.extensions?.code;
    if (code === "INTERNAL_SERVER_ERROR") {
      console.error("GraphQL error:", original);
      if (!isDev) return clean(formatted, SERVER_ERROR, "INTERNAL_SERVER_ERROR");
    }
    return formatted;
  };
}
