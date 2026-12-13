import { useNavigate } from "react-router-dom";
import { useCreateBedMutation } from "../../gql/graphql";
import { useMapStore } from "../../stores/mapStore";
import { useIrrigationStore } from "../../stores/irrigationStore";
import { button, card, muted, primaryButton } from "../ui/styles";
import { BedForm, type BedFormValues } from "./BedForm";

interface AddBedPanelProps {
  homeId: string;
  yards: { id: string; name: string }[];
}

/** Sidebar steps for adding a bed: start drawing, then name it and pick its yard. */
export function AddBedPanel({ homeId, yards }: AddBedPanelProps) {
  const navigate = useNavigate();
  const draw = useMapStore((s) => s.draw);
  const { startDrawing, resetDrawing } = useMapStore.getState();
  const editingIrrigation = useIrrigationStore((s) => s.editing);
  const [createBed] = useCreateBedMutation({ refetchQueries: ["Home"], awaitRefetchQueries: true });

  if (yards.length === 0) return <p style={muted}>Add a yard below before drawing beds.</p>;

  if (draw.step === "idle") {
    return (
      <>
        <button style={primaryButton} onClick={startDrawing} disabled={editingIrrigation}>
          Draw a bed
        </button>
        {editingIrrigation && <p style={muted}>Save or cancel the irrigation sketch to draw a bed.</p>}
      </>
    );
  }

  if (draw.step === "drawing") {
    return (
      <div style={card}>
        <strong>Drawing a bed</strong>
        <p style={muted}>
          Click on the map to place each corner. Click the first point again to finish. Press Esc to cancel.
        </p>
        <button style={button} onClick={resetDrawing}>
          Cancel
        </button>
      </div>
    );
  }

  const handleCreate = async ({ yardId, description, ...values }: BedFormValues) => {
    const { data } = await createBed({
      variables: { yardId, input: { ...values, description: description || null, geometry: draw.outline } },
    });
    resetDrawing();
    if (data) navigate(`/homes/${homeId}/beds/${data.createBed.id}`);
  };

  return (
    <div style={card}>
      <h3 style={{ marginTop: 0 }}>New bed</h3>
      <p style={muted}>
        Not quite right?{" "}
        <button style={{ ...button, padding: "2px 8px" }} onClick={startDrawing}>
          Redraw
        </button>
      </p>
      <BedForm
        initial={{ name: "", yardId: yards[0].id, sunlight: "FULL_SUN", moisture: "AVERAGE", description: "" }}
        yards={yards}
        submitLabel="Save bed"
        onSubmit={handleCreate}
        onCancel={resetDrawing}
      />
    </div>
  );
}
