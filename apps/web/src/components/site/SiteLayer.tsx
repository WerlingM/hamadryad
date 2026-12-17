import { useEffect, useMemo } from "react";
import type { ExpressionSpecification, GeoJSONSource, LayerSpecification, MapLayerMouseEvent } from "maplibre-gl";
import { maplibregl } from "../map/maplibre";
import { useMap } from "../map/MapContext";
import { EXISTING_TREE_SYMBOL, type SiteFeature } from "../../lib/siteFeatures";
import { useSiteStore } from "../../stores/siteStore";
import { addSymbolImages, CANOPY_SIZE, PATTERN_SIZE } from "../plants/plantImages";
import { cappedIconSize, metersToPixels } from "../plants/plantFeatures";
import { siteMapFeatures } from "./siteMapFeatures";

const SOURCE_ID = "site";
const AREA = "site-area";
const AREA_EDGE = "site-area-edge";
const PATH = "site-path";
const FENCE = "site-fence";
const TREE = "site-tree";
const TREE_TRUNK = "site-tree-trunk";
/** Invisible circles at each tree's canopy size, for hover (see CANOPY_HIT in PlantLayer). */
const TREE_HIT = "site-tree-hit";
const POINT = "site-point";
const LABEL = "site-label";
const LINE_LABEL = "site-line-label";
const LAYERS = [AREA, AREA_EDGE, PATH, FENCE, TREE, TREE_HIT, TREE_TRUNK, POINT, LABEL, LINE_LABEL];
const HOVER_LAYERS = [AREA, PATH, FENCE, TREE_HIT, POINT];
/** Layers drawn above a site feature's hover target, which name themselves instead. */
const ABOVE = ["plants-body", "plants-canopy-hit", "beds-fill"];

const kindIs = (...kinds: string[]): ExpressionSpecification => ["in", ["get", "kind"], ["literal", kinds]];
const size: ExpressionSpecification = ["get", "sizeM"];
const labelLayout: { "text-field": ExpressionSpecification; "text-font": string[]; "text-size": number } = {
  "text-field": ["coalesce", ["get", "label"], ""],
  "text-font": ["Noto Sans Bold"],
  "text-size": 12,
};
const labelPaint = { "text-color": "#3d3a35", "text-halo-color": "#ffffff", "text-halo-width": 1.5 };

