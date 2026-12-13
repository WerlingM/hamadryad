import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Plus } from "lucide-react";
import { useCreatePlantingMutation, type Moisture, type PlantingSummaryFragment, type Sunlight } from "../../gql/graphql";
import { button, muted, row } from "../ui/styles";
import { EMPTY_PLANTING } from "./plantingFormValues";
import { PlantingCard } from "./PlantingCard";
import { PlantingForm } from "./PlantingForm";

interface PlantingListProps {
  homeId: string;
  bed: { id: string; sunlight: Sunlight; moisture: Moisture };
  plantings: PlantingSummaryFragment[];
  editable: boolean;
}

/** A bed's plantings, current ones first, removed ones tucked away, plus the add form. */
export function PlantingList({ homeId, bed, plantings, editable }: PlantingListProps) {
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);
  const [createPlanting] = useCreatePlantingMutation({ refetchQueries: ["BedDetail"], awaitRefetchQueries: true });
  const plantingPath = (id: string) => `/homes/${homeId}/beds/${bed.id}/plantings/${id}`;

  const current = plantings.filter((p) => p.status !== "REMOVED");
  const removed = plantings.filter((p) => p.status === "REMOVED");
  const cards = (list: PlantingSummaryFragment[]) => (
    <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
      {list.map((p) => (
        <PlantingCard key={p.id} planting={p} to={plantingPath(p.id)} bed={bed} />
      ))}
    </ul>
  );

  return (
    <section style={{ margin: "16px 0" }}>
      <div style={{ ...row, justifyContent: "space-between" }}>
        <h3 style={{ margin: "0 0 4px" }}>Plantings</h3>
        {editable && !adding && (
          <button style={{ ...button, padding: "4px 10px" }} onClick={() => setAdding(true)}>
            <Plus size={16} aria-hidden />
            Add planting
          </button>
        )}
      </div>
      {adding && (
        <div style={{ padding: "12px", margin: "8px 0", border: "1px solid var(--color-border)", borderRadius: "var(--radius)", background: "var(--color-bg)" }}>
          <PlantingForm
            initial={EMPTY_PLANTING}
            submitLabel="Add planting"
            onCancel={() => setAdding(false)}
            onSubmit={async (input) => {
              const { data } = await createPlanting({ variables: { bedId: bed.id, input } });
              setAdding(false);
              if (data) navigate(plantingPath(data.createPlanting.id));
            }}
          />
        </div>
      )}
      {plantings.length === 0 && !adding && <p style={muted}>Nothing planted here yet.</p>}
      {cards(current)}
      {removed.length > 0 && (
        <details style={{ marginTop: "8px" }}>
          <summary style={{ cursor: "pointer", color: "var(--color-text-muted)" }}>
            {removed.length} removed planting{removed.length === 1 ? "" : "s"}
          </summary>
          {cards(removed)}
        </details>
      )}
    </section>
  );
}
