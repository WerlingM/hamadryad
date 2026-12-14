import { Link } from "react-router-dom";
import type { CatalogSpeciesSummaryFragment } from "../../gql/graphql";
import { formatLength } from "../../lib/lengthUnits";
import { PLANT_FORM_LABELS } from "../../lib/plantAppearance";
import { MoistureIcon, SunlightIcon } from "../ui/ConditionIcons";
import { card, muted, row } from "../ui/styles";
import { BloomCalendar } from "./BloomCalendar";
import { NativeStatusBadge } from "./NativeStatusBadge";
import { PlantSymbol } from "./PlantSymbol";
import { TagList } from "./TagList";

/** One catalog search result, linking to the species detail page. */
export function SpeciesCard({ species }: { species: CatalogSpeciesSummaryFragment }) {
  const height = formatLength(species.matureHeightCm);
  const spread = formatLength(species.matureSpreadCm);
  const size = [height && `${height} tall`, spread && `${spread} wide`].filter(Boolean).join(", ");

  return (
    <div style={{ ...card, display: "grid", gap: "8px" }}>
      <div style={{ ...row, justifyContent: "space-between", alignItems: "flex-start" }}>
        <div style={{ ...row, alignItems: "flex-start", gap: "12px" }}>
          <PlantSymbol species={species} size={40} />
          <div>
            <Link
              to={`/catalog/${species.id}`}
              className="title-link"
              style={{ fontFamily: "var(--font-serif)", fontWeight: 700, fontSize: "1.2rem" }}
            >
              {species.commonName}
            </Link>
            <div className="scientific-name">{species.scientificName}</div>
          </div>
        </div>
        <div style={{ ...row, gap: "12px" }}>
          <SunlightIcon value={species.sunlight} />
          <MoistureIcon value={species.moisture} align="end" />
        </div>
      </div>
      <div style={{ ...row, flexWrap: "wrap", gap: "4px 20px" }}>
        <BloomCalendar start={species.bloomMonthStart} end={species.bloomMonthEnd} />
        {species.form && <span style={{ ...muted, margin: 0, fontSize: "0.95rem" }}>{PLANT_FORM_LABELS[species.form]}</span>}
        <NativeStatusBadge status={species.nativeStatus} />
        {size && <span style={{ ...muted, margin: 0, fontSize: "0.95rem" }}>{size}</span>}
      </div>
      <TagList tags={species.tags} />
    </div>
  );
}
