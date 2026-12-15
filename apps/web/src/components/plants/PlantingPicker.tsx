import type { PlacedPlantingFragment } from "../../gql/graphql";
import { spreadMeters } from "../../lib/plantLayout";
import { useLayoutStore } from "../../stores/layoutStore";
import { PlantSymbol } from "../catalog/PlantSymbol";
import { button, input } from "../ui/styles";
import { MetersInput } from "../ui/MetersInput";
import { clearPlanting } from "./layoutActions";
import { plantName } from "./plantFeatures";
import "./plants.css";

/** Which planting Place and Fill add (with how many are placed), a Clear button, and the fill spacing. */
export function PlantingPicker({ plantings }: { plantings: PlacedPlantingFragment[] }) {
  const { activePlantingId, setActivePlanting, spacingM, setSpacing, plants } = useLayoutStore();
  const active = plantings.find((p) => p.id === activePlantingId);
  const placed = (id: string) => plants.filter((p) => p.plantingId === id).length;
  const activePlaced = active ? placed(active.id) : 0;

  const choose = (id: string) => {
    const planting = plantings.find((p) => p.id === id);
    if (!planting) return;
    const spacing = spreadMeters(planting.species);
    setActivePlanting(planting.id, spacing);
  };

  return (
    <div className="layout-picker">
      {active && <PlantSymbol species={active.species} size={28} />}
      <label className="layout-picker__planting">
        <span className="visually-hidden">Planting to place</span>
        <select style={{ ...input, marginTop: 0 }} value={activePlantingId ?? ""} onChange={(e) => choose(e.target.value)}>
          {plantings.map((p) => {
            const n = placed(p.id);
            return (
              <option key={p.id} value={p.id}>
                {plantName(p)}: {n ? `${n} placed` : `none placed (${p.quantity} in planting)`}
              </option>
            );
          })}
        </select>
      </label>
      {active && activePlaced > 0 && (
        <button type="button" style={button} onClick={() => clearPlanting(active.id)} aria-label={`Clear all ${plantName(active)} from the bed`}>
          Clear
        </button>
      )}
      {active && (
        <MetersInput
          key={active.id}
          label="Spacing"
          meters={spacingM}
          min={0.05}
          onChange={setSpacing}
          help="Distance between plants when filling an area; starts at the plant's mature spread."
        />
      )}
    </div>
  );
}
