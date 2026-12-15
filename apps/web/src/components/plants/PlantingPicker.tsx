import { useState } from "react";
import type { PlacedPlantingFragment } from "../../gql/graphql";
import { LENGTH_UNITS, defaultLengthUnit, fromCm, lengthUnitLabel, toCm, type LengthUnit } from "../../lib/lengthUnits";
import { spreadMeters } from "../../lib/plantLayout";
import { useLayoutStore } from "../../stores/layoutStore";
import { PlantSymbol } from "../catalog/PlantSymbol";
import { button, input } from "../ui/styles";
import { clearPlanting } from "./layoutActions";
import { plantName } from "./plantFeatures";
import "./plants.css";

/** Which planting Place and Fill add (with how many are placed), a Clear button, and the fill spacing. */
export function PlantingPicker({ plantings }: { plantings: PlacedPlantingFragment[] }) {
  const { activePlantingId, setActivePlanting, spacingM, setSpacing, plants } = useLayoutStore();
  const [unit, setUnit] = useState<LengthUnit>(() => defaultLengthUnit(spacingM * 100));
  const [typed, setTyped] = useState<string | null>(null);
  const active = plantings.find((p) => p.id === activePlantingId);
  const placed = (id: string) => plants.filter((p) => p.plantingId === id).length;
  const activePlaced = active ? placed(active.id) : 0;

  const choose = (id: string) => {
    const planting = plantings.find((p) => p.id === id);
    if (!planting) return;
    const spacing = spreadMeters(planting.species);
    setActivePlanting(planting.id, spacing);
    setUnit(defaultLengthUnit(spacing * 100));
    setTyped(null);
  };
  const changeSpacing = (value: string, nextUnit: LengthUnit) => {
    setTyped(value);
    setUnit(nextUnit);
    const cm = toCm(value, nextUnit);
    if (cm && cm >= 5) setSpacing(cm / 100);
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
        <label className="layout-picker__spacing">
          Spacing
          <input
            style={{ ...input, marginTop: 0, width: "4.5rem" }}
            type="number"
            min={0}
            step="any"
            value={typed ?? fromCm(Math.round(spacingM * 100), unit)}
            onChange={(e) => changeSpacing(e.target.value, unit)}
            aria-describedby="layout-spacing-help"
          />
          <select
            style={{ ...input, marginTop: 0, width: "auto" }}
            aria-label="Spacing unit"
            value={unit}
            onChange={(e) => {
              const next = e.target.value as LengthUnit;
              changeSpacing(fromCm(Math.round(spacingM * 100), next), next);
            }}
          >
            {LENGTH_UNITS.map((u) => (
              <option key={u} value={u}>
                {lengthUnitLabel(u)}
              </option>
            ))}
          </select>
          <span id="layout-spacing-help" className="visually-hidden">
            Distance between plants when filling an area; starts at the plant's mature spread.
          </span>
        </label>
      )}
    </div>
  );
}
