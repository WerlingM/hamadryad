import { MousePointer2 } from "lucide-react";
import { useSaveSiteLayerMutation } from "../../gql/graphql";
import { toFeatureCollection } from "../../lib/featureLayer";
import { GEOMETRY_GROUPS, SITE_KINDS, kindsFor, type SiteGeometry, type SiteKind } from "../../lib/siteFeatures";

type SiteFeatureGeometry = SiteGeometry["type"];
import { useSiteStore } from "../../stores/siteStore";
import { FeatureLayerEditor } from "../featureLayer/FeatureLayerEditor";
import { Tooltip } from "../ui/Tooltip";
import { input } from "../ui/styles";
import { SiteFeatureDetails } from "./SiteFeatureDetails";

const HINTS: Record<"select" | SiteFeatureGeometry, string> = {
  select: "Click a feature to change it, drag to move it, or drag its corners to reshape.",
  Polygon: "Click to add corners. Click the first corner to finish, Esc to stop.",
  LineString: "Click to add points along the line. Double-click to finish, Esc to stop.",
  Point: "Click on the map to place it. Esc to stop.",
};

/** Site features editor: a picker for what to draw, the selected feature's details, and Save/Cancel. */
export function SiteEditor({ homeId }: { homeId: string }) {
  const { tool, setTool, features, selectedId } = useSiteStore();
  const [save, { loading }] = useSaveSiteLayerMutation({
    update(cache, { data }) {
      const layer = data?.saveSiteLayer;
      if (!layer) return;
      cache.modify({
        id: cache.identify({ __typename: "Home", id: homeId }),
        fields: { siteLayer: (_existing, { toReference }) => toReference({ __typename: "SiteLayer", id: layer.id }) },
      });
    },
  });
  const selected = features.find((f) => f.id === selectedId);
  const hint = tool === "select" ? HINTS.select : HINTS[SITE_KINDS[tool].geometry];

  return (
    <FeatureLayerEditor
      homeId={homeId}
      store={useSiteStore}
      label="Site features editor"
      what="site feature changes"
      details={selected && <SiteFeatureDetails feature={selected} />}
      hint={hint}
      saving={loading}
      save={(items, baseUpdatedAt) => save({ variables: { homeId, featureCollection: toFeatureCollection(items), baseUpdatedAt } })}
      tools={
        <>
          <div role="toolbar" aria-label="Site tools" className="map-editor__tools">
            <Tooltip label="Select and move">
              <button aria-label="Select and move" aria-pressed={tool === "select"} className="map-editor__tool" onClick={() => setTool("select")}>
                <MousePointer2 size={18} />
              </button>
            </Tooltip>
          </div>
          <label>
            <span className="visually-hidden">Draw a site feature</span>
            <select
              style={{ ...input, marginTop: 0, width: "auto" }}
              value={tool === "select" ? "" : tool}
              onChange={(e) => setTool((e.target.value || "select") as SiteKind | "select")}
            >
              <option value="">Draw…</option>
              {GEOMETRY_GROUPS.map(({ geometry, label }) => (
                <optgroup key={geometry} label={label}>
                  {kindsFor(geometry).map((k) => (
                    <option key={k} value={k}>
                      {SITE_KINDS[k].label}
                    </option>
                  ))}
                </optgroup>
              ))}
            </select>
          </label>
        </>
      }
    />
  );
}
