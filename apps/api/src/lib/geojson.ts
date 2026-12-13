import { GraphQLError } from "graphql";

export type Position = [number, number];
export type PolygonCoords = Position[][];

export function invalid(message: string): never {
  throw new GraphQLError(message, { extensions: { code: "BAD_USER_INPUT" } });
}

export const isObject = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null;

/** Counts positions across calls so a whole document can be capped. */
export interface PositionBudget {
  used: number;
  max: number;
}

/** Validate one WGS 84 lon/lat position, dropping any Z/M value, and count it against the budget. */
export function toPosition(pos: unknown, budget: PositionBudget): Position {
  if (!Array.isArray(pos) || typeof pos[0] !== "number" || typeof pos[1] !== "number") {
    invalid("The shape contains a malformed coordinate.");
  }
  const [lon, lat] = pos as number[];
  if (!Number.isFinite(lon) || !Number.isFinite(lat) || Math.abs(lon) > 180 || Math.abs(lat) > 90) {
    invalid("Coordinates don't look like longitude/latitude (WGS 84 / EPSG:4326).");
  }
  if (++budget.used > budget.max) invalid(`The shape is too detailed (over ${budget.max.toLocaleString()} points).`);
  return [lon, lat];
}

/**
 * Validate a polygon's rings (WGS 84 lon/lat, at least 3 distinct points), close open
 * rings, and drop any Z/M values so it fits a 2D column.
 */
export function toPolygon(raw: unknown, budget: PositionBudget): PolygonCoords {
  if (!Array.isArray(raw) || raw.length === 0) invalid("A polygon has no rings.");
  return raw.map((ring) => {
    if (!Array.isArray(ring) || ring.length < 3) invalid("A polygon ring needs at least 3 points.");
    const positions = ring.map((pos) => toPosition(pos, budget));
    const [first, last] = [positions[0], positions[positions.length - 1]];
    if (first[0] !== last[0] || first[1] !== last[1]) positions.push([...first]);
    if (positions.length < 4) invalid("A polygon ring needs at least 3 distinct points.");
    return positions;
  });
}
