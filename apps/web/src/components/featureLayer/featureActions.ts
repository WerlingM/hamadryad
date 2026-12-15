import type { EditableFeature, FeatureEditStore } from "../../stores/featureEditStore";

/** Change some properties of a drawn item while editing. */
export function updateFeature<F extends EditableFeature, T extends string>(store: FeatureEditStore<F, T>, id: string, props: Partial<F["properties"]>) {
  const { draw, features, setFeatures } = store.getState();
  if (!draw) return;
  draw.updateFeatureProperties(id, props as Record<string, string | number | null>);
  // Mirror into the store directly: property updates aren't guaranteed to raise "change".
  setFeatures(
    features.map((f) => (f.id === id ? { ...f, properties: { ...f.properties, ...props } } : f)),
    true
  );
}

/** Remove a drawn item while editing. */
export function removeFeature<F extends EditableFeature, T extends string>(store: FeatureEditStore<F, T>, id: string) {
  const { draw, setSelected } = store.getState();
  if (!draw) return;
  if (draw.getSnapshotFeature(id)?.properties.selected) draw.deselectFeature(id);
  draw.removeFeatures([id]);
  setSelected(null);
}
