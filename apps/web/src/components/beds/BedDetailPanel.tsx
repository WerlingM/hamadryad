import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Hexagon, Pencil, Printer, Trash2, X } from "lucide-react";
import { useBedDetailQuery, useDeleteBedMutation, useUpdateBedMutation } from "../../gql/graphql";
import { errorMessage } from "../../lib/errors";
import { MOISTURE_LABELS, SUNLIGHT_LABELS } from "../../lib/bedAttributes";
import { MoistureIcon, SunlightIcon } from "../ui/ConditionIcons";
import { ActionMenu } from "../ui/ActionMenu";
import { useHomeOutlet } from "../../pages/homes/homeOutlet";
import { errorText, iconButton, muted, row } from "../ui/styles";
import { BedComments } from "./BedComments";
import { PlantingList } from "../plantings/PlantingList";
import { BedForm, type BedFormValues } from "./BedForm";
import { SunlightSwatch } from "./SunlightSwatch";
import { cannotArrange, startArranging } from "../plants/layoutActions";
import { BUSY_MESSAGES, useMapMode } from "../../stores/mapMode";

/** Side panel for one bed, shown beside the map at /homes/:homeId/beds/:bedId. */
export function BedDetailPanel() {
  const { bedId = "" } = useParams();
  // Keyed so switching beds resets edit mode and errors.
  return <BedDetail key={bedId} bedId={bedId} />;
}

function BedDetail({ bedId }: { bedId: string }) {
  const { home, editable } = useHomeOutlet();
  const navigate = useNavigate();
  const close = () => navigate(`/homes/${home.id}`);

  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { data, loading, error: loadError } = useBedDetailQuery({ variables: { id: bedId } });
  const [updateBed] = useUpdateBedMutation({ refetchQueries: ["Home"] });
  const [deleteBed, { loading: deleting }] = useDeleteBedMutation({
    variables: { id: bedId },
    refetchQueries: ["Home"],
  });
  const bed = data?.bed;
  // The home query's copy carries what arranging needs (positions and plan symbols for every planting).
  const mapBed = home.yards.flatMap((y) => y.beds).find((b) => b.id === bedId);
  const busy = BUSY_MESSAGES[useMapMode()];
  const arrangeBlocked = busy ?? (mapBed ? cannotArrange(mapBed) : "Loading…");

  const handleSave = async ({ description, ...values }: BedFormValues) => {
    await updateBed({ variables: { id: bedId, input: { ...values, description: description || null } } });
    setEditing(false);
  };

  const handleDelete = async () => {
    if (!bed || !window.confirm(`Delete "${bed.name}" and its comments? This cannot be undone.`)) return;
    setError(null);
    try {
      await deleteBed();
      close();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <aside aria-label="Bed details" className="home-map__panel">
      <div style={{ ...row, justifyContent: "space-between", alignItems: "flex-start" }}>
        <h2 style={{ margin: 0 }}>{bed?.name ?? "Bed"}</h2>
        <div style={{ ...row, gap: "2px" }}>
          {bed && editable && !editing && (
            <ActionMenu
              label={`Actions for ${bed.name}`}
              items={[
                arrangeBlocked
                  ? { label: `Arrange plants: ${arrangeBlocked.replace(/\.$/, "").toLowerCase()}`, icon: Hexagon, onSelect: () => undefined, disabled: true }
                  : { label: "Arrange plants on the map", icon: Hexagon, onSelect: () => mapBed && startArranging(mapBed) },
                { label: "Print this bed's planting plan", icon: Printer, onSelect: () => navigate(`/homes/${home.id}/plan?sheet=bed:${bed.id}`) },
                { label: "Edit bed", icon: Pencil, onSelect: () => setEditing(true) },
                { label: "Delete bed", icon: Trash2, onSelect: handleDelete, danger: true, disabled: deleting },
              ]}
            />
          )}
          <button style={iconButton} onClick={close} aria-label="Close bed details">
            <X size={20} aria-hidden />
          </button>
        </div>
      </div>

      {loading && <p>Loading…</p>}
      {loadError && <p style={errorText}>{errorMessage(loadError)}</p>}
      {!loading && !loadError && !bed && <p style={errorText}>Bed not found.</p>}

      {bed && editing && (
        <div style={{ marginTop: "12px" }}>
          <BedForm
            initial={{
              name: bed.name,
              yardId: bed.yard.id,
              sunlight: bed.sunlight,
              moisture: bed.moisture,
              description: bed.description ?? "",
            }}
            yards={home.yards}
            submitLabel="Save"
            onSubmit={handleSave}
            onCancel={() => setEditing(false)}
          />
        </div>
      )}

      {bed && !editing && (
        <>
          <p style={muted}>{bed.yard.name}</p>
          <dl style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "8px 16px", alignItems: "center", margin: "12px 0" }}>
            <dt style={{ color: "var(--color-text-muted)" }}>Sunlight</dt>
            <dd style={{ ...row, margin: 0 }}>
              <SunlightSwatch sunlight={bed.sunlight} />
              <SunlightIcon value={bed.sunlight} />
              {SUNLIGHT_LABELS[bed.sunlight]}
            </dd>
            <dt style={{ color: "var(--color-text-muted)" }}>Moisture</dt>
            <dd style={{ ...row, margin: 0 }}>
              <MoistureIcon value={bed.moisture} />
              {MOISTURE_LABELS[bed.moisture]}
            </dd>
          </dl>
          {bed.description && <p style={{ whiteSpace: "pre-wrap" }}>{bed.description}</p>}
          {error && <p style={errorText}>{error}</p>}
          <PlantingList homeId={home.id} bed={bed} plantings={bed.plantings} editable={editable} />
          <BedComments bedId={bed.id} comments={bed.comments} editable={editable} />
        </>
      )}
    </aside>
  );
}
