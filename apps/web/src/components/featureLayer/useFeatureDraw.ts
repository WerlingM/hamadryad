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
import type { EditableFeature, FeatureEditStore } from "../../stores/featureEditStore";

export type DrawMode = "select" | "point" | "linestring" | "polygon";
type Props = Record<string, string | number | null>;

export interface FeatureDrawConfig<F extends EditableFeature, T extends string> {
  store: FeatureEditStore<F, T>;
  modeForTool: (tool: T | "select") => DrawMode;
  /** Properties for an item just drawn with `tool`. */
  newProperties: (tool: T) => Props;
  /** Clean properties from a Terra Draw feature's (which also carry drawing state). */
  toProperties: (props: Record<string, unknown>, geometry: F["geometry"]) => F["properties"];
  lineStyles: NonNullable<ConstructorParameters<typeof TerraDrawLineStringMode>[0]>["styles"];
  polygonStyles: NonNullable<ConstructorParameters<typeof TerraDrawPolygonMode>[0]>["styles"];
}

const MODE_FOR_GEOMETRY: Record<EditableFeature["geometry"]["type"], DrawMode> = { Point: "point", LineString: "linestring", Polygon: "polygon" };
const DRAWN_MODES: string[] = Object.values(MODE_FOR_GEOMETRY);
const SELECTED = "#c4922a" as HexColor; // --color-goldenrod, the app's focus/selection color

/**
 * Terra Draw editing for one feature layer, active while its store says so. Loads the saved items,
 * mirrors every change back into the store, and switches modes as the tool changes. Points are
 * invisible to Terra Draw: the layer's own map layers draw them. `config` must be a stable object.
 */
export function useFeatureDraw<F extends EditableFeature, T extends string>(config: FeatureDrawConfig<F, T>) {
  const map = useMap();
  const { store, modeForTool } = config;
  const editing = store((s) => s.editing);
  const tool = store((s) => s.tool);

  useEffect(() => {
    if (!editing) return;
    const toFeatures = (snapshot: GeoJSONStoreFeatures[]): F[] =>
      snapshot
        .filter((f) => !f.properties.currentlyDrawing && DRAWN_MODES.includes(String(f.properties.mode)))
        .map((f) => {
          const geometry = f.geometry as F["geometry"];
          return { type: "Feature", id: String(f.id), geometry, properties: config.toProperties(f.properties, geometry) } as F;
        });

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
            // Points are drawn by the layer; selection adds a ring around them.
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
        new TerraDrawPointMode({ styles: { pointOpacity: 0, pointOutlineOpacity: 0, pointWidth: 14 } }),
        new TerraDrawLineStringMode({ styles: config.lineStyles }),
        new TerraDrawPolygonMode({ styles: config.polygonStyles }),
      ],
    });
    draw.start();

    let loading = true;
    draw.addFeatures(
      store.getState().features.map((f) => ({ ...f, properties: { ...f.properties, mode: MODE_FOR_GEOMETRY[f.geometry.type] } }) as GeoJSONStoreFeatures)
    );
    store.getState().setFeatures(toFeatures(draw.getSnapshot()), false);
    loading = false;

    // Terra Draw also reports selection and hover as changes; only real edits mark the layer unsaved.
    draw.on("change", () => {
      if (loading) return;
      const { features, setFeatures } = store.getState();
      const next = toFeatures(draw.getSnapshot());
      if (JSON.stringify(next) !== JSON.stringify(features)) setFeatures(next, true);
    });
    draw.on("finish", (id, context) => {
      if (context.action !== "draw") return;
      const { tool: current, setTool } = store.getState();
      if (current !== "select") draw.updateFeatureProperties(id, config.newProperties(current));
      // Back to select with the new item selected, so its details can be set straight away.
      setTool("select");
      draw.setMode("select");
      draw.selectFeature(id);
    });
    draw.on("select", (id) => store.getState().setSelected(String(id)));
    draw.on("deselect", () => store.getState().setSelected(null));
    store.getState().setDraw(draw);

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && store.getState().tool !== "select") store.getState().setTool("select");
    };
    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
      store.getState().setDraw(null);
      if (map.getStyle()) draw.stop();
    };
  }, [map, editing, store, config]);

  useEffect(() => {
    const draw = store.getState().draw;
    if (draw && draw.getMode() !== modeForTool(tool)) draw.setMode(modeForTool(tool));
  }, [store, modeForTool, tool, editing]);

  // Leaving the page ends any edit session.
  useEffect(() => () => store.getState().stopEditing(), [store]);
}
