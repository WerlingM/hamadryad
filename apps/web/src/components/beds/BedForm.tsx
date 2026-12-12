import { useState, type FormEvent } from "react";
import type { Moisture, Sunlight } from "../../gql/graphql";
import { errorMessage } from "../../lib/errors";
import { MOISTURE_LABELS, MOISTURE_VALUES, SUNLIGHT_LABELS, SUNLIGHT_VALUES } from "../../lib/bedAttributes";
import { button, errorText, field, input, primaryButton, row } from "../ui/styles";

export interface BedFormValues {
  name: string;
  yardId: string;
  sunlight: Sunlight;
  moisture: Moisture;
  description: string;
}

interface BedFormProps {
  initial: BedFormValues;
  yards: { id: string; name: string }[];
  submitLabel: string;
  onSubmit: (values: BedFormValues) => Promise<void>;
  onCancel: () => void;
}

/** Shared form for naming a newly drawn bed and editing an existing one. */
export function BedForm({ initial, yards, submitLabel, onSubmit, onCancel }: BedFormProps) {
  const [values, setValues] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof BedFormValues>(key: K, value: BedFormValues[K]) =>
    setValues((v) => ({ ...v, [key]: value }));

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
      <label style={field}>
        Name
        <input
          style={input}
          placeholder="e.g. Front Rain Garden"
          value={values.name}
          onChange={(e) => set("name", e.target.value)}
          required
          maxLength={200}
          autoFocus
        />
      </label>
      <label style={field}>
        Yard
        <select style={input} value={values.yardId} onChange={(e) => set("yardId", e.target.value)}>
          {yards.map((yard) => (
            <option key={yard.id} value={yard.id}>
              {yard.name}
            </option>
          ))}
        </select>
      </label>
      <div style={row}>
        <label style={{ ...field, flex: 1 }}>
          Sunlight
          <select style={input} value={values.sunlight} onChange={(e) => set("sunlight", e.target.value as Sunlight)}>
            {SUNLIGHT_VALUES.map((v) => (
              <option key={v} value={v}>
                {SUNLIGHT_LABELS[v]}
              </option>
            ))}
          </select>
        </label>
        <label style={{ ...field, flex: 1 }}>
          Moisture
          <select style={input} value={values.moisture} onChange={(e) => set("moisture", e.target.value as Moisture)}>
            {MOISTURE_VALUES.map((v) => (
              <option key={v} value={v}>
                {MOISTURE_LABELS[v]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <label style={field}>
        Description
        <textarea
          style={{ ...input, minHeight: "60px", resize: "vertical" }}
          value={values.description}
          onChange={(e) => set("description", e.target.value)}
          maxLength={5000}
        />
      </label>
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
