import { create } from "zustand";

/** What lies under the app's layers: the street map, satellite imagery, or plain paper for a planting-plan view. */
export type BaseLayer = "map" | "satellite" | "plan";

/**
 * Bed drawing flow: idle → drawing (clicking points on the map) → outlined (shape
 * finished, waiting for the bed details form) → back to idle on save or cancel.
 */
export type DrawState = { step: "idle" } | { step: "drawing" } | { step: "outlined"; outline: GeoJSON.Polygon };

interface MapState {
  baseLayer: BaseLayer;
  setBaseLayer: (layer: BaseLayer) => void;
  draw: DrawState;
  startDrawing: () => void;
  finishDrawing: (outline: GeoJSON.Polygon) => void;
  resetDrawing: () => void;
}

export const useMapStore = create<MapState>()((set) => ({
  baseLayer: "map",
  setBaseLayer: (baseLayer) => set({ baseLayer }),
  draw: { step: "idle" },
  startDrawing: () => set({ draw: { step: "drawing" } }),
  finishDrawing: (outline) => set({ draw: { step: "outlined", outline } }),
  resetDrawing: () => set({ draw: { step: "idle" } }),
}));
