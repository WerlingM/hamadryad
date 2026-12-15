import { Trash2 } from "lucide-react";
import { COLORS, COLOR_VALUES, KIND_LABELS, MARKERS, MARKER_VALUES, type IrrigationFeature, type IrrigationMarker } from "../../lib/irrigation";
import { Tooltip } from "../ui/Tooltip";
import { iconButton, input } from "../ui/styles";
import { removeFeature, updateFeature } from "../featureLayer/featureActions";
import { useIrrigationStore } from "../../stores/irrigationStore";

/** Label, color, and (for markers) type of the selected irrigation item. */
export function FeatureProperties({ feature }: { feature: IrrigationFeature }) {
  const { id, geometry, properties } = feature;
  const isMarker = geometry.type === "Point";

  return (
    <div className="feature-props" aria-label="Selected irrigation item" role="group">
      <div className="feature-props__row">
        {isMarker ? (
          <select
            aria-label="Marker type"
            value={properties.markerType ?? "OTHER"}
            onChange={(e) => updateFeature(useIrrigationStore, id, { markerType: e.target.value as IrrigationMarker })}
            style={{ ...input, marginTop: 0, width: "auto" }}
          >
            {MARKER_VALUES.map((m) => (
              <option key={m} value={m}>
                {MARKERS[m].label}
              </option>
            ))}
          </select>
        ) : (
          <strong>{KIND_LABELS[geometry.type]}</strong>
        )}
        <input
          aria-label="Label"
          placeholder={isMarker ? "Label, e.g. Front lawn" : geometry.type === "Polygon" ? "Label, e.g. Zone A" : "Label, e.g. Main line"}
          maxLength={100}
          value={properties.label ?? ""}
          onChange={(e) => updateFeature(useIrrigationStore, id, { label: e.target.value || null })}
          style={{ ...input, marginTop: 0, flex: 1, minWidth: 120 }}
        />
      </div>
      <div className="feature-props__row">
        <div role="radiogroup" aria-label="Color" className="feature-props__colors">
          {COLOR_VALUES.map((c) => (
            <Tooltip key={c} label={COLORS[c].label}>
              <button
                role="radio"
                aria-checked={properties.color === c}
                aria-label={COLORS[c].label}
                className="feature-props__swatch"
                style={{ background: COLORS[c].hex }}
                onClick={() => updateFeature(useIrrigationStore, id, { color: c })}
              />
            </Tooltip>
          ))}
        </div>
        <Tooltip label="Delete this item" align="end" style={{ marginLeft: "auto" }}>
          <button aria-label="Delete this item" style={{ ...iconButton, color: "var(--color-danger)" }} onClick={() => removeFeature(useIrrigationStore, id)}>
            <Trash2 size={18} />
          </button>
        </Tooltip>
      </div>
    </div>
  );
}
