import type { IrrigationFeature, IrrigationProps } from "../../lib/irrigation";
import { useIrrigationStore } from "../../stores/irrigationStore";

/** Change one property of a drawn item (label, color, marker) while editing. */
export function updateFeature(id: string, props: Partial<IrrigationProps>) {
  const { draw, features, setFeatures } = useIrrigationStore.getState();
  if (!draw) return;
  draw.updateFeatureProperties(id, props as Record<string, string | null>);
  // Mirror into the store directly: property updates aren't guaranteed to raise "change".
  setFeatures(
    features.map((f): IrrigationFeature => (f.id === id ? { ...f, properties: { ...f.properties, ...props } } : f)),
    true
  );
}

/** Remove a drawn item while editing. */
export function removeFeature(id: string) {
  const { draw, setSelected } = useIrrigationStore.getState();
  if (!draw) return;
  if (draw.getSnapshotFeature(id)?.properties.selected) draw.deselectFeature(id);
  draw.removeFeatures([id]);
  setSelected(null);
}
