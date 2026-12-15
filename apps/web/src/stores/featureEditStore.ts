import { create, type StoreApi, type UseBoundStore } from "zustand";
import type { TerraDraw } from "terra-draw";

/** A drawn item in one of a home's feature layers (irrigation sketch, site features). */
export interface EditableFeature {
  id: string;
  type: "Feature";
  geometry: GeoJSON.Point | GeoJSON.LineString | GeoJSON.Polygon;
  properties: object;
}

export interface FeatureEditState<F extends EditableFeature, T extends string> {
  /** Layer shown on the map (outside editing). */
  visible: boolean;
  setVisible: (visible: boolean) => void;

  editing: boolean;
  /** The layer's updatedAt when editing began; sent with the save to detect conflicts. */
  baseUpdatedAt: string | null;
  /** Live copy of what's drawn, kept in step with Terra Draw. */
  features: F[];
  dirty: boolean;
  selectedId: string | null;
  tool: T | "select";
  /** Terra Draw instance while editing; null otherwise. */
  draw: TerraDraw | null;

  startEditing: (features: F[], baseUpdatedAt: string | null) => void;
  stopEditing: () => void;
  setTool: (tool: T | "select") => void;
  setSelected: (id: string | null) => void;
  setFeatures: (features: F[], dirty: boolean) => void;
  setDraw: (draw: TerraDraw | null) => void;
}

export type FeatureEditStore<F extends EditableFeature = EditableFeature, T extends string = string> = UseBoundStore<
  StoreApi<FeatureEditState<F, T>>
>;

/** A store for editing one feature layer: what's drawn, the active tool, selection, and unsaved state. */
export function createFeatureEditStore<F extends EditableFeature, T extends string>(): FeatureEditStore<F, T> {
  const idle = { editing: false, baseUpdatedAt: null, features: [] as F[], dirty: false, selectedId: null, tool: "select" as const, draw: null };
  return create<FeatureEditState<F, T>>()((set) => ({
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
}
