import { GraphQLError } from "graphql";
import { Prisma, type PrismaClient } from "@prisma/client";
import { invalid, isObject, toPolygon, toPosition, type PositionBudget } from "./geojson";

/**
 * Shared by the home's drawn layers (irrigation sketch, site features): each is one GeoJSON
 * FeatureCollection of points, lines and areas, replaced wholesale on save.
 */

export type LayerGeometry =
  | { type: "Point"; coordinates: [number, number] }
  | { type: "LineString"; coordinates: [number, number][] }
  | { type: "Polygon"; coordinates: [number, number][][] };

export interface LayerFeatureCollection<P> {
  type: "FeatureCollection";
  features: { type: "Feature"; id: string; geometry: LayerGeometry; properties: P }[];
}

export interface LayerRules<P> {
  /** What one feature is called in messages, e.g. "irrigation item". */
  noun: string;
  maxFeatures: number;
  maxPositions: number;
  /** Keep only the known properties, so client drawing state never reaches the database. */
  toProperties: (raw: Record<string, unknown>, geometry: LayerGeometry) => P;
}

export const MAX_LABEL = 100;

/** A trimmed label up to MAX_LABEL characters, or null. */
export const toLabel = (raw: unknown): string | null => (typeof raw === "string" ? raw.trim().slice(0, MAX_LABEL) || null : null);

function toGeometry(raw: unknown, noun: string, budget: PositionBudget): LayerGeometry {
  if (!isObject(raw)) invalid(`Each ${noun} needs a geometry.`);
  switch (raw.type) {
    case "Point":
      return { type: "Point", coordinates: toPosition(raw.coordinates, budget) };
    case "LineString": {
      if (!Array.isArray(raw.coordinates) || raw.coordinates.length < 2) invalid("A line needs at least 2 points.");
      return { type: "LineString", coordinates: raw.coordinates.map((p) => toPosition(p, budget)) };
    }
    case "Polygon":
      return { type: "Polygon", coordinates: toPolygon(raw.coordinates, budget) };
    default:
      return invalid(`Each ${noun} must be a point, line, or area.`);
  }
}

/** Validate and normalize a whole layer: unique ids, valid geometry, size caps, known properties. */
export function parseFeatureLayer<P>(raw: unknown, rules: LayerRules<P>): LayerFeatureCollection<P> {
  const { noun } = rules;
  if (!isObject(raw) || raw.type !== "FeatureCollection" || !Array.isArray(raw.features)) {
    invalid("The layer must be a GeoJSON FeatureCollection.");
  }
  if (raw.features.length > rules.maxFeatures) invalid(`A layer can hold up to ${rules.maxFeatures} items.`);

  const budget: PositionBudget = { used: 0, max: rules.maxPositions };
  const ids = new Set<string>();
  const features = raw.features.map((feature) => {
    if (!isObject(feature) || feature.type !== "Feature") invalid(`Every ${noun} must be a GeoJSON Feature.`);
    const id = typeof feature.id === "string" || typeof feature.id === "number" ? String(feature.id).slice(0, 64) : "";
    if (!id || ids.has(id)) invalid(`Every ${noun} needs a unique id.`);
    ids.add(id);
    const geometry = toGeometry(feature.geometry, noun, budget);
    const properties = rules.toProperties(isObject(feature.properties) ? feature.properties : {}, geometry);
    return { type: "Feature" as const, id, geometry, properties };
  });
  return { type: "FeatureCollection", features };
}

const conflict = (what: string) =>
  new GraphQLError(`Someone else saved this home's ${what} after you started editing. Reload to see their changes, then make yours again.`, {
    extensions: { code: "CONFLICT" },
  });

const sameTime = (a: Date | null, b: Date | null) => (a?.getTime() ?? null) === (b?.getTime() ?? null);

/** The one-row-per-home table a layer lives in. */
export interface LayerTable {
  findUnique(args: { where: { homeId: string }; select: { updatedAt: true } }): Promise<{ updatedAt: Date } | null>;
  create(args: { data: { homeId: string; featureCollection: Prisma.InputJsonValue; updatedById: string } }): Promise<unknown>;
  updateMany(args: {
    where: { homeId: string; updatedAt: Date };
    data: { featureCollection: Prisma.InputJsonValue; updatedById: string };
  }): Promise<{ count: number }>;
}

type Tx = Prisma.TransactionClient;

/**
 * Replace a home's layer if it hasn't changed since `base` (the updatedAt the editor loaded, or
 * null when there was none). Throws CONFLICT otherwise, so one save never silently overwrites another.
 */
export async function saveFeatureLayer(
  prisma: PrismaClient,
  table: (tx: Tx) => LayerTable,
  args: { homeId: string; featureCollection: Prisma.InputJsonValue; base: Date | null; updatedById: string; what: string }
): Promise<void> {
  const { homeId, featureCollection, base, updatedById, what } = args;
  try {
    await prisma.$transaction(async (tx) => {
      const rows = table(tx);
      const current = await rows.findUnique({ where: { homeId }, select: { updatedAt: true } });
      if (!sameTime(current?.updatedAt ?? null, base)) throw conflict(what);
      if (!current) {
        await rows.create({ data: { homeId, featureCollection, updatedById } });
        return;
      }
      // Conditional on the version just checked, in case another save lands in between.
      const { count } = await rows.updateMany({ where: { homeId, updatedAt: current.updatedAt }, data: { featureCollection, updatedById } });
      if (count === 0) throw conflict(what);
    });
  } catch (err) {
    // Two first-ever saves racing: the loser hits the unique homeId.
    if (err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002") throw conflict(what);
    throw err;
  }
}
