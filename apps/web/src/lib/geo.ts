export type Bounds = [[number, number], [number, number]];

/** Bounding box [[west, south], [east, north]] of any GeoJSON geometry, or null if it has no coordinates. */
export function geometryBounds(geometry: unknown): Bounds | null {
  let west = Infinity, south = Infinity, east = -Infinity, north = -Infinity;

  const visit = (node: unknown): void => {
    if (!Array.isArray(node)) return;
    if (typeof node[0] === "number" && typeof node[1] === "number") {
      west = Math.min(west, node[0]);
      east = Math.max(east, node[0]);
      south = Math.min(south, node[1]);
      north = Math.max(north, node[1]);
      return;
    }
    node.forEach(visit);
  };

  if (geometry && typeof geometry === "object" && "coordinates" in geometry) {
    visit((geometry as { coordinates: unknown }).coordinates);
  }
  return west === Infinity ? null : [[west, south], [east, north]];
}

/**
 * SVG path data for a Polygon or MultiPolygon, fitted into a `size` x `size` box with `pad` margin.
 * Longitude is scaled by cos(latitude) so the shape keeps its real proportions. Null if there's nothing to draw.
 */
export function geometryToSvgPath(geometry: unknown, size: number, pad = 0): string | null {
  const bounds = geometryBounds(geometry);
  if (!bounds) return null;
  const [[west, south], [east, north]] = bounds;
  const xScale = Math.cos((((south + north) / 2) * Math.PI) / 180);
  const width = (east - west) * xScale;
  const height = north - south;
  const scale = (size - pad * 2) / Math.max(width, height, Number.EPSILON);
  const offsetX = (size - width * scale) / 2;
  const offsetY = (size - height * scale) / 2;

  const rings: number[][][] = [];
  const collect = (node: unknown, depth: number): void => {
    if (!Array.isArray(node)) return;
    if (depth === 0) rings.push(node as number[][]);
    else node.forEach((child) => collect(child, depth - 1));
  };
  const { type, coordinates } = geometry as { type?: string; coordinates?: unknown };
  if (type === "Polygon") collect(coordinates, 1);
  else if (type === "MultiPolygon") collect(coordinates, 2);
  if (!rings.length) return null;

  const point = ([lon, lat]: number[]) =>
    `${(offsetX + (lon - west) * xScale * scale).toFixed(1)} ${(offsetY + (north - lat) * scale).toFixed(1)}`;
  return rings.map((ring) => `M${ring.map(point).join("L")}Z`).join("");
}
