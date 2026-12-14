import type { BloomColor, NativeStatus, PlantForm, SymbolPattern } from "../../gql/graphql";
import {
  BLOOM_COLORS,
  BLOOM_COLOR_VALUES,
  NATIVE_STATUS_LABELS,
  NATIVE_STATUS_VALUES,
  PLANT_FORM_LABELS,
  PLANT_FORM_VALUES,
  SYMBOL_PATTERN_LABELS,
  SYMBOL_PATTERN_VALUES,
} from "../../lib/plantAppearance";
import { resolveSymbol } from "../../lib/plantSymbol";
import { field, input, row } from "../ui/styles";
import { PlantSymbol } from "./PlantSymbol";

export interface AppearanceValues {
  scientificName: string;
  /** "" for not recorded (select values). */
  form: PlantForm | "";
  nativeStatus: NativeStatus | "";
  bloomColor: BloomColor | "";
  /** "" for automatic. */
  symbolPattern: SymbolPattern | "";
  symbolColor: string;
}

const wrapRow = { ...row, flexWrap: "wrap" as const };

interface AppearanceFieldsProps {
  values: AppearanceValues;
  onChange: (changes: Partial<AppearanceValues>) => void;
}

function Select<T extends string>({
  label,
  value,
  blank,
  options,
  onChange,
}: {
  label: string;
  value: T | "";
  blank: string;
  options: [T, string][];
  onChange: (value: T | "") => void;
}) {
  return (
    <label style={{ ...field, flex: "1 1 9rem" }}>
      {label}
      <select style={input} value={value} onChange={(e) => onChange(e.target.value as T | "")}>
        <option value="">{blank}</option>
        {options.map(([v, text]) => (
          <option key={v} value={v}>
            {text}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Plant form, native status, bloom color, and the plan symbol they produce, with optional overrides. */
export function AppearanceFields({ values, onChange }: AppearanceFieldsProps) {
  const symbolSpecies = {
    scientificName: values.scientificName,
    form: values.form || null,
    bloomColor: values.bloomColor || null,
    symbolPattern: values.symbolPattern || null,
    symbolColor: values.symbolColor || null,
  };
  const auto = resolveSymbol({ ...symbolSpecies, symbolPattern: null, symbolColor: null });

  return (
    <>
      <div style={wrapRow}>
        <Select
          label="Plant form"
          value={values.form}
          blank="Not recorded"
          options={PLANT_FORM_VALUES.map((v) => [v, PLANT_FORM_LABELS[v]])}
          onChange={(form) => onChange({ form })}
        />
        <Select
          label="Native status"
          value={values.nativeStatus}
          blank="Not recorded"
          options={NATIVE_STATUS_VALUES.map((v) => [v, NATIVE_STATUS_LABELS[v]])}
          onChange={(nativeStatus) => onChange({ nativeStatus })}
        />
        <Select
          label="Bloom color"
          value={values.bloomColor}
          blank="None (foliage)"
          options={BLOOM_COLOR_VALUES.map((v) => [v, BLOOM_COLORS[v].label])}
          onChange={(bloomColor) => onChange({ bloomColor })}
        />
      </div>
      <fieldset style={{ border: "1px solid var(--color-border)", borderRadius: "6px", padding: "8px 12px 4px", margin: "8px 0" }}>
        <legend style={{ padding: "0 4px" }}>Plan symbol</legend>
        <div style={{ ...wrapRow, gap: "8px 16px" }}>
          <PlantSymbol species={symbolSpecies} size={64} />
          <Select
            label="Pattern"
            value={values.symbolPattern}
            blank={`Automatic (${SYMBOL_PATTERN_LABELS[auto.pattern]})`}
            options={SYMBOL_PATTERN_VALUES.map((v) => [v, SYMBOL_PATTERN_LABELS[v]])}
            onChange={(symbolPattern) => onChange({ symbolPattern })}
          />
          <div style={{ ...field, flex: "1 1 9rem" }}>
            <label style={{ display: "flex", alignItems: "center", gap: "6px" }}>
              <input
                type="checkbox"
                checked={!!values.symbolColor}
                onChange={(e) => onChange({ symbolColor: e.target.checked ? auto.fill : "" })}
              />
              Custom color
            </label>
            {values.symbolColor && (
              <input
                type="color"
                aria-label="Symbol color"
                value={values.symbolColor}
                onChange={(e) => onChange({ symbolColor: e.target.value })}
                style={{ width: "64px", height: "32px", marginTop: "4px" }}
              />
            )}
          </div>
        </div>
        <p style={{ fontSize: "0.85rem", color: "var(--color-text-muted)", margin: "4px 0 6px" }}>
          Drawn from the plant form and bloom color. Change the pattern or color to tell it apart from a similar species on a plan.
        </p>
      </fieldset>
    </>
  );
}
