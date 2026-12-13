import { Link, useParams } from "react-router-dom";
import { useCatalogSpeciesQuery } from "../../gql/graphql";
import { PageLayout } from "../../components/layout/PageLayout";
import { TagList } from "../../components/catalog/TagList";
import { button, card, errorText, muted } from "../../components/ui/styles";
import { MOISTURE_EXT_LABELS, SUNLIGHT_EXT_LABELS, formatBloom } from "../../lib/catalogAttributes";
import { formatLength } from "../../lib/lengthUnits";
import { useCatalogListPath } from "../../stores/catalogStore";

/** /catalog/:speciesId — everything recorded about one species. */
export function SpeciesDetail() {
  const { speciesId = "" } = useParams();
  const { data, loading, error } = useCatalogSpeciesQuery({ variables: { id: speciesId } });
  const species = data?.catalogSpecies;
  const catalogPath = useCatalogListPath();

  const facts: [string, string | null][] = species
    ? [
        ["Sunlight", SUNLIGHT_EXT_LABELS[species.sunlight]],
        ["Moisture", MOISTURE_EXT_LABELS[species.moisture]],
        ["Bloom time", formatBloom(species.bloomMonthStart, species.bloomMonthEnd)],
        ["Mature height", formatLength(species.matureHeightCm)],
        ["Mature spread", formatLength(species.matureSpreadCm)],
        ["Native range", species.nativeRange ?? null],
      ]
    : [];

  return (
    <PageLayout
      title={species?.commonName ?? "Species"}
      back={{ to: catalogPath, label: "Plant catalog" }}
      actions={
        species && (
          <Link to={`/catalog/${species.id}/edit`} style={{ ...button, textDecoration: "none", color: "inherit" }}>
            Edit
          </Link>
        )
      }
    >
      {loading && <p>Loading…</p>}
      {error && <p style={errorText}>{error.message}</p>}
      {!loading && !error && !species && <p style={errorText}>Species not found.</p>}
      {species && (
        <div style={card}>
          <p style={{ ...muted, marginTop: 0 }}>
            <em>{species.scientificName}</em>
          </p>
          <dl style={{ display: "grid", gridTemplateColumns: "max-content 1fr", gap: "6px 16px", margin: "12px 0" }}>
            {facts
              .filter(([, value]) => value)
              .map(([label, value]) => (
                <div key={label} style={{ display: "contents" }}>
                  <dt style={{ color: "var(--color-text-muted)" }}>{label}</dt>
                  <dd style={{ margin: 0 }}>{value}</dd>
                </div>
              ))}
          </dl>
          {species.description && <p style={{ whiteSpace: "pre-wrap" }}>{species.description}</p>}
          <TagList tags={species.tags} />
          {species.externalLinks.length > 0 && (
            <ul style={{ paddingLeft: "20px" }}>
              {species.externalLinks.map((link) => (
                <li key={link.url}>
                  <a href={link.url} target="_blank" rel="noopener noreferrer">
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </PageLayout>
  );
}
