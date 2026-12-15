import type { PlantForm } from "../gql/graphql";
import { DEFAULT_SPREAD_CM } from "./plantAppearance";

export type LngLat = [number, number];
type Ring = LngLat[];

/** A plant's mature width in meters, from the catalog or a typical value for its form. */
export function spreadMeters(species: { matureSpreadCm?: number | null; form?: PlantForm | null }): number {
  return (species.matureSpreadCm ?? DEFAULT_SPREAD_CM[species.form ?? "PERENNIAL"]) / 100;
}

const M_PER_DEG_LAT = 111_320;

/** Round to 7 decimals (about 1 cm), as the API stores positions; Terra Draw also rejects overly precise coordinates. */
export const roundPosition = ([lng, lat]: LngLat): LngLat => [Math.round(lng * 1e7) / 1e7, Math.round(lat * 1e7) / 1e7];

/** Flat x/y in meters around an origin: accurate to well under 1% across a yard. */
export function localProjection([lng0, lat0]: LngLat) {
  const mPerDegLng = M_PER_DEG_LAT * Math.cos((lat0 * Math.PI) / 180);
  return {
    toMeters: ([lng, lat]: LngLat): [number, number] => [(lng - lng0) * mPerDegLng, (lat - lat0) * M_PER_DEG_LAT],
    toLngLat: ([x, y]: [number, number]): LngLat => roundPosition([lng0 + x / mPerDegLng, lat0 + y / M_PER_DEG_LAT]),
  };
}

/** Ray casting on one ring. */
function inRing([x, y]: LngLat, ring: Ring): boolean {
  let inside = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i++) {
    const [xi, yi] = ring[i];
    const [xj, yj] = ring[j];
    if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

/** Inside the outer ring and outside any holes. */
export function inPolygon(point: LngLat, polygon: GeoJSON.Polygon): boolean {
  const [outer, ...holes] = polygon.coordinates as Ring[];
  return inRing(point, outer) && !holes.some((hole) => inRing(point, hole));
}

/**
 * Plant positions filling `area` (clipped to `bed`) on a staggered grid, `spacingM` apart: each
 * plant has six neighbors at the same distance, the way a drift is planted. The grid is centered
 * on the area so small areas still get plants.
 */
export function fillPositions(area: GeoJSON.Polygon, bed: GeoJSON.Polygon, spacingM: number, max = 1000): LngLat[] {
  const ring = area.coordinates[0] as Ring;
  const lngs = ring.map((p) => p[0]);
  const lats = ring.map((p) => p[1]);
  const center: LngLat = [(Math.min(...lngs) + Math.max(...lngs)) / 2, (Math.min(...lats) + Math.max(...lats)) / 2];
  const { toMeters, toLngLat } = localProjection(center);
  const xs = ring.map((p) => toMeters(p)[0]);
  const ys = ring.map((p) => toMeters(p)[1]);
  const rowStep = (spacingM * Math.sqrt(3)) / 2;
  const [x0, x1, y0, y1] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)];

  const out: LngLat[] = [];
  for (let row = Math.floor(y0 / rowStep); row * rowStep <= y1; row++) {
    const offset = Math.abs(row) % 2 ? spacingM / 2 : 0;
    for (let col = Math.floor((x0 - offset) / spacingM); col * spacingM + offset <= x1; col++) {
      const p = toLngLat([col * spacingM + offset, row * rowStep]);
      if (inPolygon(p, area) && inPolygon(p, bed)) out.push(p);
      if (out.length >= max) return out;
    }
  }
  return out;
}
