import { useEffect } from "react";
import { Link, useLocation, useSearchParams } from "react-router-dom";
import { Plus } from "lucide-react";
import { useCatalogQuery, type CatalogFilter } from "../../gql/graphql";
import { PageLayout } from "../../components/layout/PageLayout";
import { CatalogFilters, type CatalogFilterValues } from "../../components/catalog/CatalogFilters";
import { SpeciesCard } from "../../components/catalog/SpeciesCard";
import { button, errorText, muted, primaryButton } from "../../components/ui/styles";
import { useDebounced } from "../../lib/useDebounced";
import { filtersFromParams, filtersToParams } from "./catalogFilterParams";
import { useCatalogStore } from "../../stores/catalogStore";
import { errorMessage } from "../../lib/errors";

const PAGE_SIZE = 20;

const toApiFilter = (values: CatalogFilterValues): CatalogFilter => ({
  search: values.search.trim() || null,
  sunlight: values.sunlight || null,
  moisture: values.moisture || null,
  form: values.form || null,
  nativeStatus: values.nativeStatus || null,
  tags: values.tags.length ? values.tags : null,
});

/** /catalog — search and browse the shared species catalog. */
export function CatalogBrowse() {
  const [params, setParams] = useSearchParams();
  const { search: locationSearch } = useLocation();
  const setLastSearch = useCatalogStore((s) => s.setLastSearch);
  // Remember the filters so "back to catalog" links on other pages can restore them.
  useEffect(() => setLastSearch(locationSearch), [locationSearch, setLastSearch]);
  const values = filtersFromParams(params);
  // Debounce only the typed text; select and tag changes apply immediately.
  const search = useDebounced(values.search);
  const filter = toApiFilter({ ...values, search });

  const { data, previousData, loading, error, fetchMore } = useCatalogQuery({
    variables: { filter, first: PAGE_SIZE },
    notifyOnNetworkStatusChange: true,
  });
  // Keep showing the previous results while a new search loads, to avoid flicker.
  const catalog = (data ?? previousData)?.catalog;
  const edges = catalog?.edges ?? [];

  const loadMore = () => fetchMore({ variables: { after: catalog?.pageInfo.endCursor } });

  return (
    <PageLayout
      title="Plant catalog"
      actions={
        <Link to="/catalog/new" style={primaryButton} data-button>
          <Plus size={16} aria-hidden />
          Add species
        </Link>
      }
    >
      <CatalogFilters values={values} onChange={(next) => setParams(filtersToParams(next), { replace: true })} />
      {error && <p style={errorText}>{errorMessage(error)}</p>}
      {catalog && (
        <p style={muted}>
          {catalog.totalCount === 1 ? "1 species" : `${catalog.totalCount} species`}
          {loading && " · searching…"}
        </p>
      )}
      {!catalog && loading && <p>Loading…</p>}
      {catalog?.totalCount === 0 && !loading && (
        <p style={muted}>
          No species match these filters. Try fewer filters, or{" "}
          <Link to="/catalog/new">add the species</Link> yourself.
        </p>
      )}
      {edges.map(({ node }) => (
        <SpeciesCard key={node.id} species={node} />
      ))}
      {catalog?.pageInfo.hasNextPage && (
        <button type="button" style={button} onClick={loadMore} disabled={loading}>
          {loading ? "Loading…" : "Load more"}
        </button>
      )}
    </PageLayout>
  );
}
