import { Trash2 } from "lucide-react";
import { SITE_KINDS, kindsFor, sizeLabel, type SiteFeature, type SiteKind } from "../../lib/siteFeatures";
import { useSiteStore } from "../../stores/siteStore";
import { removeFeature, updateFeature } from "../featureLayer/featureActions";
import { MetersInput } from "../ui/MetersInput";
import { Tooltip } from "../ui/Tooltip";
import { iconButton, input } from "../ui/styles";

const update = (id: string, props: Partial<SiteFeature["properties"]>) => updateFeature(useSiteStore, id, props);

/** Kind, label and (where it has one) size of the selected site feature. */
export function SiteFeatureDetails({ feature }: { feature: SiteFeature }) {
  const { id, geometry, properties } = feature;
  const { kind } = properties;
  const defaultSize = SITE_KINDS[kind].sizeM;

  // A new kind starts at its own default size (a rock's width is no tree's canopy).
  const changeKind = (next: SiteKind) => {
    const size = SITE_KINDS[next].sizeM;
    update(id, size ? { kind: next, sizeM: size } : { kind: next });
  };

  return (
    <div className="feature-props" aria-label="Selected site feature" role="group">
      <div className="feature-props__row">
        <select
          aria-label="Kind"
          value={kind}
          onChange={(e) => changeKind(e.target.value as SiteKind)}
          style={{ ...input, marginTop: 0, width: "auto" }}
        >
          {kindsFor(geometry.type).map((k) => (
            <option key={k} value={k}>
              {SITE_KINDS[k].label}
            </option>
          ))}
        </select>
        <input
          aria-label="Label"
          placeholder={kind === "TREE" ? "Label, e.g. Red maple" : "Label (optional)"}
          maxLength={100}
          value={properties.label ?? ""}
          onChange={(e) => update(id, { label: e.target.value || null })}
          style={{ ...input, marginTop: 0, flex: 1, minWidth: 120 }}
        />
      </div>
      <div className="feature-props__row">
        {defaultSize && (
          <MetersInput
            key={`${id}:${kind}`}
            label={sizeLabel(kind)}
            meters={properties.sizeM ?? defaultSize}
            min={0.1}
            onChange={(sizeM) => update(id, { sizeM: Math.min(40, sizeM) })}
          />
        )}
        <Tooltip label="Delete this feature" align="end" style={{ marginLeft: "auto" }}>
          <button aria-label="Delete this feature" style={{ ...iconButton, color: "var(--color-danger)" }} onClick={() => removeFeature(useSiteStore, id)}>
            <Trash2 size={18} />
          </button>
        </Tooltip>
      </div>
    </div>
  );
}
