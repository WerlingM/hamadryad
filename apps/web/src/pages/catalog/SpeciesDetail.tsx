import type { ReactNode } from "react";
import { Link, useParams } from "react-router-dom";
import { useCatalogSpeciesQuery } from "../../gql/graphql";
import { PageLayout } from "../../components/layout/PageLayout";
import { TagList } from "../../components/catalog/TagList";
import { BloomCalendar } from "../../components/catalog/BloomCalendar";
import { MoistureIcon, SunlightIcon } from "../../components/ui/ConditionIcons";
import { button, card, errorText, row } from "../../components/ui/styles";
import { MOISTURE_EXT_LABELS, SUNLIGHT_EXT_LABELS, formatBloom } from "../../lib/catalogAttributes";
import { formatLength } from "../../lib/lengthUnits";
import { useCatalogListPath } from "../../stores/catalogStore";

/** /catalog/:speciesId — everything recorded about one species. */
export function SpeciesDetail() {
  const { speciesId = "" } = useParams();
  const { data, loading, error } = useCatalogSpeciesQuery({ variables: { id: speciesId } });
  const species = data?.catalogSpecies;
  const catalogPath = useCatalogListPath();

  const withIcon = (icon: ReactNode, text: string) => (
    <span style={{ ...row, gap: "8px" }}>
      {icon}
      {text}
    </span>
  );
  const bloom = species && formatBloom(species.bloomMonthStart, species.bloomMonthEnd);

  const facts: [string, ReactNode][] = species
    ? [
        ["Sunlight", withIcon(<SunlightIcon value={species.sunlight} />, SUNLIGHT_EXT_LABELS[species.sunlight])],
        ["Moisture", withIcon(<MoistureIcon value={species.moisture} />, MOISTURE_EXT_LABELS[species.moisture])],
        [
          "Bloom time",
          bloom && (
            <span style={{ display: "grid", gap: "6px", justifyItems: "start" }}>
              {bloom}
              <BloomCalendar start={species.bloomMonthStart} end={species.bloomMonthEnd} large />
            </span>
          ),
        ],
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
          <Link to={`/catalog/${species.id}/edit`} style={button} data-button>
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
          <p className="scientific-name" style={{ marginTop: 0, fontSize: "1.2rem" }}>
            {species.scientificName}
          </p>
          <dl style={{ display: "grid", gridTemplateColumns: "max-content 1fr", gap: "10px 20px", margin: "12px 0" }}>
            {facts
              .filter(([, value]) => value)
              .map(([label, value]) => (
                <div key={label} style={{ display: "contents" }}>
                  <dt style={{ color: "var(--color-text-muted)" }}>{label}</dt>
                  <dd style={{ margin: 0 }}>{value}</dd>
                </div>
              ))}
          </dl>
          {species.description && <p style={{ whiteSpace: "pre-wrap", maxWidth: "68ch" }}>{species.description}</p>}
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
