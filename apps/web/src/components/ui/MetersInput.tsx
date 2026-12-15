import { useId, useState } from "react";
import { LENGTH_UNITS, defaultLengthUnit, fromCm, lengthUnitLabel, toCm, type LengthUnit } from "../../lib/lengthUnits";
import { input } from "./styles";
import "./metersInput.css";

interface MetersInputProps {
  label: string;
  meters: number;
  /** Called with each valid value typed, in meters; smaller values are ignored. */
  onChange: (meters: number) => void;
  min: number;
  /** Read by screen readers after the field. */
  help?: string;
}

/**
 * A length in the user's choice of unit, held in meters. Give it a `key` that changes when
 * `meters` is replaced from outside, so a half-typed value doesn't linger.
 */
export function MetersInput({ label, meters, onChange, min, help }: MetersInputProps) {
  const helpId = useId();
  const [unit, setUnit] = useState<LengthUnit>(() => defaultLengthUnit(meters * 100));
  const [typed, setTyped] = useState<string | null>(null);

  const change = (value: string, nextUnit: LengthUnit) => {
    setTyped(value);
    setUnit(nextUnit);
    const cm = toCm(value, nextUnit);
    if (cm && cm >= min * 100) onChange(cm / 100);
  };

  return (
    <label className="meters-input">
      {label}
      <input
        style={{ ...input, marginTop: 0, width: "4.5rem" }}
        type="number"
        min={0}
        step="any"
        value={typed ?? fromCm(Math.round(meters * 100), unit)}
        onChange={(e) => change(e.target.value, unit)}
        aria-describedby={help ? helpId : undefined}
      />
      <select
        style={{ ...input, marginTop: 0, width: "auto" }}
        aria-label={`${label} unit`}
        value={unit}
        onChange={(e) => {
          const next = e.target.value as LengthUnit;
          change(fromCm(Math.round(meters * 100), next), next);
        }}
      >
        {LENGTH_UNITS.map((u) => (
          <option key={u} value={u}>
            {lengthUnitLabel(u)}
          </option>
        ))}
      </select>
      {help && (
        <span id={helpId} className="visually-hidden">
          {help}
        </span>
      )}
    </label>
  );
}
