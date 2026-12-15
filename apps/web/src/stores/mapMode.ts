import { useIrrigationStore } from "./irrigationStore";
import { useLayoutStore } from "./layoutStore";
import { useMapStore } from "./mapStore";
import { useSiteStore } from "./siteStore";

/** The map's editing modes are exclusive: at most one of these is under way. */
export type MapMode = "idle" | "drawing-bed" | "irrigation" | "site" | "layout";

interface Flags {
  drawingBed: boolean;
  irrigation: boolean;
  site: boolean;
  layout: boolean;
}

const mode = (f: Flags): MapMode =>
  f.drawingBed ? "drawing-bed" : f.irrigation ? "irrigation" : f.site ? "site" : f.layout ? "layout" : "idle";

/** Current mode, for event handlers outside React. */
export const getMapMode = (): MapMode =>
  mode({
    drawingBed: useMapStore.getState().draw.step !== "idle",
    irrigation: useIrrigationStore.getState().editing,
    site: useSiteStore.getState().editing,
    layout: useLayoutStore.getState().bedId !== null,
  });

export function useMapMode(): MapMode {
  const drawingBed = useMapStore((s) => s.draw.step !== "idle");
  const irrigation = useIrrigationStore((s) => s.editing);
  const site = useSiteStore((s) => s.editing);
  const layout = useLayoutStore((s) => s.bedId !== null);
  return mode({ drawingBed, irrigation, site, layout });
}

/** Why a new edit can't start while another is open, or null if it can. */
export const BUSY_MESSAGES: Record<MapMode, string | null> = {
  idle: null,
  "drawing-bed": "Finish drawing the bed first.",
  irrigation: "Save or cancel the irrigation sketch first.",
  site: "Save or cancel the site features first.",
  layout: "Save or cancel arranging plants first.",
};
