import { useEffect } from "react";
import {
  TerraDraw,
  TerraDrawLineStringMode,
  TerraDrawPointMode,
  TerraDrawPolygonMode,
  TerraDrawSelectMode,
  type GeoJSONStoreFeatures,
  type HexColor,
} from "terra-draw";
import { TerraDrawMapLibreGLAdapter } from "terra-draw-maplibre-gl-adapter";
import { useMap } from "../map/MapContext";
import { COLORS, type IrrigationColor, type IrrigationFeature, type IrrigationGeometry } from "../../lib/irrigation";
import { useIrrigationStore, type IrrigationTool } from "../../stores/irrigationStore";

const MODE_FOR_GEOMETRY: Record<IrrigationGeometry["type"], string> = { Point: "point", LineString: "linestring", Polygon: "polygon" };
const SELECTED = "#c4922a" as HexColor; // --color-goldenrod, the app's focus/selection color

const modeForTool = (tool: IrrigationTool) => (tool === "select" ? "select" : tool === "line" ? "linestring" : tool === "zone" ? "polygon" : "point");
const hex = (feature: GeoJSONStoreFeatures) => (COLORS[feature.properties.color as IrrigationColor] ?? COLORS.blue).hex as HexColor;

/** Terra Draw features -> clean irrigation features (drops drawing state and half-drawn shapes). */
function toIrrigationFeatures(snapshot: GeoJSONStoreFeatures[]): IrrigationFeature[] {
  return snapshot
    .filter((f) => !f.properties.currentlyDrawing && Object.values(MODE_FOR_GEOMETRY).includes(String(f.properties.mode)))
    .map((f) => {
      const { label, color, markerType } = f.properties as Record<string, unknown>;
      const geometry = f.geometry as IrrigationGeometry;
      return {
        type: "Feature",
        id: String(f.id),
        geometry,
        properties: {
          label: typeof label === "string" && label ? label : null,
          color: (color as IrrigationColor) ?? "blue",
          ...(geometry.type === "Point" ? { markerType: (markerType as IrrigationFeature["properties"]["markerType"]) ?? "OTHER" } : {}),
        },
      };
    });
}

/**
 * Editing for the irrigation sketch, active only while the store says so. Loads the saved features
 * into Terra Draw, mirrors every change back into the store, and switches modes as tools change.
 */
export function IrrigationDrawControl() {
  const map = useMap();
  const editing = useIrrigationStore((s) => s.editing);
  const tool = useIrrigationStore((s) => s.tool);

  useEffect(() => {
    if (!editing) return;
    const store = useIrrigationStore.getState();
    const draw = new TerraDraw({
      adapter: new TerraDrawMapLibreGLAdapter({ map }),
      // Accept the ids already saved in the layer, and mint UUIDs for new items.
      idStrategy: { isValidId: (id) => typeof id === "string" && id.length > 0, getId: () => crypto.randomUUID() },
      modes: [
        new TerraDrawSelectMode({
          flags: {
            point: { feature: { draggable: true } },
            linestring: { feature: { draggable: true, coordinates: { draggable: true, deletable: true, midpoints: true } } },
            polygon: { feature: { draggable: true, coordinates: { draggable: true, deletable: true, midpoints: true } } },
          },
          styles: {
            // Markers are drawn as icons by IrrigationLayer; selection adds a ring around the icon.
            selectedPointOpacity: 0,
            selectedPointWidth: 16,
            selectedPointOutlineColor: SELECTED,
            selectedPointOutlineWidth: 3,
            selectedLineStringColor: SELECTED,
            selectedLineStringWidth: 4,
            selectedPolygonColor: SELECTED,
            selectedPolygonOutlineColor: SELECTED,
            selectedPolygonFillOpacity: 0.2,
            selectionPointColor: SELECTED,
            selectionPointOutlineColor: "#ffffff" as HexColor,
            midPointColor: "#ffffff" as HexColor,
            midPointOutlineColor: SELECTED,
          },
        }),
        // Invisible: IrrigationLayer draws the marker icons (hit-testing doesn't depend on paint).
        new TerraDrawPointMode({ styles: { pointOpacity: 0, pointOutlineOpacity: 0, pointWidth: 14 } }),
        new TerraDrawLineStringMode({ styles: { lineStringColor: hex, lineStringWidth: 3, lineStringDash: [2, 1.5] } }),
        new TerraDrawPolygonMode({ styles: { fillColor: hex, fillOpacity: 0.14, outlineColor: hex, outlineWidth: 2 } }),
      ],
    });
    draw.start();

    let loading = true;
    draw.addFeatures(
      store.features.map((f) => ({ ...f, properties: { ...f.properties, mode: MODE_FOR_GEOMETRY[f.geometry.type] } }) as GeoJSONStoreFeatures)
    );
    store.setFeatures(toIrrigationFeatures(draw.getSnapshot()), false);
    loading = false;

    // Terra Draw also reports selection and hover as changes; only real edits mark the sketch unsaved.
    draw.on("change", () => {
      if (loading) return;
      const { features, setFeatures } = useIrrigationStore.getState();
      const next = toIrrigationFeatures(draw.getSnapshot());
      if (JSON.stringify(next) !== JSON.stringify(features)) setFeatures(next, true);
    });
    draw.on("finish", (id, context) => {
      if (context.action !== "draw") return;
      const { tool: current, setTool } = useIrrigationStore.getState();
      const marker = current !== "select" && current !== "line" && current !== "zone" ? current : undefined;
      draw.updateFeatureProperties(id, { color: "blue", label: null, ...(marker ? { markerType: marker } : {}) });
      // Back to select with the new item selected, so its label can be typed straight away.
      setTool("select");
      draw.setMode("select");
      draw.selectFeature(id);
    });
    draw.on("select", (id) => useIrrigationStore.getState().setSelected(String(id)));
    draw.on("deselect", () => useIrrigationStore.getState().setSelected(null));
    store.setDraw(draw);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && useIrrigationStore.getState().tool !== "select") useIrrigationStore.getState().setTool("select");
    };
    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
      useIrrigationStore.getState().setDraw(null);
      if (map.getStyle()) draw.stop();
    };
  }, [map, editing]);

  useEffect(() => {
    const draw = useIrrigationStore.getState().draw;
    if (draw && draw.getMode() !== modeForTool(tool)) draw.setMode(modeForTool(tool));
  }, [tool, editing]);

  // Leaving the page ends any edit session.
  useEffect(() => () => useIrrigationStore.getState().stopEditing(), []);

  return null;
}
