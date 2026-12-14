import { useState, type FormEvent } from "react";
import type { MoistureExt, SunlightExt } from "../../gql/graphql";
import { errorMessage } from "../../lib/errors";
import {
  MONTHS,
  MOISTURE_EXT_LABELS,
  MOISTURE_EXT_VALUES,
  SUNLIGHT_EXT_LABELS,
  SUNLIGHT_EXT_VALUES,
} from "../../lib/catalogAttributes";
import type { LengthUnit } from "../../lib/lengthUnits";
import { button, errorText, field, input, primaryButton, row } from "../ui/styles";
import { AppearanceFields, type AppearanceValues } from "./AppearanceFields";
import { ExternalLinksField, type LinkValue } from "./ExternalLinksField";
import { LengthField } from "./LengthField";

export interface SpeciesFormValues extends AppearanceValues {
  commonName: string;
  scientificName: string;
  description: string;
  nativeRange: string;
  sunlight: SunlightExt;
  moisture: MoistureExt;
  /** Month number as a string, or "" for none (select values). */
  bloomMonthStart: string;
  bloomMonthEnd: string;
  /** Height and spread as typed, in their units; converted to centimeters on save. */
  matureHeight: string;
  heightUnit: LengthUnit;
  matureSpread: string;
  spreadUnit: LengthUnit;
  /** Comma-separated. */
  tags: string;
  externalLinks: LinkValue[];
}

export const EMPTY_SPECIES: SpeciesFormValues = {
  commonName: "",
  scientificName: "",
  description: "",
  nativeRange: "",
  sunlight: "FULL_SUN",
  moisture: "AVERAGE",
  form: "",
  nativeStatus: "",
  bloomColor: "",
  symbolPattern: "",
  symbolColor: "",
  bloomMonthStart: "",
  bloomMonthEnd: "",
  matureHeight: "",
  heightUnit: "ft",
  matureSpread: "",
  spreadUnit: "ft",
  tags: "",
  externalLinks: [],
};

interface SpeciesFormProps {
  initial: SpeciesFormValues;
  submitLabel: string;
  onSubmit: (values: SpeciesFormValues) => Promise<void>;
  onCancel: () => void;
}

function MonthSelect({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label style={{ ...field, flex: 1 }}>
      {label}
      <select style={input} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">—</option>
        {MONTHS.map((name, i) => (
          <option key={name} value={String(i + 1)}>
            {name}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Create/edit form for a catalog species. */
export function SpeciesForm({ initial, submitLabel, onSubmit, onCancel }: SpeciesFormProps) {
  const [values, setValues] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof SpeciesFormValues>(key: K, value: SpeciesFormValues[K]) =>
    setValues((v) => ({ ...v, [key]: value }));
  const text = (key: "commonName" | "scientificName" | "description" | "nativeRange" | "tags") => ({
    value: values[key],
    onChange: (e: { target: { value: string } }) => set(key, e.target.value),
  });

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await onSubmit(values);
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div style={row}>
        <label style={{ ...field, flex: 1 }}>
          Common name
          <input style={input} placeholder="Purple Coneflower" required maxLength={200} autoFocus {...text("commonName")} />
        </label>
        <label style={{ ...field, flex: 1 }}>
          Scientific name
          <input style={input} placeholder="Echinacea purpurea" required maxLength={200} {...text("scientificName")} />
        </label>
      </div>
      <div style={row}>
        <label style={{ ...field, flex: 1 }}>
          Sunlight
          <select style={input} value={values.sunlight} onChange={(e) => set("sunlight", e.target.value as SunlightExt)}>
            {SUNLIGHT_EXT_VALUES.map((v) => (
              <option key={v} value={v}>
                {SUNLIGHT_EXT_LABELS[v]}
              </option>
            ))}
          </select>
        </label>
        <label style={{ ...field, flex: 1 }}>
          Moisture
          <select style={input} value={values.moisture} onChange={(e) => set("moisture", e.target.value as MoistureExt)}>
            {MOISTURE_EXT_VALUES.map((v) => (
              <option key={v} value={v}>
                {MOISTURE_EXT_LABELS[v]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <AppearanceFields values={values} onChange={(changes) => setValues((v) => ({ ...v, ...changes }))} />
      <div style={row}>
        <MonthSelect label="Bloom starts" value={values.bloomMonthStart} onChange={(v) => set("bloomMonthStart", v)} />
        <MonthSelect label="Bloom ends" value={values.bloomMonthEnd} onChange={(v) => set("bloomMonthEnd", v)} />
      </div>
      <div style={row}>
        <LengthField
          id="species-height"
          label="Mature height"
          value={values.matureHeight}
          unit={values.heightUnit}
          onChange={(matureHeight, heightUnit) => setValues((v) => ({ ...v, matureHeight, heightUnit }))}
        />
        <LengthField
          id="species-spread"
          label="Mature spread (width)"
          value={values.matureSpread}
          unit={values.spreadUnit}
          onChange={(matureSpread, spreadUnit) => setValues((v) => ({ ...v, matureSpread, spreadUnit }))}
        />
      </div>
      <label style={field}>
        Native range
        <input style={input} placeholder="Eastern North America" maxLength={1000} {...text("nativeRange")} />
      </label>
      <label style={field}>
        Description
        <textarea style={{ ...input, minHeight: "80px", resize: "vertical" }} maxLength={10000} {...text("description")} />
      </label>
      <label style={field}>
        Tags (comma-separated)
        <input style={input} placeholder="pollinator, deer-resistant, rain-garden" {...text("tags")} />
      </label>
      <ExternalLinksField links={values.externalLinks} onChange={(links) => set("externalLinks", links)} />
      {error && <p style={errorText}>{error}</p>}
      <div style={row}>
        <button type="submit" style={primaryButton} disabled={saving}>
          {saving ? "Saving…" : submitLabel}
        </button>
        <button type="button" style={button} onClick={onCancel}>
          Cancel
        </button>
      </div>
    </form>
  );
}
