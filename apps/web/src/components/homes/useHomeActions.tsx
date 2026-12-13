import { useState, type ReactNode } from "react";
import { useNavigate } from "react-router-dom";
import { FileUp, Pencil, Trash2 } from "lucide-react";
import { useDeleteHomeMutation } from "../../gql/graphql";
import type { MapHome } from "../../pages/homes/homeOutlet";
import { errorMessage } from "../../lib/errors";
import { canEdit, isOwner } from "../../lib/roles";
import { ActionMenu, type ActionMenuItem } from "../ui/ActionMenu";
import { button, errorText, muted } from "../ui/styles";
import { useParcelImport } from "./useParcelImport";

/**
 * The home's "⋯" menu (edit, replace lot boundary, delete) per the user's role, and a body
 * with the lot-boundary import prompt and any errors. Both are null for read-only members.
 */
export function useHomeActions(home: MapHome): { menu: ReactNode; body: ReactNode } {
  const navigate = useNavigate();
  const parcel = useParcelImport(home.id);
  const [error, setError] = useState<string | null>(null);
  const [deleteHome, { loading: deleting }] = useDeleteHomeMutation({
    variables: { id: home.id },
    update(cache) {
      cache.evict({ id: cache.identify({ __typename: "Home", id: home.id }) });
      cache.gc();
    },
  });

  const handleDelete = async () => {
    if (!window.confirm(`Delete "${home.name}" and all of its yards? This cannot be undone.`)) return;
    setError(null);
    try {
      await deleteHome();
      navigate("/homes", { replace: true });
    } catch (err) {
      setError(errorMessage(err));
    }
  };

  if (!canEdit(home.myRole)) return { menu: null, body: null };
  const hasParcel = !!home.parcelGeoJson;

  const items: ActionMenuItem[] = [
    { label: "Edit home", icon: Pencil, onSelect: () => navigate(`/homes/${home.id}/edit`) },
  ];
  if (hasParcel) items.push({ label: "Replace lot boundary", icon: FileUp, onSelect: parcel.choose, disabled: parcel.loading });
  if (isOwner(home.myRole)) items.push({ label: "Delete home", icon: Trash2, onSelect: handleDelete, danger: true, disabled: deleting });

  return {
    menu: <ActionMenu label={`Actions for ${home.name}`} items={items} />,
    body: (
      <>
        {parcel.fileInput}
        {!hasParcel && (
          <div style={{ margin: "12px 0" }}>
            <button style={button} onClick={parcel.choose} disabled={parcel.loading}>
              <FileUp size={16} aria-hidden />
              {parcel.loading ? "Importing…" : "Import lot boundary"}
            </button>
            <p style={muted}>Upload a GeoJSON file of your lot, e.g. from your county GIS site.</p>
          </div>
        )}
        {parcel.loading && hasParcel && <p style={muted}>Importing lot boundary…</p>}
        {(error || parcel.error) && <p style={errorText}>{error ?? parcel.error}</p>}
      </>
    ),
  };
}
