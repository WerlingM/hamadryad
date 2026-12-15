import { useState, type ReactNode } from "react";
import { useApolloClient } from "@apollo/client";
import type { EditableFeature, FeatureEditStore } from "../../stores/featureEditStore";
import { useUnsavedChangesGuard } from "../../lib/useUnsavedChangesGuard";
import { button, primaryButton } from "../ui/styles";
import "../map/mapEditor.css";
import "./featureProps.css";

interface FeatureLayerEditorProps<F extends EditableFeature, T extends string> {
  homeId: string;
  store: FeatureEditStore<F, T>;
  /** Accessible name of the editor, e.g. "Irrigation editor". */
  label: string;
  /** What unsaved work is called in warnings, e.g. "irrigation changes". */
  what: string;
  tools: ReactNode;
  /** The selected item's details, if any. */
  details: ReactNode;
  hint: string;
  saving: boolean;
  save: (features: F[], baseUpdatedAt: string | null) => Promise<unknown>;
}

/** Floating editor over the map for a feature layer: tools, the selected item, Save and Cancel, and conflicts. */
export function FeatureLayerEditor<F extends EditableFeature, T extends string>(props: FeatureLayerEditorProps<F, T>) {
  const { homeId, store, label, what, tools, details, hint, saving, save } = props;
  const client = useApolloClient();
  const { features, dirty, baseUpdatedAt, stopEditing } = store();
  const [error, setError] = useState<{ message: string; conflict: boolean } | null>(null);
  useUnsavedChangesGuard(dirty, `/homes/${homeId}`, what);

  const onSave = async () => {
    setError(null);
    try {
      await save(features, baseUpdatedAt);
      stopEditing();
    } catch (err) {
      const conflict = /CONFLICT/.test(JSON.stringify((err as { graphQLErrors?: unknown }).graphQLErrors ?? ""));
      setError({ message: (err as Error).message, conflict });
    }
  };

  const onCancel = () => {
    if (!dirty || window.confirm(`Discard your unsaved ${what}?`)) stopEditing();
  };

  const onReload = async () => {
    stopEditing();
    await client.refetchQueries({ include: ["Home"] });
  };

  return (
    <div className="map-editor" role="region" aria-label={label}>
      {details}
      <div className="map-editor__bar">
        {tools}
        <div className="map-editor__actions">
          <button style={button} onClick={onCancel} disabled={saving}>
            Cancel
          </button>
          <button style={primaryButton} onClick={onSave} disabled={saving || !dirty}>
            {saving ? "Saving…" : "Save"}
          </button>
        </div>
      </div>
      <p className="map-editor__hint">{dirty ? `${hint} Unsaved changes.` : hint}</p>
      {error && (
        <p className="map-editor__error" role="alert">
          {error.message}{" "}
          {error.conflict && (
            <button style={{ ...button, padding: "2px 8px" }} onClick={onReload}>
              Discard mine and reload
            </button>
          )}
        </p>
      )}
    </div>
  );
}
