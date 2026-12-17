import { SUNLIGHT_COLORS, SUNLIGHT_LABELS, SUNLIGHT_VALUES } from "../../lib/bedAttributes";
import { ConditionGlyphs, SUNLIGHT_ICONS } from "../ui/ConditionIcons";
import { PARCEL_LINE } from "./mapColors";
import { COLORS } from "../../lib/irrigation";
import { SITE_KINDS, type SiteKind } from "../../lib/siteFeatures";
import { MULCH } from "../../lib/plan/planColors";
import { useMapStore } from "../../stores/mapStore";

interface MapLegendProps {
  showBeds: boolean;
  showParcel: boolean;
  showIrrigation?: boolean;
  /** Kinds of site feature on the map, in legend order. */
  siteKinds?: SiteKind[];
}

/** A site kind's swatch: a filled box for areas, a stroke for lines, a dot for points. */
function siteSwatch(kind: SiteKind) {
  const { geometry, fill, stroke } = SITE_KINDS[kind];
  if (geometry === "Polygon") return <span className="map-legend__swatch" style={{ background: fill, outline: `1px solid ${stroke}` }} />;
  if (geometry === "LineString") {
    return <span className={`map-legend__swatch map-legend__swatch--line${kind === "FENCE" ? " map-legend__swatch--dashed" : ""}`} style={{ borderColor: kind === "FENCE" ? stroke : fill }} />;
  }
  return <span className="map-legend__swatch map-legend__swatch--round" style={{ background: fill, borderColor: stroke }} />;
}

/** Explains the map's colors: bed fills by sunlight, the lot boundary, irrigation pipes and zones, and site features. */
export function MapLegend({ showBeds, showParcel, showIrrigation = false, siteKinds = [] }: MapLegendProps) {
  const plan = useMapStore((s) => s.baseLayer === "plan");
  return (
    <div className="map-legend" aria-label="Map legend" role="group">
      {showBeds && plan && (
        <div className="map-legend__item">
          <span className="map-legend__swatch" style={{ background: MULCH.fill, outline: `1px solid ${MULCH.stroke}` }} />
          Bed
        </div>
      )}
      {showBeds &&
        !plan &&
        SUNLIGHT_VALUES.map((value) => (
          <div key={value} className="map-legend__item">
            <span className="map-legend__swatch" style={{ background: SUNLIGHT_COLORS[value] }} />
            <ConditionGlyphs icons={SUNLIGHT_ICONS[value]} size={14} />
            {SUNLIGHT_LABELS[value]}
          </div>
        ))}
      {showParcel && (
        <div className="map-legend__item">
          <span className="map-legend__swatch map-legend__swatch--line" style={{ borderColor: PARCEL_LINE }} />
          Lot boundary
        </div>
      )}
      {showIrrigation && (
        <>
          <div className="map-legend__item">
            <span className="map-legend__swatch map-legend__swatch--line map-legend__swatch--dashed" style={{ borderColor: COLORS.blue.hex }} />
            Irrigation pipe
          </div>
          <div className="map-legend__item">
            <span className="map-legend__swatch map-legend__swatch--zone" style={{ borderColor: COLORS.blue.hex }} />
            Irrigation zone
          </div>
        </>
      )}
      {siteKinds.map((kind) => (
        <div key={kind} className="map-legend__item">
          {siteSwatch(kind)}
          {SITE_KINDS[kind].label}
        </div>
      ))}
    </div>
  );
}
