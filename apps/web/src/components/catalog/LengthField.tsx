import { LENGTH_UNITS, fromCm, formatLength, lengthUnitLabel, toCm, type LengthUnit } from "../../lib/lengthUnits";
import { field, input, muted } from "../ui/styles";

interface LengthFieldProps {
  id: string;
  label: string;
  value: string;
  unit: LengthUnit;
  onChange: (value: string, unit: LengthUnit) => void;
}

/**
 * A plant dimension (height, spread) as a number plus a unit picker. Switching units converts
 * the entered value, so 27 m becomes 88.6 ft rather than 27 ft. The parent converts to centimeters on save.
 */
export function LengthField({ id, label, value, unit, onChange }: LengthFieldProps) {
  const cm = toCm(value, unit);
  const changeUnit = (next: LengthUnit) => onChange(cm == null ? value : fromCm(cm, next), next);

  return (
    <div style={{ ...field, flex: 1 }}>
      <label htmlFor={id}>{label}</label>
      <div style={{ display: "flex", gap: "4px" }}>
        <input
          id={id}
          style={{ ...input, flex: 2 }}
          type="number"
          min={0}
          step="any"
          value={value}
          onChange={(e) => onChange(e.target.value, unit)}
        />
        <select
          style={{ ...input, flex: 1 }}
          aria-label={`${label} unit`}
          value={unit}
          onChange={(e) => changeUnit(e.target.value as LengthUnit)}
        >
          {LENGTH_UNITS.map((u) => (
            <option key={u} value={u}>
              {lengthUnitLabel(u)}
            </option>
          ))}
        </select>
      </div>
      {cm != null && <p style={{ ...muted, fontSize: "0.85em" }}>{formatLength(cm)}</p>}
    </div>
  );
}
