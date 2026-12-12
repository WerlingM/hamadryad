import type { Prisma } from "@prisma/client";
import { invalid, isObject, toPolygon, type PolygonCoords } from "./geojson";

export interface Polygon {
  type: "Polygon";
  coordinates: PolygonCoords;
}

const MAX_POSITIONS = 5_000;

/** Accept a GeoJSON Polygon geometry (or a Feature wrapping one) drawn on the map. */
export function parseBedPolygon(raw: unknown): Polygon {
  const geometry = isObject(raw) && raw.type === "Feature" ? raw.geometry : raw;
  if (!isObject(geometry) || geometry.type !== "Polygon") invalid("A bed outline must be a GeoJSON Polygon.");
  return { type: "Polygon", coordinates: toPolygon(geometry.coordinates, { used: 0, max: MAX_POSITIONS }) };
}

/**
 * Store a bed's outline. Rejects shapes PostGIS considers invalid (e.g. edges that
 * cross each other) rather than silently repairing them into something unexpected.
 */
export async function saveBedGeometry(tx: Prisma.TransactionClient, bedId: string, polygon: Polygon) {
  const updated = await tx.$executeRaw`
    UPDATE beds b
    SET geometry = g.geom, "updatedAt" = now()
    FROM (SELECT ST_SetSRID(ST_GeomFromGeoJSON(${JSON.stringify(polygon)}), 4326) AS geom) g
    WHERE b.id = ${bedId}::uuid AND ST_IsValid(g.geom)`;
  if (updated === 0) invalid("The bed outline crosses over itself. Redraw it without overlapping edges.");
}
