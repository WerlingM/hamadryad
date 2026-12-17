import type { PlacedPlantingFragment, PlanNoteFieldsFragment } from "../../gql/graphql";
import { localProjection, spreadMeters, type LngLat } from "../plantLayout";
import type { SiteFeature } from "../siteFeatures";
import { boundsOf, padBounds, type Bounds } from "./sheetLayout";

/** Plan coordinates: meters east and north of the property's center. */
export type XY = [number, number];

export interface PlanBed {
  id: string;
  name: string;
  yardId: string;
  rings: XY[][];
}

export interface PlanPlant {
  key: string;
  bedId: string;
  yardId: string;
  species: PlacedPlantingFragment["species"];
  at: XY;
  spreadM: number;
}

export interface PlanSite {
  id: string;
  properties: SiteFeature["properties"];
  geometry: SiteFeature["geometry"]["type"];
  /** Rings for areas, one line for lines, one position for points. */
  coords: XY[][];
}

export interface PlanNote {
  id: string;
  text: string;
  anchor: XY;
  label: XY;
}

export interface PlanModel {
  toMeters: (p: LngLat) => XY;
  toLngLat: (p: XY) => LngLat;
  lot: XY[][];
  site: PlanSite[];
  beds: PlanBed[];
  plants: PlanPlant[];
  notes: PlanNote[];
}

/** What a sheet covers: the whole property, one yard, or one bed. */
export type PlanScope = { kind: "home" } | { kind: "yard"; id: string } | { kind: "bed"; id: string };

interface HomeInput {
  parcelGeoJson?: unknown;
  yards: { id: string; beds: { id: string; name: string; geometry?: unknown; plantings: PlacedPlantingFragment[] }[] }[];
  site: SiteFeature[];
  notes: PlanNoteFieldsFragment[];
}

const polygonRings = (geometry: unknown): LngLat[][] => {
  const g = geometry as GeoJSON.Polygon | GeoJSON.MultiPolygon | null | undefined;
  if (g?.type === "Polygon") return g.coordinates as LngLat[][];
  if (g?.type === "MultiPolygon") return g.coordinates.flat() as LngLat[][];
  return [];
};

function siteCoords(geometry: SiteFeature["geometry"]): LngLat[][] {
  if (geometry.type === "Polygon") return geometry.coordinates as LngLat[][];
  if (geometry.type === "LineString") return [geometry.coordinates as LngLat[]];
  return [[geometry.coordinates as LngLat]];
}

/** Everything a plan sheet draws, projected to flat meters around the property's center. */
export function planModel(home: HomeInput): PlanModel {
  const lotRings = polygonRings(home.parcelGeoJson);
  const beds = home.yards.flatMap((yard) => yard.beds.map((bed) => ({ bed, yardId: yard.id })));
  const all: LngLat[] = [
    ...lotRings.flat(),
    ...beds.flatMap(({ bed }) => polygonRings(bed.geometry).flat()),
    ...home.site.flatMap((f) => siteCoords(f.geometry).flat()),
  ];
  const lngs = all.map((p) => p[0]);
  const lats = all.map((p) => p[1]);
  const center: LngLat = all.length ? [(Math.min(...lngs) + Math.max(...lngs)) / 2, (Math.min(...lats) + Math.max(...lats)) / 2] : [0, 0];
  const { toMeters, toLngLat } = localProjection(center);
  const project = (rings: LngLat[][]) => rings.map((ring) => ring.map(toMeters));

  return {
    toMeters,
    toLngLat,
    lot: project(lotRings),
    site: home.site.map((f) => ({ id: f.id, properties: f.properties, geometry: f.geometry.type, coords: project(siteCoords(f.geometry)) })),
    beds: beds.map(({ bed, yardId }) => ({ id: bed.id, name: bed.name, yardId, rings: project(polygonRings(bed.geometry)) })),
    plants: beds.flatMap(({ bed, yardId }) =>
      bed.plantings
        .filter((p) => p.status !== "REMOVED" && Array.isArray(p.positions))
        .flatMap((p) =>
          (p.positions as LngLat[]).map((pos, i) => ({
            key: `${p.id}:${i}`,
            bedId: bed.id,
            yardId,
            species: p.species,
            at: toMeters(pos),
            spreadM: spreadMeters(p.species),
          }))
        )
    ),
    notes: home.notes.map((n) => ({ id: n.id, text: n.text, anchor: toMeters(n.anchor as LngLat), label: toMeters(n.label as LngLat) })),
  };
}

/** Plant canopies as their four extreme points, so bounds include the whole plant. */
const canopyPoints = (plants: PlanPlant[]): XY[] =>
  plants.flatMap(({ at: [x, y], spreadM }) => {
    const r = spreadM / 2;
    return [[x - r, y - r], [x + r, y + r]] as XY[];
  });

/** The ground a sheet should show: the scope's beds and plants with a margin, or everything for the whole property. */
export function scopeBounds(model: PlanModel, scope: PlanScope): Bounds | null {
  if (scope.kind === "home") {
    const points = [...model.lot.flat(), ...model.site.flatMap((f) => f.coords.flat()), ...model.beds.flatMap((b) => b.rings.flat()), ...canopyPoints(model.plants)];
    const b = boundsOf(points);
    return b && padBounds(b, 1);
  }
  const inScope = (item: { bedId?: string; id?: string; yardId: string }) => (scope.kind === "yard" ? item.yardId === scope.id : (item.bedId ?? item.id) === scope.id);
  const beds = model.beds.filter((b) => inScope(b));
  const b = boundsOf([...beds.flatMap((bed) => bed.rings.flat()), ...canopyPoints(model.plants.filter((p) => inScope(p)))]);
  return b && padBounds(b, scope.kind === "bed" ? 1.5 : 3);
}

/** Whether a point falls inside some bounds. */
export const within = ([x, y]: XY, [x0, y0, x1, y1]: Bounds) => x >= x0 && x <= x1 && y >= y0 && y <= y1;
