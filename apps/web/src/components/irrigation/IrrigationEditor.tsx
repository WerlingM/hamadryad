import { useState } from "react";
import { MousePointer2, Pentagon, Spline } from "lucide-react";
import { useApolloClient } from "@apollo/client";
import { useSaveIrrigationLayerMutation } from "../../gql/graphql";
import { MARKERS, MARKER_VALUES, toFeatureCollection } from "../../lib/irrigation";
import { useIrrigationStore, type IrrigationTool } from "../../stores/irrigationStore";
import { Tooltip } from "../ui/Tooltip";
import { button, primaryButton } from "../ui/styles";
import { FeatureProperties } from "./FeatureProperties";
import "../map/mapEditor.css";
import "./irrigation.css";
import { useUnsavedChangesGuard } from "../../lib/useUnsavedChangesGuard";

const TOOLS: { tool: IrrigationTool; label: string; icon: typeof Spline }[] = [
  { tool: "select", label: "Select and move", icon: MousePointer2 },
  { tool: "line", label: "Draw a pipe (double-click to finish)", icon: Spline },
  { tool: "zone", label: "Draw a zone (click the first point to finish)", icon: Pentagon },
  ...MARKER_VALUES.map((m) => ({ tool: m, label: `Place a ${MARKERS[m].label.toLowerCase()}`, icon: MARKERS[m].icon })),
];

const HINTS: Partial<Record<IrrigationTool, string>> = {
  select: "Click an item to label it, drag to move it, or drag its points to reshape.",
  line: "Click to add points along the pipe. Double-click to finish, Esc to stop.",
  zone: "Click to add corners. Click the first corner to finish, Esc to stop.",
};

/** Floating editor over the map: drawing tools, the selected item's properties, and Save/Cancel. */
export function IrrigationEditor({ homeId }: { homeId: string }) {
  const client = useApolloClient();
  const { tool, setTool, features, selectedId, dirty, baseUpdatedAt, stopEditing } = useIrrigationStore();
  const [error, setError] = useState<{ message: string; conflict: boolean } | null>(null);
  const [save, { loading }] = useSaveIrrigationLayerMutation({
    update(cache, { data }) {
      const layer = data?.saveIrrigationLayer;
      if (!layer) return;
      cache.modify({
        id: cache.identify({ __typename: "Home", id: homeId }),
        fields: { irrigationLayer: (_existing, { toReference }) => toReference({ __typename: "IrrigationLayer", id: layer.id }) },
      });
    },
  });
  useUnsavedChangesGuard(dirty, `/homes/${homeId}`, "irrigation changes");

  const selected = features.find((f) => f.id === selectedId);
  const hint = HINTS[tool] ?? "Click on the map to place the marker.";

  const onSave = async () => {
    setError(null);
    try {
      await save({ variables: { homeId, featureCollection: toFeatureCollection(features), baseUpdatedAt } });
      stopEditing();
    } catch (err) {
      const conflict = /CONFLICT/.test(JSON.stringify((err as { graphQLErrors?: unknown }).graphQLErrors ?? ""));
      setError({ message: (err as Error).message, conflict });
    }
  };

  const onCancel = () => {
    if (!dirty || window.confirm("Discard your unsaved irrigation changes?")) stopEditing();
  };

  const onReload = async () => {
    stopEditing();
    await client.refetchQueries({ include: ["Home"] });
  };

  return (
    <div className="map-editor" role="region" aria-label="Irrigation editor">
      {selected && <FeatureProperties feature={selected} />}
      <div className="map-editor__bar">
        <div role="toolbar" aria-label="Irrigation tools" className="map-editor__tools">
          {TOOLS.map(({ tool: t, label, icon: Icon }) => (
            <Tooltip key={t} label={label}>
              <button aria-label={label} aria-pressed={tool === t} className="map-editor__tool" onClick={() => setTool(t)}>
                <Icon size={18} />
              </button>
            </Tooltip>
          ))}
        </div>
        <div className="map-editor__actions">
          <button style={button} onClick={onCancel} disabled={loading}>
            Cancel
          </button>
          <button style={primaryButton} onClick={onSave} disabled={loading || !dirty}>
            {loading ? "Saving…" : "Save"}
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
