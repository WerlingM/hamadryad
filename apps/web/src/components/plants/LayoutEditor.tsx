import { useState } from "react";
import { CirclePlus, Hexagon, MousePointer2, Trash2 } from "lucide-react";
import { useApolloClient } from "@apollo/client";
import { useSaveBedLayoutMutation, type PlacedPlantingFragment } from "../../gql/graphql";
import { inPolygon } from "../../lib/plantLayout";
import { useUnsavedChangesGuard } from "../../lib/useUnsavedChangesGuard";
import { useLayoutStore, type LayoutTool } from "../../stores/layoutStore";
import { Tooltip } from "../ui/Tooltip";
import { button, primaryButton } from "../ui/styles";
import { removePlants } from "./layoutActions";
import { PlantingPicker } from "./PlantingPicker";
import "../map/mapEditor.css";

const TOOLS: { tool: LayoutTool; label: string; icon: typeof Hexagon }[] = [
  { tool: "select", label: "Select and move plants", icon: MousePointer2 },
  { tool: "place", label: "Place one plant", icon: CirclePlus },
  { tool: "fill", label: "Fill an area with plants", icon: Hexagon },
];

const HINTS: Record<LayoutTool, string> = {
  select: "Click a plant to select it, drag to move it, Delete to remove it.",
  place: "Click in the bed to place a plant. Esc to stop.",
  fill: "Click corners around an area, then click the first corner: it fills with plants at the spacing above. Esc to stop.",
};

interface LayoutEditorProps {
  homeId: string;
  bed: { id: string; name: string; plantings: PlacedPlantingFragment[] };
}

/** Floating editor over the map for arranging one bed's plants: which planting, tools, and Save/Cancel. */
export function LayoutEditor({ homeId, bed }: LayoutEditorProps) {
  const client = useApolloClient();
  const { tool, setTool, plants, dirty, selectedId, notice, bedOutline, baseLayoutUpdatedAt, stopEditing } = useLayoutStore();
  const [error, setError] = useState<{ message: string; conflict: boolean } | null>(null);
  const [save, { loading }] = useSaveBedLayoutMutation({ refetchQueries: ["Home", "BedDetail", "PlantingDetail"], awaitRefetchQueries: true });
  useUnsavedChangesGuard(dirty, `/homes/${homeId}`, "plant arrangement changes");

  const plantings = bed.plantings.filter((p) => p.status !== "REMOVED");
  const outside = bedOutline ? plants.filter((p) => !inPolygon(p.position, bedOutline)).length : 0;
  const hint = outside
    ? `${outside} plant${outside === 1 ? " is" : "s are"} outside the bed (ringed in red). Move or remove ${outside === 1 ? "it" : "them"} to save.`
    : (notice ? `${notice} ` : "") + HINTS[tool];

  const onSave = async () => {
    setError(null);
    try {
      await save({
        variables: {
          bedId: bed.id,
          baseLayoutUpdatedAt,
          plantings: plantings.map((p) => ({ plantingId: p.id, positions: plants.filter((pl) => pl.plantingId === p.id).map((pl) => pl.position) })),
        },
      });
      stopEditing();
    } catch (err) {
      const conflict = /CONFLICT/.test(JSON.stringify((err as { graphQLErrors?: unknown }).graphQLErrors ?? ""));
      setError({ message: (err as Error).message, conflict });
    }
  };

  const onCancel = () => {
    if (!dirty || window.confirm("Discard your unsaved plant arrangement?")) stopEditing();
  };

  const onReload = async () => {
    stopEditing();
    await client.refetchQueries({ include: ["Home"] });
  };

  return (
    <div className="map-editor" role="region" aria-label={`Arranging plants in ${bed.name}`}>
      <PlantingPicker plantings={plantings} />
      <div className="map-editor__bar">
        <div role="toolbar" aria-label="Arranging tools" className="map-editor__tools">
          {TOOLS.map(({ tool: t, label, icon: Icon }) => (
            <Tooltip key={t} label={label}>
              <button aria-label={label} aria-pressed={tool === t} className="map-editor__tool" onClick={() => setTool(t)}>
                <Icon size={18} />
              </button>
            </Tooltip>
          ))}
        </div>
        {selectedId && (
          <button style={{ ...button, padding: "4px 10px" }} onClick={() => removePlants([selectedId])}>
            <Trash2 size={16} aria-hidden />
            Remove plant
          </button>
        )}
        <div className="map-editor__actions">
          <button style={button} onClick={onCancel} disabled={loading}>
            Cancel
          </button>
          <button style={primaryButton} onClick={onSave} disabled={loading || !dirty || outside > 0}>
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
