import { Droplets, PencilLine } from "lucide-react";
import { layerFeatures } from "../../lib/irrigation";
import { useIrrigationStore } from "../../stores/irrigationStore";
import { useMapStore } from "../../stores/mapStore";
import type { IrrigationLayerFieldsFragment } from "../../gql/graphql";
import { button } from "../ui/styles";

interface IrrigationToggleProps {
  layer: IrrigationLayerFieldsFragment | null | undefined;
  editable: boolean;
}

/** Map toolbar buttons: show/hide the irrigation sketch, and start editing it. */
export function IrrigationToggle({ layer, editable }: IrrigationToggleProps) {
  const { visible, setVisible, editing, startEditing } = useIrrigationStore();
  const drawingBed = useMapStore((s) => s.draw.step !== "idle");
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
          disabled={drawingBed}
          title={drawingBed ? "Finish drawing the bed first" : undefined}
          onClick={() => startEditing(layerFeatures(layer?.featureCollection), layer?.updatedAt ?? null)}
        >
          <PencilLine size={16} aria-hidden />
          <span className="map-toolbar__text">{layer ? "Edit irrigation" : "Sketch irrigation"}</span>
        </button>
      )}
    </>
  );
}
