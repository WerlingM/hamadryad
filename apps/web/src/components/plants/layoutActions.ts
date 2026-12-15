import type { PlacedPlantingFragment } from "../../gql/graphql";
import { spreadMeters } from "../../lib/plantLayout";
import { useLayoutStore } from "../../stores/layoutStore";
import { savedPlants } from "./plantFeatures";

interface ArrangeableBed {
  id: string;
  geometry?: unknown;
  layoutUpdatedAt?: string | null;
  plantings: PlacedPlantingFragment[];
}

/** Why a bed's plants can't be arranged, or null if they can. */
export function cannotArrange(bed: ArrangeableBed): string | null {
  if (!bed.geometry) return "Draw the bed's outline first";
  if (!bed.plantings.some((p) => p.status !== "REMOVED")) return "Add a planting first";
  return null;
}

/** Start arranging a bed's plants, with its first planting ready to place. */
export function startArranging(bed: ArrangeableBed) {
  const plantings = bed.plantings.filter((p) => p.status !== "REMOVED");
  const store = useLayoutStore.getState();
  store.startEditing({ id: bed.id, outline: bed.geometry as GeoJSON.Polygon, layoutUpdatedAt: bed.layoutUpdatedAt ?? null }, savedPlants(plantings));
  if (plantings[0]) store.setActivePlanting(plantings[0].id, spreadMeters(plantings[0].species));
}

/** Remove plants from the draft layout. */
export function removePlants(ids: string[]) {
  const { draw, plants, setPlants, setSelected } = useLayoutStore.getState();
  if (!draw || !ids.length) return;
  ids.forEach((id) => {
    if (draw.getSnapshotFeature(id)?.properties.selected) draw.deselectFeature(id);
  });
  draw.removeFeatures(ids);
  const gone = new Set(ids);
  // Mirror into the store directly rather than waiting on Terra Draw's change event.
  setPlants(
    plants.filter((p) => !gone.has(p.id)),
    true
  );
  setSelected(null);
}

/** Remove every plant of one planting from the draft layout. */
export function clearPlanting(plantingId: string) {
  removePlants(
    useLayoutStore
      .getState()
      .plants.filter((p) => p.plantingId === plantingId)
      .map((p) => p.id)
  );
}
