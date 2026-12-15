import { useEffect, useMemo, useRef } from "react";
import type { ExpressionSpecification, GeoJSONSource, MapLayerMouseEvent } from "maplibre-gl";
import { maplibregl } from "../map/maplibre";
import { useMap } from "../map/MapContext";
import { COLORS, MARKERS, MARKER_VALUES, describeFeature, type IrrigationFeature, type IrrigationMarker } from "../../lib/irrigation";
import { toFeatureCollection } from "../../lib/featureLayer";
import { useIrrigationStore } from "../../stores/irrigationStore";
import { addMarkerImages, RATIO } from "./markerImages";

const SOURCE_ID = "irrigation";
const ZONE_FILL = "irrigation-zone-fill";
const ZONE_OUTLINE = "irrigation-zone-outline";
const PIPE = "irrigation-pipe";
const MARKER = "irrigation-marker";
const LABEL = "irrigation-label";
const LINE_LABEL = "irrigation-line-label";
/** Geometry layers; hidden while editing because Terra Draw draws the editable shapes. */
const GEOMETRY_LAYERS = [ZONE_FILL, ZONE_OUTLINE, PIPE];
const ALL_LAYERS = [ZONE_FILL, ZONE_OUTLINE, PIPE, LABEL, LINE_LABEL, MARKER];
const HOVER_LAYERS = [ZONE_FILL, PIPE, MARKER];

const hasLabel: ExpressionSpecification = ["to-boolean", ["coalesce", ["get", "label"], ""]];
const isLine: ExpressionSpecification = ["==", ["geometry-type"], "LineString"];
const isZone: ExpressionSpecification = ["==", ["geometry-type"], "Polygon"];
const labelPaint = { "text-halo-color": "#ffffff", "text-halo-width": 1.5 };

const colorExpr = ["match", ["get", "color"], ...Object.entries(COLORS).flatMap(([k, v]) => [k, v.hex]), COLORS.blue.hex] as unknown as ExpressionSpecification;

/**
 * Draws a home's irrigation sketch: zones as tinted areas with dashed edges, pipes as dashed lines,
 * and markers as icons, each with a hover tooltip. While editing it shows the live draft's markers
 * and labels on top of Terra Draw's editable shapes.
 */
export function IrrigationLayer({ saved }: { saved: IrrigationFeature[] }) {
  const map = useMap();
  const { visible, editing, features: draft } = useIrrigationStore();
  const iconsRef = useRef<HTMLDivElement>(null);
  const data = useMemo(() => toFeatureCollection(editing ? draft : saved), [editing, draft, saved]);

  useEffect(() => {
    map.addSource(SOURCE_ID, { type: "geojson", data: toFeatureCollection([]) });
    map.addLayer({ id: ZONE_FILL, type: "fill", source: SOURCE_ID, filter: isZone, paint: { "fill-color": colorExpr, "fill-opacity": 0.14 } });
    map.addLayer({
      id: ZONE_OUTLINE,
      type: "line",
      source: SOURCE_ID,
      filter: isZone,
      paint: { "line-color": colorExpr, "line-width": 2, "line-dasharray": [1, 1] },
    });
    map.addLayer({
      id: PIPE,
      type: "line",
      source: SOURCE_ID,
      filter: ["==", ["geometry-type"], "LineString"],
      layout: { "line-cap": "round" },
      paint: { "line-color": colorExpr, "line-width": 3, "line-dasharray": [2, 1.5] },
    });
    // Zone labels at the zone's center; pipe labels follow the line. Marker labels are part of MARKER.
    map.addLayer({
      id: LABEL,
      type: "symbol",
      source: SOURCE_ID,
      filter: ["all", hasLabel, isZone],
      layout: { "text-field": ["get", "label"], "text-font": ["Noto Sans Bold"], "text-size": 12 },
      paint: { "text-color": colorExpr, ...labelPaint },
    });
    map.addLayer({
      id: LINE_LABEL,
      type: "symbol",
      source: SOURCE_ID,
      filter: ["all", hasLabel, isLine],
      layout: {
        "text-field": ["get", "label"],
        "text-font": ["Noto Sans Bold"],
        "text-size": 12,
        "symbol-placement": "line",
        "text-offset": [0, -0.9],
      },
      paint: { "text-color": colorExpr, ...labelPaint },
    });
    // Markers go above labels so collision placement keeps the icon and drops a clashing label.
    map.addLayer({
      id: MARKER,
      type: "symbol",
      source: SOURCE_ID,
      filter: ["==", ["geometry-type"], "Point"],
      layout: {
        "icon-image": ["concat", "irrigation-", ["coalesce", ["get", "markerType"], "OTHER"], "-", ["get", "color"]],
        "icon-allow-overlap": true,
        // The label sits under its own icon; as part of the same symbol the two never collide.
        "text-field": ["coalesce", ["get", "label"], ""],
        "text-font": ["Noto Sans Bold"],
        "text-size": 12,
        "text-anchor": "top",
        "text-offset": [0, 1.3],
        "text-optional": true,
      },
      paint: { "text-color": colorExpr, ...labelPaint },
    });
    // The marker icons render (hidden) below; turn their SVG markup into map images.
    const svgs = [...(iconsRef.current?.querySelectorAll("svg") ?? [])].map(
      (svg) => [svg.dataset.marker as IrrigationMarker, svg.outerHTML] as [IrrigationMarker, string]
    );
    void addMarkerImages(map, svgs);

    // Hover tooltips: every irrigation item says what it is.
    const popup = new maplibregl.Popup({ closeButton: false, closeOnClick: false, className: "map-tooltip", offset: 14 });
    const onMove = (e: MapLayerMouseEvent) => {
      const feature = e.features?.[0];
      if (!feature || useIrrigationStore.getState().editing) return;
      popup.setLngLat(e.lngLat).setText(describeFeature(feature as unknown as IrrigationFeature)).addTo(map);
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
      [...ALL_LAYERS].reverse().forEach((id) => map.removeLayer(id));
      map.removeSource(SOURCE_ID);
    };
  }, [map]);

  useEffect(() => {
    map.getSource<GeoJSONSource>(SOURCE_ID)?.setData(data);
  }, [map, data]);

  useEffect(() => {
    const show = visible || editing;
    ALL_LAYERS.forEach((id) => {
      const hide = !show || (editing && GEOMETRY_LAYERS.includes(id));
      map.setLayoutProperty(id, "visibility", hide ? "none" : "visible");
    });
  }, [map, visible, editing]);

  return (
    <div ref={iconsRef} hidden>
      {MARKER_VALUES.map((m) => {
        const Icon = MARKERS[m].icon;
        return <Icon key={m} data-marker={m} color="#ffffff" size={16 * RATIO} strokeWidth={2.25} />;
      })}
    </div>
  );
}
