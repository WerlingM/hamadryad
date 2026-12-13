import { Link } from "react-router-dom";
import type { CatalogSpeciesSummaryFragment } from "../../gql/graphql";
import { formatLength } from "../../lib/lengthUnits";
import { MoistureIcon, SunlightIcon } from "../ui/ConditionIcons";
import { card, muted, row } from "../ui/styles";
import { BloomCalendar } from "./BloomCalendar";
import { TagList } from "./TagList";

/** One catalog search result, linking to the species detail page. */
export function SpeciesCard({ species }: { species: CatalogSpeciesSummaryFragment }) {
  const height = formatLength(species.matureHeightCm);
  const spread = formatLength(species.matureSpreadCm);
  const size = [height && `${height} tall`, spread && `${spread} wide`].filter(Boolean).join(", ");

  return (
    <div style={{ ...card, display: "grid", gap: "8px" }}>
      <div style={{ ...row, justifyContent: "space-between", alignItems: "flex-start" }}>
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
        <div style={{ ...row, gap: "12px" }}>
          <SunlightIcon value={species.sunlight} />
          <MoistureIcon value={species.moisture} align="end" />
        </div>
      </div>
      <div style={{ ...row, flexWrap: "wrap", gap: "4px 20px" }}>
        <BloomCalendar start={species.bloomMonthStart} end={species.bloomMonthEnd} />
        {size && <span style={{ ...muted, margin: 0, fontSize: "0.95rem" }}>{size}</span>}
      </div>
      <TagList tags={species.tags} />
    </div>
  );
}
