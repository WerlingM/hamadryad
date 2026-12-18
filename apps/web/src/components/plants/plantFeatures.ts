import type { ExpressionSpecification } from "maplibre-gl";
import type { PlacedPlantingFragment } from "../../gql/graphql";
import { inPolygon, spreadMeters, type LngLat } from "../../lib/plantLayout";
import { resolveSymbol, type ResolvedSymbol } from "../../lib/plantSymbol";
import type { PlacedPlant } from "../../stores/layoutStore";
import { canopyImageId, patternImageId } from "./plantImages";

/** A planting's saved positions, as stored ([[lng, lat], …]). */
export const savedPositions = (planting: { positions: unknown }): LngLat[] =>
  Array.isArray(planting.positions) ? (planting.positions as LngLat[]) : [];

export const plantName = (planting: Pick<PlacedPlantingFragment, "nickname" | "species">) => planting.nickname ?? planting.species.commonName;

/**
 * Map features for placed plants, each carrying what the plant layers paint with. `outline`
 * flags plants outside it (only while arranging a bed). Bigger plants come first so smaller
 * ones are drawn over them.
 */
export function plantFeatures(
  plantings: PlacedPlantingFragment[],
  plants: PlacedPlant[],
  outline: GeoJSON.Polygon | null,
  onSymbol: (symbol: ResolvedSymbol) => void
): GeoJSON.FeatureCollection<GeoJSON.Point> {
  const byId = new Map(plantings.map((p) => [p.id, p]));
  const features = plants.flatMap(({ id, plantingId, position }) => {
    const planting = byId.get(plantingId);
    if (!planting || planting.status === "REMOVED") return [];
    const symbol = resolveSymbol(planting.species);
    onSymbol(symbol);
    const planned = planting.status === "PLANNED";
    return [
      {
        type: "Feature" as const,
        id,
        geometry: { type: "Point" as const, coordinates: position },
        properties: {
          id,
          plantingId,
          name: planned ? `${plantName(planting)} (planned)` : plantName(planting),
          spreadM: spreadMeters(planting.species),
          tree: symbol.form === "TREE",
          fill: symbol.fill,
          stroke: symbol.stroke,
          // Planned plants are drawn faded.
          planned,
          opacity: symbol.fillOpacity * (planned ? 0.5 : 1),
          pattern: patternImageId(symbol),
          canopy: canopyImageId(symbol),
          outside: outline ? !inPolygon(position, outline) : false,
        },
      },
    ];
  });
  features.sort((a, b) => b.properties.spreadM - a.properties.spreadM);
  return { type: "FeatureCollection", features };
}

/** Saved plants of some plantings, as layout entries with stable ids. */
export const savedPlants = (plantings: PlacedPlantingFragment[]): PlacedPlant[] =>
  plantings.flatMap((p) => savedPositions(p).map((position, i) => ({ id: `${p.id}:${i}`, plantingId: p.id, position })));

const EARTH_CIRCUMFERENCE_M = 40_075_016.686;
const TILE_PX = 512;

/**
 * A length in meters (`meters`, a per-feature expression) as CSS pixels at the current zoom,
 * times `factor`. Pixels per meter double each zoom level, so two stops with exponential base 2
 * are exact. `lat` is the map's latitude, fixed for a yard.
 */
export function metersToPixels(meters: ExpressionSpecification, lat: number, factor = 1, addPx = 0): ExpressionSpecification {
  const pxPerMeter = (zoom: number) => (TILE_PX * 2 ** zoom) / (EARTH_CIRCUMFERENCE_M * Math.cos((lat * Math.PI) / 180));
  // A ["zoom"] interpolation can't be nested in arithmetic, so a fixed pixel margin goes
  // into each stop; base-2 interpolation keeps it exactly addPx at every zoom between.
  const stop = (zoom: number): ExpressionSpecification => ["+", ["*", meters, pxPerMeter(zoom) * factor], addPx];
  return ["interpolate", ["exponential", 2], ["zoom"], 0, stop(0), 24, stop(24)];
}

/** As metersToPixels, capped at `maxPx` then divided by it: an icon-size that grows with the plant up to a limit. */
export function cappedIconSize(meters: ExpressionSpecification, lat: number, maxPx: number): ExpressionSpecification {
  const stops: (number | ExpressionSpecification)[] = [];
  for (let zoom = 12; zoom <= 24; zoom++) {
    const pxPerMeter = (TILE_PX * 2 ** zoom) / (EARTH_CIRCUMFERENCE_M * Math.cos((lat * Math.PI) / 180));
    stops.push(zoom, ["/", ["min", ["*", meters, pxPerMeter], maxPx], maxPx]);
  }
  return ["interpolate", ["exponential", 2], ["zoom"], ...stops] as unknown as ExpressionSpecification;
}
