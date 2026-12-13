/** Units the user can enter a plant dimension (height, spread) in. Always stored in whole centimeters. */
export type LengthUnit = "cm" | "m" | "in" | "ft";

const UNITS: Record<LengthUnit, { label: string; cm: number; decimals: number }> = {
  cm: { label: "cm", cm: 1, decimals: 0 },
  m: { label: "m", cm: 100, decimals: 2 },
  in: { label: "in", cm: 2.54, decimals: 0 },
  ft: { label: "ft", cm: 30.48, decimals: 1 },
};

export const LENGTH_UNITS = Object.keys(UNITS) as LengthUnit[];
export const lengthUnitLabel = (unit: LengthUnit) => UNITS[unit].label;

/** Round and drop trailing zeros: 27.00 -> "27", 3.50 -> "3.5". */
const trim = (value: number, decimals: number) => String(Number(value.toFixed(decimals)));

/** A value typed in `unit` -> whole centimeters, or null when blank or not a positive number. */
export function toCm(value: string, unit: LengthUnit): number | null {
  const n = Number(value);
  if (!value.trim() || !Number.isFinite(n) || n <= 0) return null;
  return Math.max(1, Math.round(n * UNITS[unit].cm));
}

/** Centimeters -> a form value in `unit`, at that unit's precision. */
export const fromCm = (cm: number, unit: LengthUnit): string => trim(cm / UNITS[unit].cm, UNITS[unit].decimals);

/** Sensible unit for showing a stored length: meters for trees and large shrubs, centimeters below 1 m. */
export const defaultLengthUnit = (cm?: number | null): LengthUnit => (cm && cm >= 100 ? "m" : "cm");

/** "75 cm (2.5 ft)", "27 m (89 ft)", "25 cm (10 in)"; null when nothing is recorded. */
export function formatLength(cm?: number | null): string | null {
  if (!cm) return null;
  const metric = cm >= 100 ? `${trim(cm / 100, 1)} m` : `${cm} cm`;
  const feet = cm / UNITS.ft.cm;
  const imperial = feet < 1 ? `${Math.round(cm / UNITS.in.cm)} in` : `${trim(feet, feet < 10 ? 1 : 0)} ft`;
  return `${metric} (${imperial})`;
}
