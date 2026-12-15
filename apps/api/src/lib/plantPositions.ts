import { GraphQLError } from "graphql";
import { Prisma } from "@prisma/client";
import { invalid, toPosition, type Position, type PositionBudget } from "./geojson";
import { uuid } from "./validation";

/** Most plants one planting or one bed can place; a dense groundcover drift stays well under this. */
export const MAX_PER_PLANTING = 1_000;
export const MAX_PER_BED = 3_000;
/** How far outside its bed a plant may stand, in meters, to allow for drawing and rounding. */
const BED_TOLERANCE_M = 0.5;

export interface PlantingPositions {
  plantingId: string;
  positions: Position[];
}

/** Validate the layout input: each planting once, each position a lon/lat pair, within the caps. */
export function parseLayout(raw: { plantingId: string | number; positions?: unknown }[]): PlantingPositions[] {
  const seen = new Set<string>();
  const bed: PositionBudget = { used: 0, max: MAX_PER_BED };
  return raw.map(({ plantingId, positions }) => {
    const id = String(plantingId);
    if (!uuid.safeParse(id).success) invalid("Every planting must belong to this bed.");
    if (seen.has(id)) invalid("A planting is listed twice.");
    seen.add(id);
    if (!Array.isArray(positions)) invalid("positions must be a list of [longitude, latitude] pairs.");
    if (positions.length > MAX_PER_PLANTING) invalid(`One planting can place at most ${MAX_PER_PLANTING} plants.`);
    // Round to 7 decimals (about 1 cm), which also keeps stored values stable across saves.
    const round = (n: number) => Math.round(n * 1e7) / 1e7;
    return { plantingId: id, positions: positions.map((p) => toPosition(p, bed).map(round) as Position) };
  });
}

const multiPoint = (positions: Position[]) => JSON.stringify({ type: "MultiPoint", coordinates: positions });

/** Reject plants placed outside the bed (beyond a small tolerance), or any placement in a bed with no outline. */
export async function requireInsideBed(tx: Prisma.TransactionClient, bedId: string, layout: PlantingPositions[]) {
  const all = layout.flatMap((l) => l.positions);
  if (!all.length) return;
  const [row] = await tx.$queryRaw<{ hasOutline: boolean; outside: number }[]>`
    SELECT b.geometry IS NOT NULL AS "hasOutline",
           (SELECT count(*)::int
              FROM ST_Dump(ST_SetSRID(ST_GeomFromGeoJSON(${multiPoint(all)}), 4326)) AS p
             WHERE NOT ST_DWithin(b.geometry::geography, p.geom::geography, ${BED_TOLERANCE_M})) AS outside
    FROM beds b WHERE b.id = ${bedId}::uuid`;
  if (!row?.hasOutline) invalid("Draw the bed's outline before placing plants in it.");
  if (row.outside > 0) invalid(`${row.outside} plant${row.outside === 1 ? " is" : "s are"} outside the bed. Move ${row.outside === 1 ? "it" : "them"} inside its outline.`);
}

/**
 * Store each planting's positions, replacing what was there. A planting with plants placed gets
 * its quantity set to their count; clearing its positions leaves the quantity as it was.
 */
export async function savePositions(tx: Prisma.TransactionClient, layout: PlantingPositions[]) {
  for (const { plantingId, positions } of layout) {
    if (positions.length) {
      await tx.$executeRaw`
        UPDATE plantings
        SET positions = ST_SetSRID(ST_GeomFromGeoJSON(${multiPoint(positions)}), 4326), quantity = ${positions.length}, "updatedAt" = now()
        WHERE id = ${plantingId}::uuid`;
    } else {
      await tx.$executeRaw`UPDATE plantings SET positions = NULL, "updatedAt" = now() WHERE id = ${plantingId}::uuid AND positions IS NOT NULL`;
    }
  }
}

/** How many plants a planting has placed (0 when none). */
export async function placedCount(db: Prisma.TransactionClient, plantingId: string): Promise<number> {
  const [row] = await db.$queryRaw<{ n: number }[]>`
    SELECT COALESCE(ST_NumGeometries(positions), 0)::int AS n FROM plantings WHERE id = ${plantingId}::uuid`;
  return row?.n ?? 0;
}

export const layoutConflict = () =>
  new GraphQLError(
    "Someone else saved this bed's plant layout after you started arranging. Reload to see their changes, then make yours again.",
    { extensions: { code: "CONFLICT" } }
  );
