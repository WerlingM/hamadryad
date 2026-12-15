import { PencilLine, type LucideIcon } from "lucide-react";
import { layerFeatures } from "../../lib/featureLayer";
import type { EditableFeature, FeatureEditStore } from "../../stores/featureEditStore";
import { BUSY_MESSAGES, useMapMode } from "../../stores/mapMode";
import { button } from "../ui/styles";

interface LayerToggleProps<F extends EditableFeature, T extends string> {
  store: FeatureEditStore<F, T>;
  layer: { featureCollection?: unknown; updatedAt: string } | null | undefined;
  editable: boolean;
  label: string;
  icon: LucideIcon;
  /** Edit button text before the layer exists and after, e.g. "Sketch irrigation" and "Edit irrigation". */
  createLabel: string;
  editLabel: string;
}

/** Map toolbar buttons for a feature layer: show/hide it, and start editing it. */
export function LayerToggle<F extends EditableFeature, T extends string>(props: LayerToggleProps<F, T>) {
  const { store, layer, editable, label, icon: Icon, createLabel, editLabel } = props;
  const { visible, setVisible, editing, startEditing } = store();
  const busy = BUSY_MESSAGES[useMapMode()];
  if (editing) return null;
  const action = layer ? editLabel : createLabel;

  return (
    <>
      <button
        aria-pressed={visible}
        aria-label={label}
        onClick={() => setVisible(!visible)}
        style={{
          ...button,
          background: visible ? "var(--color-primary)" : "var(--color-surface)",
          color: visible ? "var(--color-on-primary)" : "var(--color-text)",
        }}
      >
        <Icon size={16} aria-hidden />
        <span className="map-toolbar__text">{label}</span>
      </button>
      {editable && (
        <button
          style={button}
          aria-label={action}
          disabled={!!busy}
          title={busy ?? undefined}
          onClick={() => startEditing(layerFeatures<F>(layer?.featureCollection), layer?.updatedAt ?? null)}
        >
          <PencilLine size={16} aria-hidden />
          <span className="map-toolbar__text">{action}</span>
        </button>
      )}
    </>
  );
}
