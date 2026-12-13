import { create } from "zustand";
import type { TerraDraw } from "terra-draw";
import type { IrrigationFeature, IrrigationMarker } from "../lib/irrigation";

/** What a map click does while editing: select/move, draw a pipe or zone, or place a marker. */
export type IrrigationTool = "select" | "line" | "zone" | IrrigationMarker;

interface IrrigationState {
  /** Layer shown on the map (outside editing). */
  visible: boolean;
  setVisible: (visible: boolean) => void;

  editing: boolean;
  /** The layer's updatedAt when editing began; sent with the save to detect conflicts. */
  baseUpdatedAt: string | null;
  /** Live copy of what's drawn, kept in step with Terra Draw. */
  features: IrrigationFeature[];
  dirty: boolean;
  selectedId: string | null;
  tool: IrrigationTool;
  /** Terra Draw instance, set by IrrigationDrawControl while editing; null otherwise. */
  draw: TerraDraw | null;

  startEditing: (features: IrrigationFeature[], baseUpdatedAt: string | null) => void;
  stopEditing: () => void;
  setTool: (tool: IrrigationTool) => void;
  setSelected: (id: string | null) => void;
  setFeatures: (features: IrrigationFeature[], dirty: boolean) => void;
  setDraw: (draw: TerraDraw | null) => void;
}

const idle = { editing: false, baseUpdatedAt: null, features: [], dirty: false, selectedId: null, tool: "select" as const, draw: null };

export const useIrrigationStore = create<IrrigationState>()((set) => ({
  visible: true,
  setVisible: (visible) => set({ visible }),
  ...idle,
  startEditing: (features, baseUpdatedAt) => set({ ...idle, editing: true, features, baseUpdatedAt, visible: true }),
  stopEditing: () => set(idle),
  setTool: (tool) => set({ tool }),
  setSelected: (selectedId) => set({ selectedId }),
  setFeatures: (features, dirty) => set((s) => ({ features, dirty: s.dirty || dirty })),
  setDraw: (draw) => set({ draw }),
}));
