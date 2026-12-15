import { Droplets, PencilLine } from "lucide-react";
import { layerFeatures } from "../../lib/irrigation";
import { useIrrigationStore } from "../../stores/irrigationStore";
import { BUSY_MESSAGES, useMapMode } from "../../stores/mapMode";
import type { IrrigationLayerFieldsFragment } from "../../gql/graphql";
import { button } from "../ui/styles";

interface IrrigationToggleProps {
  layer: IrrigationLayerFieldsFragment | null | undefined;
  editable: boolean;
}

/** Map toolbar buttons: show/hide the irrigation sketch, and start editing it. */
export function IrrigationToggle({ layer, editable }: IrrigationToggleProps) {
  const { visible, setVisible, editing, startEditing } = useIrrigationStore();
  const busy = BUSY_MESSAGES[useMapMode()];
  if (editing) return null;

  return (
    <>
      <button
        aria-pressed={visible}
        aria-label="Irrigation"
        onClick={() => setVisible(!visible)}
        style={{
          ...button,
          background: visible ? "var(--color-primary)" : "var(--color-surface)",
          color: visible ? "var(--color-on-primary)" : "var(--color-text)",
        }}
      >
        <Droplets size={16} aria-hidden />
        <span className="map-toolbar__text">Irrigation</span>
      </button>
      {editable && (
        <button
          style={button}
          aria-label={layer ? "Edit irrigation" : "Sketch irrigation"}
          disabled={!!busy}
          title={busy ?? undefined}
          onClick={() => startEditing(layerFeatures(layer?.featureCollection), layer?.updatedAt ?? null)}
        >
          <PencilLine size={16} aria-hidden />
          <span className="map-toolbar__text">{layer ? "Edit irrigation" : "Sketch irrigation"}</span>
        </button>
      )}
    </>
  );
}
