import type { IrrigationFeature, IrrigationMarker } from "../lib/irrigation";
import { createFeatureEditStore } from "./featureEditStore";

/** What a map click does while editing: select/move, draw a pipe or zone, or place a marker. */
export type IrrigationTool = "select" | "line" | "zone" | IrrigationMarker;

export const useIrrigationStore = createFeatureEditStore<IrrigationFeature, Exclude<IrrigationTool, "select">>();
