import { create } from "zustand";
import type { TerraDraw } from "terra-draw";
import type { LngLat } from "../lib/plantLayout";

/** What a map click does while arranging: select/move plants, place one plant, or fill an area. */
export type LayoutTool = "select" | "place" | "fill";

/** One plant in the draft layout; `id` is Terra Draw's feature id. */
export interface PlacedPlant {
  id: string;
  plantingId: string;
  position: LngLat;
}

interface LayoutState {
  /** Bed being arranged, or null when not editing. */
  bedId: string | null;
  bedOutline: GeoJSON.Polygon | null;
  /** Bed.layoutUpdatedAt when arranging began; sent with the save to detect conflicts. */
  baseLayoutUpdatedAt: string | null;
  plants: PlacedPlant[];
  dirty: boolean;
  tool: LayoutTool;
  /** Planting that Place and Fill add plants for. */
  activePlantingId: string | null;
  /** Fill spacing in meters; reset to the active planting's spread when it changes. */
  spacingM: number;
  selectedId: string | null;
  /** Last thing the editor did, shown in its hint line ("Placed 14 plants."). */
  notice: string | null;
  draw: TerraDraw | null;

  startEditing: (bed: { id: string; outline: GeoJSON.Polygon; layoutUpdatedAt: string | null }, plants: PlacedPlant[]) => void;
  stopEditing: () => void;
  setTool: (tool: LayoutTool) => void;
  setActivePlanting: (plantingId: string, spacingM: number) => void;
  setSpacing: (spacingM: number) => void;
  setPlants: (plants: PlacedPlant[], dirty: boolean) => void;
  setSelected: (id: string | null) => void;
  setNotice: (notice: string | null) => void;
  setDraw: (draw: TerraDraw | null) => void;
}

const idle = {
  bedId: null,
  bedOutline: null,
  baseLayoutUpdatedAt: null,
  plants: [],
  dirty: false,
  tool: "select" as const,
  activePlantingId: null,
  spacingM: 0.45,
  selectedId: null,
  notice: null,
  draw: null,
};

export const useLayoutStore = create<LayoutState>()((set) => ({
  ...idle,
  startEditing: (bed, plants) =>
    set({ ...idle, bedId: bed.id, bedOutline: bed.outline, baseLayoutUpdatedAt: bed.layoutUpdatedAt, plants }),
  stopEditing: () => set(idle),
  setTool: (tool) => set({ tool, notice: null }),
  setActivePlanting: (activePlantingId, spacingM) => set({ activePlantingId, spacingM }),
  setSpacing: (spacingM) => set({ spacingM }),
  setPlants: (plants, dirty) => set((s) => ({ plants, dirty: s.dirty || dirty })),
  setSelected: (selectedId) => set({ selectedId }),
  setNotice: (notice) => set({ notice }),
  setDraw: (draw) => set({ draw }),
}));
