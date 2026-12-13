import { useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { X } from "lucide-react";
import { useBedDetailQuery, useDeleteBedMutation, useUpdateBedMutation } from "../../gql/graphql";
import { errorMessage } from "../../lib/errors";
import { MOISTURE_LABELS, SUNLIGHT_LABELS } from "../../lib/bedAttributes";
import { useHomeOutlet } from "../../pages/homes/homeOutlet";
import { button, dangerButton, errorText, muted, row } from "../ui/styles";
import { BedComments } from "./BedComments";
import { BedForm, type BedFormValues } from "./BedForm";
import { SunlightSwatch } from "./SunlightSwatch";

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
    <aside
      aria-label="Bed details"
      style={{ width: "360px", flexShrink: 0, overflowY: "auto", padding: "16px", background: "var(--color-surface)", borderLeft: "1px solid var(--color-border)" }}
    >
      <div style={{ ...row, justifyContent: "space-between", alignItems: "flex-start" }}>
        <h2 style={{ margin: 0 }}>{bed?.name ?? "Bed"}</h2>
        <button style={{ ...button, padding: "4px" }} onClick={close} aria-label="Close bed details">
          <X size={18} aria-hidden />
        </button>
      </div>

      {loading && <p>Loading…</p>}
      {loadError && <p style={errorText}>{loadError.message}</p>}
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
          <dl style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "4px 12px", margin: "12px 0" }}>
            <dt>Sunlight</dt>
            <dd style={{ margin: 0 }}>
              <SunlightSwatch sunlight={bed.sunlight} />
              {SUNLIGHT_LABELS[bed.sunlight]}
            </dd>
            <dt>Moisture</dt>
            <dd style={{ margin: 0 }}>{MOISTURE_LABELS[bed.moisture]}</dd>
          </dl>
          {bed.description && <p style={{ whiteSpace: "pre-wrap" }}>{bed.description}</p>}
          {editable && (
            <div style={row}>
              <button style={button} onClick={() => setEditing(true)}>
                Edit
              </button>
              <button style={dangerButton} onClick={handleDelete} disabled={deleting}>
                Delete
              </button>
            </div>
          )}
          {error && <p style={errorText}>{error}</p>}
          <BedComments bedId={bed.id} comments={bed.comments} editable={editable} />
        </>
      )}
    </aside>
  );
}