/** Each layer and the existing layer it goes under: ground below the beds, trees and objects below the plants. */
function layers(lat: number): [LayerSpecification, string][] {
  const src = { source: SOURCE_ID } as const;
  const iconLayout = { "icon-allow-overlap": true, "icon-ignore-placement": true } as const;
  return [
    [{ id: AREA, type: "fill", ...src, filter: ["==", ["geometry-type"], "Polygon"], layout: { "fill-sort-key": ["get", "order"] }, paint: { "fill-color": ["get", "fill"], "fill-opacity": ["get", "opacity"] } }, "beds-fill"],
    [{ id: AREA_EDGE, type: "line", ...src, filter: ["==", ["geometry-type"], "Polygon"], paint: { "line-color": ["get", "stroke"], "line-width": ["case", kindIs("HOUSE", "OUTBUILDING"), 2, 1] } }, "beds-fill"],
    [{ id: PATH, type: "line", ...src, filter: kindIs("PATH"), layout: { "line-cap": "round", "line-join": "round" }, paint: { "line-color": ["get", "fill"], "line-width": metersToPixels(size, lat) } }, "beds-fill"],
    [{ id: FENCE, type: "line", ...src, filter: kindIs("FENCE"), paint: { "line-color": ["get", "stroke"], "line-width": 2, "line-dasharray": [4, 1] } }, "beds-fill"],
    [{ id: TREE, type: "symbol", ...src, filter: kindIs("TREE"), layout: { ...iconLayout, "icon-image": ["get", "canopy"], "icon-size": metersToPixels(size, lat, 1 / CANOPY_SIZE) } }, "plants-canopy"],
    [
      {
        id: TREE_HIT,
        type: "circle",
        ...src,
        filter: kindIs("TREE"),
        paint: { "circle-radius": metersToPixels(size, lat, 0.5), "circle-opacity": 0, "circle-pitch-alignment": "map" },
      },
      "plants-canopy",
    ],
    [{ id: TREE_TRUNK, type: "symbol", ...src, filter: kindIs("TREE"), layout: { ...iconLayout, "icon-image": ["get", "pattern"], "icon-size": cappedIconSize(size, lat, PATTERN_SIZE) } }, "plants-canopy"],
    [
      {
        id: POINT,
        type: "circle",
        ...src,
        filter: ["all", ["==", ["geometry-type"], "Point"], ["!", kindIs("TREE")]],
        paint: {
          "circle-radius": metersToPixels(size, lat, 0.5),
          "circle-color": ["get", "fill"],
          "circle-stroke-color": ["get", "stroke"],
          "circle-stroke-width": 1,
          "circle-pitch-alignment": "map",
        },
      },
      "plants-canopy",
    ],
    [{ id: LABEL, type: "symbol", ...src, filter: ["!=", ["geometry-type"], "LineString"], layout: labelLayout, paint: labelPaint }, "beds-label"],
    [{ id: LINE_LABEL, type: "symbol", ...src, filter: ["==", ["geometry-type"], "LineString"], layout: { ...labelLayout, "symbol-placement": "line", "text-offset": [0, -0.9] }, paint: labelPaint }, "beds-label"],
  ];
}

/**
 * Draws a home's site features in flat plan colors: lawn, paving and buildings under the beds,
 * existing trees and garden objects under the plants, each with a hover name (except lawn).
 * While editing it shows the live draft; Terra Draw adds only edit guides on top.
 */
export function SiteLayer({ saved }: { saved: SiteFeature[] }) {
  const map = useMap();
  const { visible, editing, features: draft } = useSiteStore();
  const data = useMemo(() => siteMapFeatures(editing ? draft : saved), [editing, draft, saved]);

  useEffect(() => {
    map.addSource(SOURCE_ID, { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    addSymbolImages(map, EXISTING_TREE_SYMBOL);
    layers(map.getCenter().lat).forEach(([layer, before]) => map.addLayer(layer, map.getLayer(before) ? before : undefined));

    const popup = new maplibregl.Popup({ closeButton: false, closeOnClick: false, className: "map-tooltip", offset: 12 });
    const onMove = (e: MapLayerMouseEvent) => {
      const props = e.features?.[0]?.properties;
      const covered = map.queryRenderedFeatures(e.point, { layers: ABOVE.filter((id) => map.getLayer(id)) }).length > 0;
      if (!props || props.kind === "LAWN" || covered || useSiteStore.getState().editing) return void popup.remove();
      popup.setLngLat(e.lngLat).setText(String(props.name)).addTo(map);
    };
    const onLeave = () => popup.remove();
    HOVER_LAYERS.forEach((layer) => {
      map.on("mousemove", layer, onMove);
      map.on("mouseleave", layer, onLeave);
    });

    return () => {
      popup.remove();
      HOVER_LAYERS.forEach((layer) => {
        map.off("mousemove", layer, onMove);
        map.off("mouseleave", layer, onLeave);
      });
      if (!map.getStyle()) return;
      [...LAYERS].reverse().forEach((id) => map.removeLayer(id));
      map.removeSource(SOURCE_ID);
    };
  }, [map]);

  useEffect(() => {
    map.getSource<GeoJSONSource>(SOURCE_ID)?.setData(data);
  }, [map, data]);

  useEffect(() => {
    const show = visible || editing ? "visible" : "none";
    LAYERS.forEach((id) => map.setLayoutProperty(id, "visibility", show));
  }, [map, visible, editing]);

  return null;
}
