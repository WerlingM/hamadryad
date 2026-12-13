import { Link } from "react-router-dom";
import type { CatalogSpeciesSummaryFragment } from "../../gql/graphql";
import { MOISTURE_EXT_LABELS, SUNLIGHT_EXT_LABELS, formatBloom } from "../../lib/catalogAttributes";
import { formatLength } from "../../lib/lengthUnits";
import { card, muted } from "../ui/styles";
import { TagList } from "./TagList";

/** One catalog search result, linking to the species detail page. */
export function SpeciesCard({ species }: { species: CatalogSpeciesSummaryFragment }) {
  const bloom = formatBloom(species.bloomMonthStart, species.bloomMonthEnd);
  const height = formatLength(species.matureHeightCm);
  const spread = formatLength(species.matureSpreadCm);
  const facts = [
    SUNLIGHT_EXT_LABELS[species.sunlight],
    MOISTURE_EXT_LABELS[species.moisture],
    bloom && `Blooms ${bloom}`,
    height && `${height} tall`,
    spread && `${spread} wide`,
  ].filter(Boolean);

  return (
    <Link to={`/catalog/${species.id}`} style={{ color: "inherit", textDecoration: "none" }}>
      <div style={card}>
        <strong>{species.commonName}</strong> <em style={{ color: "var(--color-text-muted)" }}>{species.scientificName}</em>
        <p style={muted}>{facts.join(" · ")}</p>
        <TagList tags={species.tags} />
      </div>
    </Link>
  );
}
