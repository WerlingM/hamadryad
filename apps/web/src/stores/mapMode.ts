import { useIrrigationStore } from "./irrigationStore";
import { useLayoutStore } from "./layoutStore";
import { useMapStore } from "./mapStore";

/** The map's editing modes are exclusive: at most one of these is under way. */
export type MapMode = "idle" | "drawing-bed" | "irrigation" | "layout";

const mode = (drawingBed: boolean, irrigation: boolean, layout: boolean): MapMode =>
  drawingBed ? "drawing-bed" : irrigation ? "irrigation" : layout ? "layout" : "idle";

/** Current mode, for event handlers outside React. */
export const getMapMode = (): MapMode =>
  mode(useMapStore.getState().draw.step !== "idle", useIrrigationStore.getState().editing, useLayoutStore.getState().bedId !== null);

export function useMapMode(): MapMode {
  const drawingBed = useMapStore((s) => s.draw.step !== "idle");
  const irrigation = useIrrigationStore((s) => s.editing);
  const layout = useLayoutStore((s) => s.bedId !== null);
  return mode(drawingBed, irrigation, layout);
}

/** Why a new edit can't start while another is open, or null if it can. */
export const BUSY_MESSAGES: Record<MapMode, string | null> = {
  idle: null,
  "drawing-bed": "Finish drawing the bed first.",
  irrigation: "Save or cancel the irrigation sketch first.",
  layout: "Save or cancel arranging plants first.",
};
