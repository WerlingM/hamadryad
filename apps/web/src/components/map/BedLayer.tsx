import { useEffect, useMemo, useRef } from "react";
import type { ExpressionSpecification, GeoJSONSource, MapLayerMouseEvent } from "maplibre-gl";
import { useMap } from "./MapContext";
import type { BedFieldsFragment } from "../../gql/graphql";
import { SUNLIGHT_COLORS } from "../../lib/bedAttributes";
import { getMapMode } from "../../stores/mapMode";
import { useMapStore } from "../../stores/mapStore";
import { MULCH } from "../../lib/plan/planColors";

const SOURCE_ID = "beds";
const FILL = "beds-fill";
const OUTLINE = "beds-outline";
const SELECTED = "beds-selected";
const LABEL = "beds-label";

const sunlightColor: ExpressionSpecification = [
  "match",
  ["get", "sunlight"],
  ...Object.entries(SUNLIGHT_COLORS).flat(),
  "#888888",
] as unknown as ExpressionSpecification;

interface BedLayerProps {
  beds: BedFieldsFragment[];
  selectedId?: string;
  onSelect: (id: string) => void;
}

/** Draws beds as fills colored by sunlight (or as mulch in the plan view), labels them, and reports clicks. */
export function BedLayer({ beds, selectedId, onSelect }: BedLayerProps) {
  const map = useMap();
  const onSelectRef = useRef(onSelect);
  onSelectRef.current = onSelect;

  const data = useMemo<GeoJSON.FeatureCollection>(
    () => ({
      type: "FeatureCollection",
      features: beds
        .filter((bed) => bed.geometry)
        .map((bed) => ({
          type: "Feature",
          geometry: bed.geometry as GeoJSON.Polygon,
          properties: { id: bed.id, name: bed.name, sunlight: bed.sunlight },
        })),
    }),
    [beds]
  );

  useEffect(() => {
    map.addSource(SOURCE_ID, { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    map.addLayer({
      id: FILL,
      type: "fill",
      source: SOURCE_ID,
      paint: { "fill-color": sunlightColor, "fill-opacity": 0.45 },
    });
    map.addLayer({
      id: OUTLINE,
      type: "line",
      source: SOURCE_ID,
      paint: { "line-color": sunlightColor, "line-width": 2 },
    });
    map.addLayer({
      id: SELECTED,
      type: "line",
      source: SOURCE_ID,
      filter: ["==", ["get", "id"], ""],
      paint: { "line-color": "#ffffff", "line-width": 4 },
    });
    map.addLayer({
      id: LABEL,
      type: "symbol",
      source: SOURCE_ID,
      layout: { "text-field": ["get", "name"], "text-font": ["Noto Sans Bold"], "text-size": 13 },
      paint: { "text-color": "#1b1b1b", "text-halo-color": "#ffffff", "text-halo-width": 1.5 },
    });

    // Beds aren't clickable while drawing a bed, editing irrigation, or arranging plants.
    const isDrawing = () => getMapMode() !== "idle";
    const onClick = (e: MapLayerMouseEvent) => {
      const id = e.features?.[0]?.properties?.id;
      if (typeof id === "string" && !isDrawing()) onSelectRef.current(id);
    };
    const onEnter = () => {
      if (!isDrawing()) map.getCanvas().style.cursor = "pointer";
    };
    const onLeave = () => {
      map.getCanvas().style.cursor = "";
    };
    map.on("click", FILL, onClick);
    map.on("mouseenter", FILL, onEnter);
    map.on("mouseleave", FILL, onLeave);

    return () => {
      map.off("click", FILL, onClick);
      map.off("mouseenter", FILL, onEnter);
      map.off("mouseleave", FILL, onLeave);
      if (!map.getStyle()) return;
      [LABEL, SELECTED, OUTLINE, FILL].forEach((id) => map.removeLayer(id));
      map.removeSource(SOURCE_ID);
    };
  }, [map]);

  useEffect(() => {
    map.getSource<GeoJSONSource>(SOURCE_ID)?.setData(data);
  }, [map, data]);

  // The plan view shows beds as mulch, as on a drawn plan; otherwise their color tells their sunlight.
  const plan = useMapStore((s) => s.baseLayer === "plan");
  useEffect(() => {
    map.setPaintProperty(FILL, "fill-color", plan ? MULCH.fill : sunlightColor);
    map.setPaintProperty(FILL, "fill-opacity", plan ? 1 : 0.45);
    map.setPaintProperty(OUTLINE, "line-color", plan ? MULCH.stroke : sunlightColor);
    map.setPaintProperty(OUTLINE, "line-width", plan ? 1.2 : 2);
  }, [map, plan]);

  useEffect(() => {
    map.setFilter(SELECTED, ["==", ["get", "id"], selectedId ?? ""]);
  }, [map, selectedId]);

  return null;
}
