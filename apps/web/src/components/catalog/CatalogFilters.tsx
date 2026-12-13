import { useCatalogTagsQuery, type MoistureExt, type SunlightExt } from "../../gql/graphql";
import { MOISTURE_EXT_LABELS, MOISTURE_EXT_VALUES, SUNLIGHT_EXT_LABELS, SUNLIGHT_EXT_VALUES } from "../../lib/catalogAttributes";
import { field, input, row } from "../ui/styles";
import { selectedChip, tagChip } from "./TagList";

export interface CatalogFilterValues {
  search: string;
  sunlight: SunlightExt | "";
  moisture: MoistureExt | "";
  tags: string[];
}

export const EMPTY_FILTERS: CatalogFilterValues = { search: "", sunlight: "", moisture: "", tags: [] };

interface CatalogFiltersProps {
  values: CatalogFilterValues;
  onChange: (values: CatalogFilterValues) => void;
}

/** Search box, sunlight/moisture selects, and toggleable tag chips for the catalog browser. */
export function CatalogFilters({ values, onChange }: CatalogFiltersProps) {
  const { data } = useCatalogTagsQuery();
  const set = <K extends keyof CatalogFilterValues>(key: K, value: CatalogFilterValues[K]) =>
    onChange({ ...values, [key]: value });
  const toggleTag = (tag: string) =>
    set("tags", values.tags.includes(tag) ? values.tags.filter((t) => t !== tag) : [...values.tags, tag]);

  return (
    <div style={{ marginBottom: "16px" }}>
      <input
        style={{ ...input, marginTop: 0, marginBottom: "12px" }}
        type="search"
        placeholder="Search by name, range, or description (e.g. coneflower)"
        value={values.search}
        onChange={(e) => set("search", e.target.value)}
        aria-label="Search the catalog"
        autoFocus
      />
      <div style={row}>
        <label style={{ ...field, flex: 1 }}>
          Sunlight
          <select style={input} value={values.sunlight} onChange={(e) => set("sunlight", e.target.value as SunlightExt | "")}>
            <option value="">Any</option>
            {SUNLIGHT_EXT_VALUES.map((v) => (
              <option key={v} value={v}>
                {SUNLIGHT_EXT_LABELS[v]}
              </option>
            ))}
          </select>
        </label>
        <label style={{ ...field, flex: 1 }}>
          Moisture
          <select style={input} value={values.moisture} onChange={(e) => set("moisture", e.target.value as MoistureExt | "")}>
            <option value="">Any</option>
            {MOISTURE_EXT_VALUES.map((v) => (
              <option key={v} value={v}>
                {MOISTURE_EXT_LABELS[v]}
              </option>
            ))}
          </select>
        </label>
      </div>
      {!!data?.catalogTags.length && (
        <div role="group" aria-label="Filter by tag">
          {data.catalogTags.map((tag) => (
            <button
              key={tag}
              type="button"
              style={{ ...(values.tags.includes(tag) ? selectedChip : tagChip), cursor: "pointer" }}
              aria-pressed={values.tags.includes(tag)}
              onClick={() => toggleTag(tag)}
            >
              {tag}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
