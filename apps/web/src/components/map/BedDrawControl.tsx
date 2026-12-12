import { useEffect, useRef } from "react";
import { TerraDraw, TerraDrawPolygonMode, ValidateNotSelfIntersecting } from "terra-draw";
import { TerraDrawMapLibreGLAdapter } from "terra-draw-maplibre-gl-adapter";
import { useMap } from "./MapContext";
import { useMapStore } from "../../stores/mapStore";

const DRAFT_COLOR = "#e91e63";

/**
 * Polygon drawing for new beds, driven by the map store's draw state. While drawing,
 * each click adds a point and clicking the first point finishes the shape. Escape cancels.
 * The finished outline stays on the map until the bed is saved or the draft is cancelled.
 */
export function BedDrawControl() {
  const map = useMap();
  const step = useMapStore((s) => s.draw.step);
  const { finishDrawing, resetDrawing } = useMapStore.getState();
  const drawRef = useRef<TerraDraw | null>(null);
  const active = step !== "idle";

  // Create Terra Draw only while a bed is being drawn so it never intercepts normal map clicks.
  useEffect(() => {
    if (!active) return;
    const draw = new TerraDraw({
      adapter: new TerraDrawMapLibreGLAdapter({ map }),
      modes: [
        new TerraDrawPolygonMode({
          validation: (feature) => ValidateNotSelfIntersecting(feature),
          styles: {
            fillColor: DRAFT_COLOR,
            fillOpacity: 0.25,
            outlineColor: DRAFT_COLOR,
            outlineWidth: 3,
            closingPointColor: DRAFT_COLOR,
            closingPointOutlineColor: "#ffffff",
          },
        }),
      ],
    });
    draw.start();
    draw.on("finish", (id) => {
      const feature = draw.getSnapshotFeature(id);
      if (feature?.geometry.type === "Polygon") finishDrawing(feature.geometry);
    });
    drawRef.current = draw;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") resetDrawing();
    };
    window.addEventListener("keydown", onKey);

    return () => {
      window.removeEventListener("keydown", onKey);
      drawRef.current = null;
      // The map may already be gone if the whole page unmounted.
      if (map.getStyle()) draw.stop();
    };
  }, [map, active, finishDrawing, resetDrawing]);

  // "drawing" starts a fresh shape; "outlined" freezes the finished one on screen.
  useEffect(() => {
    const draw = drawRef.current;
    if (!draw) return;
    if (step === "drawing") {
      draw.clear();
      draw.setMode("polygon");
    } else if (step === "outlined") {
      draw.setMode("static");
    }
  }, [step]);

  // Leaving the page abandons any draft.
  useEffect(() => resetDrawing, [resetDrawing]);

  return null;
}
