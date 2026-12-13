import type { ReactNode } from "react";
import { useCatalogTagsQuery, type MoistureExt, type SunlightExt } from "../../gql/graphql";
import {
  MOISTURE_EXT_LABELS,
  MOISTURE_EXT_VALUES,
  PLANT_TYPE_TAGS,
  SUNLIGHT_EXT_LABELS,
  SUNLIGHT_EXT_VALUES,
} from "../../lib/catalogAttributes";
import { ConditionGlyphs, MOISTURE_ICONS, SUNLIGHT_ICONS } from "../ui/ConditionIcons";
import { input } from "../ui/styles";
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

/** Search box plus rows of toggle chips: sunlight, moisture, plant type, and wildlife/use tags. */
export function CatalogFilters({ values, onChange }: CatalogFiltersProps) {
  const { data } = useCatalogTagsQuery();
  const tags = data?.catalogTags ?? [];
  const set = <K extends keyof CatalogFilterValues>(key: K, value: CatalogFilterValues[K]) =>
    onChange({ ...values, [key]: value });
  const toggleTag = (tag: string) =>
    set("tags", values.tags.includes(tag) ? values.tags.filter((t) => t !== tag) : [...values.tags, tag]);
  const tagChips = (list: string[]) =>
    list.map((tag) => (
      <Chip key={tag} pressed={values.tags.includes(tag)} onClick={() => toggleTag(tag)}>
        {tag}
      </Chip>
    ));

  return (
    <div style={{ marginBottom: "16px", display: "grid", gap: "6px" }}>
      <input
        style={{ ...input, marginTop: 0, marginBottom: "6px" }}
        type="search"
        placeholder="Search by name, range, or description (e.g. coneflower)"
        value={values.search}
        onChange={(e) => set("search", e.target.value)}
        aria-label="Search the catalog"
        autoFocus
      />
      <FilterRow label="Sunlight">
        {SUNLIGHT_EXT_VALUES.map((v) => (
          <Chip key={v} pressed={values.sunlight === v} onClick={() => set("sunlight", values.sunlight === v ? "" : v)}>
            <ConditionGlyphs icons={SUNLIGHT_ICONS[v]} size={14} />
            {SUNLIGHT_EXT_LABELS[v]}
          </Chip>
        ))}
      </FilterRow>
      <FilterRow label="Moisture">
        {MOISTURE_EXT_VALUES.map((v) => (
          <Chip key={v} pressed={values.moisture === v} onClick={() => set("moisture", values.moisture === v ? "" : v)}>
            <ConditionGlyphs icons={MOISTURE_ICONS[v]} size={14} />
            {MOISTURE_EXT_LABELS[v]}
          </Chip>
        ))}
      </FilterRow>
      {tags.length > 0 && (
        <>
          <FilterRow label="Plant type">{tagChips(tags.filter((t) => PLANT_TYPE_TAGS.has(t)))}</FilterRow>
          <FilterRow label="Wildlife and uses">{tagChips(tags.filter((t) => !PLANT_TYPE_TAGS.has(t)))}</FilterRow>
        </>
      )}
    </div>
  );
}

function FilterRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div role="group" aria-label={label} style={{ display: "flex", flexWrap: "wrap", alignItems: "baseline", columnGap: "4px" }}>
      <span style={{ width: "9.5rem", flexShrink: 0, fontWeight: 500 }}>{label}</span>
      <div style={{ flex: "1 1 18rem" }}>{children}</div>
    </div>
  );
}

function Chip({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      style={{ ...(pressed ? selectedChip : tagChip), display: "inline-flex", alignItems: "center", gap: "4px", cursor: "pointer" }}
      aria-pressed={pressed}
      onClick={onClick}
    >
      {children}
    </button>
  );
}
