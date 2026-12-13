import type { MoistureExt, SunlightExt } from "../../gql/graphql";
import type { CatalogFilterValues } from "../../components/catalog/CatalogFilters";

/** Catalog filters live in the URL so they survive visiting a species and coming back. */
export function filtersFromParams(params: URLSearchParams): CatalogFilterValues {
  return {
    search: params.get("q") ?? "",
    sunlight: (params.get("sun") ?? "") as SunlightExt | "",
    moisture: (params.get("moist") ?? "") as MoistureExt | "",
    tags: params.getAll("tag"),
  };
}

export function filtersToParams(values: CatalogFilterValues): URLSearchParams {
  const params = new URLSearchParams();
  if (values.search) params.set("q", values.search);
  if (values.sunlight) params.set("sun", values.sunlight);
  if (values.moisture) params.set("moist", values.moisture);
  values.tags.forEach((tag) => params.append("tag", tag));
  return params;
}
