import { useEffect } from "react";
import { TerraDraw, TerraDrawPointMode, TerraDrawPolygonMode, TerraDrawSelectMode, type GeoJSONStoreFeatures, type HexColor } from "terra-draw";
import { TerraDrawMapLibreGLAdapter } from "terra-draw-maplibre-gl-adapter";
import { useMap } from "../map/MapContext";
import { geometryBounds } from "../../lib/geo";
import { fillPositions, inPolygon, roundPosition, type LngLat } from "../../lib/plantLayout";
import { useLayoutStore, type LayoutTool, type PlacedPlant } from "../../stores/layoutStore";
import { removePlants } from "./layoutActions";

const SELECTED = "#c4922a" as HexColor; // --color-goldenrod, the app's selection color
const MODE: Record<LayoutTool, string> = { select: "select", place: "point", fill: "polygon" };

/** Terra Draw points -> the store's plants (drops drawing state and the fill outline). */
const toPlants = (snapshot: GeoJSONStoreFeatures[]): PlacedPlant[] =>
  snapshot
    .filter((f) => f.geometry.type === "Point" && typeof f.properties.plantingId === "string")
    .map((f) => ({ id: String(f.id), plantingId: f.properties.plantingId as string, position: (f.geometry as GeoJSON.Point).coordinates as LngLat }));

const pointFeature = (plantingId: string, position: LngLat) =>
  ({ type: "Feature", geometry: { type: "Point", coordinates: roundPosition(position) }, properties: { mode: "point", plantingId } }) as GeoJSONStoreFeatures;

const plural = (n: number) => `${n} plant${n === 1 ? "" : "s"}`;

/**
 * Editing for a bed's plant layout, active while the layout store has a bed. Plants are invisible
 * Terra Draw points (PlantLayer draws their symbols), so they can be selected and dragged.
 */
export function LayoutDrawControl() {
  const map = useMap();
  const bedId = useLayoutStore((s) => s.bedId);
  const tool = useLayoutStore((s) => s.tool);

  useEffect(() => {
    if (!bedId) return;
    const store = useLayoutStore.getState();
    const draw = new TerraDraw({
      adapter: new TerraDrawMapLibreGLAdapter({ map }),
      idStrategy: { isValidId: (id) => typeof id === "string" && id.length > 0, getId: () => crypto.randomUUID() },
      modes: [
        new TerraDrawSelectMode({
          flags: { point: { feature: { draggable: true } } },
          styles: { selectedPointOpacity: 0, selectedPointWidth: 12, selectedPointOutlineColor: SELECTED, selectedPointOutlineWidth: 3 },
        }),
        new TerraDrawPointMode({ styles: { pointOpacity: 0, pointOutlineOpacity: 0, pointWidth: 10 } }),
        new TerraDrawPolygonMode({ styles: { fillColor: SELECTED, fillOpacity: 0.12, outlineColor: SELECTED, outlineWidth: 2 } }),
      ],
    });
    draw.start();
    draw.addFeatures(store.plants.map((p) => ({ ...pointFeature(p.plantingId, p.position), id: p.id })));
    // Keep the store to what Terra Draw accepted, so what's saved is what's on screen.
    store.setPlants(toPlants(draw.getSnapshot()), false);

    // Terra Draw also reports selection and hover as changes; only moved, added or removed plants count.
    draw.on("change", () => {
      const { plants, setPlants } = useLayoutStore.getState();
      const next = toPlants(draw.getSnapshot());
      if (JSON.stringify(next) !== JSON.stringify(plants)) setPlants(next, true);
    });

    draw.on("finish", (id, context) => {
      if (context.action !== "draw") return;
      const { activePlantingId, bedOutline, spacingM, setNotice } = useLayoutStore.getState();
      const feature = draw.getSnapshotFeature(id);
      if (!feature) return;
      const position = feature.geometry.type === "Point" ? (feature.geometry.coordinates as LngLat) : null;
      // A placed point becomes the plant; a fill outline is replaced by the plants that fill it.
      if (position && activePlantingId && bedOutline && inPolygon(position, bedOutline)) {
        draw.updateFeatureProperties(id, { plantingId: activePlantingId });
        // Property updates aren't guaranteed to raise "change", so sync the store here.
        useLayoutStore.getState().setPlants(toPlants(draw.getSnapshot()), true);
        return setNotice("Placed 1 plant.");
      }
      draw.removeFeatures([id]);
      if (!activePlantingId || !bedOutline) return;
      if (position) return setNotice("Place plants inside the bed.");
      if (feature.geometry.type === "Polygon") {
        const positions = fillPositions(feature.geometry, bedOutline, spacingM);
        if (!positions.length) return setNotice("Draw the area inside the bed.");
        draw.addFeatures(positions.map((p) => pointFeature(activePlantingId, p)));
        setNotice(`Placed ${plural(positions.length)}.`);
      }
    });
    draw.on("select", (id) => useLayoutStore.getState().setSelected(String(id)));
    draw.on("deselect", () => useLayoutStore.getState().setSelected(null));
    store.setDraw(draw);

    // Bring the bed into view, leaving room for the editor along the bottom.
    const bounds = store.bedOutline && geometryBounds(store.bedOutline);
    if (bounds) map.fitBounds(bounds, { padding: { top: 60, bottom: 180, left: 50, right: 50 }, maxZoom: 22, duration: 500 });

    const onKey = (e: KeyboardEvent) => {
      const { tool: current, setTool, selectedId } = useLayoutStore.getState();
      if (e.key === "Escape" && current !== "select") setTool("select");
      const typing = e.target instanceof HTMLElement && e.target.closest("input, textarea, select");
      if ((e.key === "Delete" || e.key === "Backspace") && selectedId && !typing) removePlants([selectedId]);
    };
    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
      useLayoutStore.getState().setDraw(null);
      if (map.getStyle()) draw.stop();
    };
  }, [map, bedId]);

  useEffect(() => {
    const draw = useLayoutStore.getState().draw;
    if (draw && draw.getMode() !== MODE[tool]) draw.setMode(MODE[tool]);
  }, [tool, bedId]);

  // Leaving the page ends any arranging.
  useEffect(() => () => useLayoutStore.getState().stopEditing(), []);

  return null;
}
