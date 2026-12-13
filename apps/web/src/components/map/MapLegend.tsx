import { SUNLIGHT_COLORS, SUNLIGHT_LABELS, SUNLIGHT_VALUES } from "../../lib/bedAttributes";
import { ConditionGlyphs, SUNLIGHT_ICONS } from "../ui/ConditionIcons";
import { PARCEL_LINE } from "./mapColors";
import { COLORS } from "../../lib/irrigation";

interface MapLegendProps {
  showBeds: boolean;
  showParcel: boolean;
  showIrrigation?: boolean;
}

/** Explains the map's colors: bed fills by sunlight, the lot boundary, and irrigation pipes and zones. */
export function MapLegend({ showBeds, showParcel, showIrrigation = false }: MapLegendProps) {
  return (
    <div className="map-legend" aria-label="Map legend" role="group">
      {showBeds &&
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
    </div>
  );
}
