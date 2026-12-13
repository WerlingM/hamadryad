import { GraphQLError } from "graphql";
import { uuid } from "./validation";

/** Opaque pagination cursor wrapping a row ID. */
export const encodeCursor = (id: string): string => Buffer.from(`id:${id}`).toString("base64url");

export function decodeCursor(cursor: string): string {
  const decoded = Buffer.from(cursor, "base64url").toString();
  const id = decoded.startsWith("id:") ? decoded.slice(3) : "";
  if (!uuid.safeParse(id).success) {
    throw new GraphQLError("Invalid cursor", { extensions: { code: "BAD_USER_INPUT" } });
  }
  return id;
}
