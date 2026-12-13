import { useState } from "react";
import { ChevronDown, ChevronRight, Pencil, Trash2 } from "lucide-react";
import { useDeleteYardMutation, useUpdateYardMutation, type YardFieldsFragment } from "../../gql/graphql";
import { errorMessage } from "../../lib/errors";
import { YARD_LOCATION_LABELS } from "../../lib/yardLocation";
import { card, errorText, muted, row } from "../ui/styles";
import { ActionMenu } from "../ui/ActionMenu";
import { YardForm, type YardFormValues } from "./YardForm";
import { BedList } from "../beds/BedList";

interface YardRowProps {
  homeId: string;
  yard: YardFieldsFragment;
  editable: boolean;
}

export function YardRow({ homeId, yard, editable }: YardRowProps) {
  const [editing, setEditing] = useState(false);
  const [expanded, setExpanded] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [updateYard] = useUpdateYardMutation();
  const [deleteYard, { loading: deleting }] = useDeleteYardMutation({
    variables: { id: yard.id },
    update(cache) {
      cache.evict({ id: cache.identify(yard) });
      cache.gc();
    },
  });

  const handleSave = async (values: YardFormValues) => {
    await updateYard({
      variables: {
        id: yard.id,
        input: { name: values.name, location: values.location, description: values.description || null },
      },
    });
    setEditing(false);
  };

  const handleDelete = async () => {
    const beds = yard.beds.length ? ` and its ${yard.beds.length} bed${yard.beds.length === 1 ? "" : "s"}` : "";
    if (!window.confirm(`Delete "${yard.name}"${beds}? This cannot be undone.`)) return;
    setError(null);
    try {
      await deleteYard();
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  if (editing) {
    return (
      <li style={card}>
        <YardForm
          initial={{ name: yard.name, location: yard.location, description: yard.description ?? "" }}
          submitLabel="Save"
          onSubmit={handleSave}
          onCancel={() => setEditing(false)}
        />
      </li>
    );
  }

  return (
    <li style={card}>
      <div style={{ ...row, justifyContent: "space-between", alignItems: "flex-start" }}>
        <button
          onClick={() => setExpanded((v) => !v)}
          aria-expanded={expanded}
          style={{ background: "none", border: "none", padding: 0, textAlign: "left", cursor: "pointer", font: "inherit" }}
        >
          <strong style={{ ...row, gap: "4px", fontFamily: "var(--font-serif)", fontSize: "1.15rem" }}>
            {expanded ? <ChevronDown size={18} aria-hidden /> : <ChevronRight size={18} aria-hidden />}
            {yard.name}
          </strong>
          <p style={muted}>
            {YARD_LOCATION_LABELS[yard.location]} · {yard.beds.length} {yard.beds.length === 1 ? "bed" : "beds"}
          </p>
        </button>
        {editable && (
          <ActionMenu
            label={`Actions for ${yard.name}`}
            items={[
              { label: "Edit yard", icon: Pencil, onSelect: () => setEditing(true) },
              { label: "Delete yard", icon: Trash2, onSelect: handleDelete, danger: true, disabled: deleting },
            ]}
          />
        )}
      </div>
      {expanded && (
        <div style={{ marginTop: "8px", paddingLeft: "16px" }}>
          {yard.description && <p style={muted}>{yard.description}</p>}
          <BedList homeId={homeId} beds={yard.beds} />
        </div>
      )}
      {error && <p style={errorText}>{error}</p>}
    </li>
  );
}
