import { MousePointer2, Pentagon, Spline } from "lucide-react";
import { useSaveIrrigationLayerMutation } from "../../gql/graphql";
import { MARKERS, MARKER_VALUES } from "../../lib/irrigation";
import { toFeatureCollection } from "../../lib/featureLayer";
import { useIrrigationStore, type IrrigationTool } from "../../stores/irrigationStore";
import { Tooltip } from "../ui/Tooltip";
import { FeatureLayerEditor } from "../featureLayer/FeatureLayerEditor";
import { FeatureProperties } from "./FeatureProperties";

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

/** Irrigation sketch editor: drawing tools, the selected item's properties, and Save/Cancel. */
export function IrrigationEditor({ homeId }: { homeId: string }) {
  const { tool, setTool, features, selectedId } = useIrrigationStore();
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
  const selected = features.find((f) => f.id === selectedId);

  return (
    <FeatureLayerEditor
      homeId={homeId}
      store={useIrrigationStore}
      label="Irrigation editor"
      what="irrigation changes"
      details={selected && <FeatureProperties feature={selected} />}
      hint={HINTS[tool] ?? "Click on the map to place the marker."}
      saving={loading}
      save={(items, baseUpdatedAt) => save({ variables: { homeId, featureCollection: toFeatureCollection(items), baseUpdatedAt } })}
      tools={
        <div role="toolbar" aria-label="Irrigation tools" className="map-editor__tools">
          {TOOLS.map(({ tool: t, label, icon: Icon }) => (
            <Tooltip key={t} label={label}>
              <button aria-label={label} aria-pressed={tool === t} className="map-editor__tool" onClick={() => setTool(t)}>
                <Icon size={18} />
              </button>
            </Tooltip>
          ))}
        </div>
      }
    />
  );
}
