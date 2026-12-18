import { useState, type ReactNode } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Pencil, Trash2, X } from "lucide-react";
import {
  useAddPlantingCommentMutation,
  useDeletePlantingMutation,
  usePlantingDetailQuery,
  useUpdatePlantingMutation,
  type PlantingFieldsFragment,
} from "../../gql/graphql";
import { errorMessage } from "../../lib/errors";
import { formatDay, formatPrice } from "../../lib/plantingAttributes";
import { useHomeOutlet } from "../../pages/homes/homeOutlet";
import { BloomCalendar } from "../catalog/BloomCalendar";
import { ActionMenu } from "../ui/ActionMenu";
import { CommentLog } from "../ui/CommentLog";
import { MoistureIcon, SunlightIcon } from "../ui/ConditionIcons";
import { errorText, iconButton, row } from "../ui/styles";
import { FitWarning } from "./FitWarning";
import { plantingToFormValues } from "./plantingFormValues";
import { PlantingForm } from "./PlantingForm";
import { PlantingPhotos } from "./PlantingPhotos";
import { StatusBadge } from "./StatusBadge";

/** Side panel for one planting, at /homes/:homeId/beds/:bedId/plantings/:plantingId. */
export function PlantingDetailPanel() {
  const { plantingId = "" } = useParams();
  // Keyed so switching plantings resets edit mode and errors.
  return <PlantingDetail key={plantingId} plantingId={plantingId} />;
}

function PlantingDetail({ plantingId }: { plantingId: string }) {
  const { home, editable } = useHomeOutlet();
  const { bedId = "" } = useParams();
  const navigate = useNavigate();
  const bedPath = `/homes/${home.id}/beds/${bedId}`;

  const [editing, setEditing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { data, loading, error: loadError } = usePlantingDetailQuery({ variables: { id: plantingId } });
  const refetch = { refetchQueries: ["BedDetail"], awaitRefetchQueries: true };
  const [updatePlanting] = useUpdatePlantingMutation(refetch);
  const [deletePlanting, { loading: deleting }] = useDeletePlantingMutation({ variables: { id: plantingId }, ...refetch });
  const [addComment] = useAddPlantingCommentMutation({ refetchQueries: ["PlantingDetail"], awaitRefetchQueries: true });
  const planting = data?.planting;

  const handleDelete = async () => {
    if (!planting || !window.confirm("Delete this planting with its photos and comments? This cannot be undone.")) return;
    setError(null);
    try {
      await deletePlanting();
      navigate(bedPath);
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  return (
    <aside aria-label="Planting details" className="home-map__panel">
      <div style={{ ...row, justifyContent: "space-between" }}>
        <Link to={bedPath} style={{ ...row, gap: "4px" }}>
          <ArrowLeft size={16} aria-hidden />
          {planting?.bed.name ?? "Bed"}
        </Link>
        <div style={{ ...row, gap: "2px" }}>
          {planting && editable && !editing && (
            <ActionMenu
              label="Actions for this planting"
              items={[
                { label: "Edit planting", icon: Pencil, onSelect: () => setEditing(true) },
                { label: "Delete planting", icon: Trash2, onSelect: handleDelete, danger: true, disabled: deleting },
              ]}
            />
          )}
          <button style={iconButton} onClick={() => navigate(`/homes/${home.id}`)} aria-label="Close planting details">
            <X size={20} aria-hidden />
          </button>
        </div>
      </div>

      {loading && <p>Loading…</p>}
      {loadError && <p style={errorText}>{errorMessage(loadError)}</p>}
      {!loading && !loadError && !planting && <p style={errorText}>Planting not found.</p>}

      {planting && editing && (
        <div style={{ marginTop: "12px" }}>
          <PlantingForm
            initial={plantingToFormValues(planting)}
            placed={Array.isArray(planting.positions) ? planting.positions.length : 0}
            submitLabel="Save"
            onCancel={() => setEditing(false)}
            onSubmit={async (input) => {
              await updatePlanting({ variables: { id: planting.id, input } });
              setEditing(false);
            }}
          />
        </div>
      )}

      {planting && !editing && (
        <>
          <PlantingSummary planting={planting} />
          {error && <p style={errorText}>{error}</p>}
          <PlantingPhotos plantingId={planting.id} photos={planting.photos} editable={editable} />
          <CommentLog
            comments={planting.comments}
            editable={editable}
            placeholder="Add a note, e.g. first bloom, pests, how it came through winter"
            onAdd={(body) => addComment({ variables: { plantingId: planting.id, body } })}
          />
        </>
      )}
    </aside>
  );
}

function PlantingSummary({ planting }: { planting: PlantingFieldsFragment }) {
  const { species, bed } = planting;
  const facts: [string, ReactNode][] = [
    ["How many", planting.quantity],
    ["Planted", formatDay(planting.datePlanted)],
    ["Bought", formatDay(planting.datePurchased)],
    ["From", planting.source],
    ["Total paid", formatPrice(planting.pricePaidCents)],
  ];

  return (
    <>
      <h2 style={{ margin: "12px 0 0" }}>{planting.nickname ?? species.commonName}</h2>
      <p className="scientific-name" style={{ margin: "2px 0 8px" }}>
        {planting.nickname && `${species.commonName}, `}
        {species.scientificName}
      </p>
      <div style={{ ...row, gap: "12px", flexWrap: "wrap" }}>
        <StatusBadge status={planting.status} />
        <SunlightIcon value={species.sunlight} />
        <MoistureIcon value={species.moisture} />
        <FitWarning species={species} bed={bed} />
        <Link to={`/catalog/${species.id}`} style={{ fontSize: "0.9rem" }}>
          Catalog entry
        </Link>
      </div>
      <div style={{ margin: "10px 0" }}>
        <BloomCalendar start={species.bloomMonthStart} end={species.bloomMonthEnd} />
      </div>
      <dl style={{ display: "grid", gridTemplateColumns: "auto 1fr", gap: "4px 16px", margin: "12px 0" }}>
        {facts
          .filter(([, value]) => value != null && value !== "")
          .map(([label, value]) => (
            <div key={label} style={{ display: "contents" }}>
              <dt style={{ color: "var(--color-text-muted)" }}>{label}</dt>
              <dd style={{ margin: 0 }}>{value}</dd>
            </div>
          ))}
      </dl>
      {planting.maintenanceNotes && (
        <>
          <h3 style={{ margin: "12px 0 4px" }}>Care notes</h3>
          <p style={{ margin: 0, whiteSpace: "pre-wrap" }}>{planting.maintenanceNotes}</p>
        </>
      )}
      {planting.externalLinks.length > 0 && (
        <ul style={{ paddingLeft: "20px" }}>
          {planting.externalLinks.map((link) => (
            <li key={link.url}>
              <a href={link.url} target="_blank" rel="noopener noreferrer">
                {link.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
