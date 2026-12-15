import { useState, type FormEvent } from "react";
import type { CreatePlantingInput, PlantingStatus } from "../../gql/graphql";
import { errorMessage } from "../../lib/errors";
import { STATUS_LABELS, STATUS_VALUES } from "../../lib/plantingAttributes";
import { ExternalLinksField } from "../catalog/ExternalLinksField";
import { button, errorText, field, input, primaryButton, row } from "../ui/styles";
import { formValuesToInput, type PlantingFormValues } from "./plantingFormValues";
import { SpeciesPicker } from "./SpeciesPicker";

interface PlantingFormProps {
  initial: PlantingFormValues;
  submitLabel: string;
  onSubmit: (input: CreatePlantingInput) => Promise<unknown>;
  onCancel: () => void;
  /** Plants placed on the map; while above zero, the count follows them and can't be typed. */
  placed?: number;
}

/** Add or edit a planting: the species, how many, status, dates, where it came from, and notes. */
export function PlantingForm({ initial, submitLabel, onSubmit, onCancel, placed = 0 }: PlantingFormProps) {
  const [values, setValues] = useState(initial);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const set = <K extends keyof PlantingFormValues>(key: K, value: PlantingFormValues[K]) =>
    setValues((v) => ({ ...v, [key]: value }));

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      await onSubmit(formValuesToInput(values));
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit}>
      <div style={field}>
        <span style={{ display: "block", marginBottom: "4px" }}>Plant</span>
        <SpeciesPicker value={values.species} onChange={(s) => set("species", s)} />
      </div>
      <div style={row}>
        <label style={{ ...field, flex: 1 }}>
          How many
          <input
            style={input}
            type="number"
            min={1}
            max={10000}
            value={values.quantity}
            onChange={(e) => set("quantity", e.target.value)}
            required
            disabled={placed > 0}
            aria-describedby={placed > 0 ? "planting-qty-note" : undefined}
          />
          {placed > 0 && (
            <span id="planting-qty-note" style={{ display: "block", fontSize: "0.8rem", color: "var(--color-text-muted)" }}>
              Set by the {placed} placed on the map
            </span>
          )}
        </label>
        <label style={{ ...field, flex: 2 }}>
          Status
          <select style={input} value={values.status} onChange={(e) => set("status", e.target.value as PlantingStatus)}>
            {STATUS_VALUES.map((s) => (
              <option key={s} value={s}>
                {STATUS_LABELS[s]}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div style={row}>
        <label style={{ ...field, flex: 1 }}>
          Planted on
          <input style={input} type="date" value={values.datePlanted} onChange={(e) => set("datePlanted", e.target.value)} />
        </label>
        <label style={{ ...field, flex: 1 }}>
          Bought on
          <input style={input} type="date" value={values.datePurchased} onChange={(e) => set("datePurchased", e.target.value)} />
        </label>
      </div>
      <div style={row}>
        <label style={{ ...field, flex: 2 }}>
          Bought from
          <input style={input} placeholder="e.g. a local nursery" value={values.source} onChange={(e) => set("source", e.target.value)} maxLength={200} />
        </label>
        <label style={{ ...field, flex: 1 }}>
          Total paid ($)
          <input style={input} inputMode="decimal" placeholder="12.00" value={values.price} onChange={(e) => set("price", e.target.value)} />
        </label>
      </div>
      <label style={field}>
        Nickname (optional)
        <input style={input} placeholder="e.g. The big one by the mailbox" value={values.nickname} onChange={(e) => set("nickname", e.target.value)} maxLength={200} />
      </label>
      <label style={field}>
        Care notes
        <textarea
          style={{ ...input, minHeight: "60px", resize: "vertical" }}
          placeholder="e.g. Cut back in late winter; water weekly the first summer"
          value={values.maintenanceNotes}
          onChange={(e) => set("maintenanceNotes", e.target.value)}
          maxLength={10000}
        />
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
