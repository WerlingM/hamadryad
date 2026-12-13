import { useState } from "react";
import { useSpeciesPickerQuery, type CatalogSpeciesSummaryFragment } from "../../gql/graphql";
import { useDebounced } from "../../lib/useDebounced";
import { MoistureIcon, SunlightIcon } from "../ui/ConditionIcons";
import { button, input, muted, row } from "../ui/styles";

interface SpeciesPickerProps {
  value: CatalogSpeciesSummaryFragment | null;
  onChange: (species: CatalogSpeciesSummaryFragment | null) => void;
}

/** Search the catalog and pick one species; shows the choice with a way to change it. */
export function SpeciesPicker({ value, onChange }: SpeciesPickerProps) {
  const [search, setSearch] = useState("");
  const term = useDebounced(search.trim());
  const { data, loading } = useSpeciesPickerQuery({ variables: { search: term }, skip: !term || !!value });
  const results = data?.catalog.edges.map((e) => e.node) ?? [];

  if (value) {
    return (
      <div style={{ ...row, justifyContent: "space-between", padding: "8px", border: "1px solid var(--color-border)", borderRadius: "var(--radius)", background: "var(--color-surface)" }}>
        <div>
          <strong style={{ fontFamily: "var(--font-serif)" }}>{value.commonName}</strong>
          <div className="scientific-name" style={{ fontSize: "0.9rem" }}>
            {value.scientificName}
          </div>
        </div>
        <button type="button" style={{ ...button, padding: "4px 10px" }} onClick={() => onChange(null)}>
          Change
        </button>
      </div>
    );
  }

  return (
    <div>
      <input
        style={{ ...input, marginTop: 0 }}
        type="search"
        placeholder="Search the plant catalog, e.g. coneflower"
        aria-label="Search the plant catalog"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        autoFocus
      />
      {term && !loading && results.length === 0 && (
        <p style={muted}>No plants match. Add it to the catalog first, then come back.</p>
      )}
      {results.length > 0 && (
        <ul style={{ listStyle: "none", margin: "4px 0 0", padding: 0, border: "1px solid var(--color-border)", borderRadius: "var(--radius)", background: "var(--color-surface)" }}>
          {results.map((species) => (
            <li key={species.id} style={{ ...row, justifyContent: "space-between", padding: "6px 8px", borderTop: "1px solid var(--color-border-subtle)" }}>
              <button
                type="button"
                onClick={() => onChange(species)}
                style={{ background: "none", border: 0, padding: 0, font: "inherit", textAlign: "left", cursor: "pointer", color: "inherit" }}
              >
                <strong>{species.commonName}</strong>
                <div className="scientific-name" style={{ fontSize: "0.9rem" }}>
                  {species.scientificName}
                </div>
              </button>
              <span style={{ ...row, gap: "8px" }}>
                <SunlightIcon value={species.sunlight} size={16} />
                <MoistureIcon value={species.moisture} size={16} align="end" />
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
