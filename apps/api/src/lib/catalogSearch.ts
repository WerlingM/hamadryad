import { Prisma } from "@prisma/client";
import type { prisma as prismaClient } from "./prisma";

/** Most IDs a search can match; keeps the follow-up `id IN (...)` query bounded. */
const MAX_MATCHES = 5000;

/**
 * Turn free text into a prefix-matching tsquery ("purple cone" -> "purple:* & cone:*"),
 * so partial words match while typing. Returns null when there is nothing to search for.
 * Only letters and digits survive, so user input can't inject tsquery operators.
 */
export function toPrefixQuery(text: string): string | null {
  const words = text.toLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
  return words.length ? words.map((w) => `${w}:*`).join(" & ") : null;
}

/**
 * IDs of catalog species whose names, native range, or description match the text.
 * The expression must match the GIN index in the catalog_species migration to use it.
 */
export async function searchCatalogIds(prisma: typeof prismaClient, text: string): Promise<string[]> {
  const query = toPrefixQuery(text);
  if (!query) return [];
  const rows = await prisma.$queryRaw<{ id: string }[]>(Prisma.sql`
    SELECT id::text
    FROM catalog_species
    WHERE catalog_species_search_vector("commonName", "scientificName", "nativeRange", "description")
      @@ to_tsquery('english', ${query})
    LIMIT ${MAX_MATCHES}`);
  return rows.map((r) => r.id);
}
