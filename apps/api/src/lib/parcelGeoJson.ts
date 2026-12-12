import { invalid, isObject, toPolygon, type PolygonCoords } from "./geojson";

export interface MultiPolygon {
  type: "MultiPolygon";
  coordinates: PolygonCoords[];
}

const MAX_POSITIONS = 100_000;
const WGS84_CRS = /(CRS84|EPSG:+4326)$/i;

/** Collect polygon coordinate arrays from any GeoJSON object, ignoring non-polygon geometries. */
function collectPolygons(node: unknown, out: unknown[]): void {
  if (!isObject(node)) return;
  switch (node.type) {
    case "FeatureCollection":
      if (Array.isArray(node.features)) node.features.forEach((f) => collectPolygons(f, out));
      return;
    case "Feature":
      collectPolygons(node.geometry, out);
      return;
    case "GeometryCollection":
      if (Array.isArray(node.geometries)) node.geometries.forEach((g) => collectPolygons(g, out));
      return;
    case "Polygon":
      out.push(node.coordinates);
      return;
    case "MultiPolygon":
      if (Array.isArray(node.coordinates)) out.push(...node.coordinates);
      return;
  }
}

/**
 * Turn uploaded GeoJSON text (FeatureCollection, Feature, or geometry) into a single
 * 2D MultiPolygon in WGS 84. Throws BAD_USER_INPUT with a user-facing message.
 */
export function parseParcelGeoJson(text: string): MultiPolygon {
  let doc: unknown;
  try {
    doc = JSON.parse(text);
  } catch {
    invalid("The file is not valid JSON.");
  }

  const crsName = isObject(doc) && isObject(doc.crs) && isObject(doc.crs.properties) ? doc.crs.properties.name : null;
  if (typeof crsName === "string" && !WGS84_CRS.test(crsName)) {
    invalid(`The file uses coordinate system ${crsName}. Export the parcel as WGS 84 (EPSG:4326) GeoJSON.`);
  }

  const raw: unknown[] = [];
  collectPolygons(doc, raw);
  if (raw.length === 0) invalid("No polygon boundary was found in the file.");

  const budget = { used: 0, max: MAX_POSITIONS };
  return { type: "MultiPolygon", coordinates: raw.map((p) => toPolygon(p, budget)) };
}
