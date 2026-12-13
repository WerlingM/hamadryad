import { SUNLIGHT_COLORS, SUNLIGHT_LABELS, SUNLIGHT_VALUES } from "../../lib/bedAttributes";
import { ConditionGlyphs, SUNLIGHT_ICONS } from "../ui/ConditionIcons";
import { PARCEL_LINE } from "./mapColors";

/** Explains the map's colors: bed fills by sunlight, and the lot boundary line. */
export function MapLegend({ showParcel }: { showParcel: boolean }) {
  return (
    <div className="map-legend" aria-label="Map legend" role="group">
      {SUNLIGHT_VALUES.map((value) => (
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
    </div>
  );
}
