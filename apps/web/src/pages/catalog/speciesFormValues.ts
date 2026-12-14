import type { CatalogSpeciesFieldsFragment, CreateCatalogSpeciesInput } from "../../gql/graphql";
import type { SpeciesFormValues } from "../../components/catalog/SpeciesForm";
import { parseTags } from "../../lib/catalogAttributes";
import { defaultLengthUnit, fromCm, toCm } from "../../lib/lengthUnits";

const toInt = (value: string): number | null => (value.trim() ? Number(value) : null);

/** Form state -> mutation input. Every field is sent, so the same input works for create and update. */
export const toSpeciesInput = (values: SpeciesFormValues): CreateCatalogSpeciesInput => ({
  commonName: values.commonName,
  scientificName: values.scientificName,
  description: values.description || null,
  nativeRange: values.nativeRange || null,
  sunlight: values.sunlight,
  moisture: values.moisture,
  form: values.form || null,
  nativeStatus: values.nativeStatus || null,
  bloomColor: values.bloomColor || null,
  symbolPattern: values.symbolPattern || null,
  symbolColor: values.symbolColor || null,
  bloomMonthStart: toInt(values.bloomMonthStart),
  bloomMonthEnd: toInt(values.bloomMonthEnd),
  matureHeightCm: toCm(values.matureHeight, values.heightUnit),
  matureSpreadCm: toCm(values.matureSpread, values.spreadUnit),
  tags: parseTags(values.tags),
  externalLinks: values.externalLinks.map(({ label, url }) => ({ label, url })),
});

/** Stored species -> form state. */
export const toSpeciesFormValues = (species: CatalogSpeciesFieldsFragment): SpeciesFormValues => ({
  commonName: species.commonName,
  scientificName: species.scientificName,
  description: species.description ?? "",
  nativeRange: species.nativeRange ?? "",
  sunlight: species.sunlight,
  moisture: species.moisture,
  form: species.form ?? "",
  nativeStatus: species.nativeStatus ?? "",
  bloomColor: species.bloomColor ?? "",
  symbolPattern: species.symbolPattern ?? "",
  symbolColor: species.symbolColor ?? "",
  bloomMonthStart: species.bloomMonthStart?.toString() ?? "",
  bloomMonthEnd: species.bloomMonthEnd?.toString() ?? "",
  matureHeight: species.matureHeightCm ? fromCm(species.matureHeightCm, defaultLengthUnit(species.matureHeightCm)) : "",
  heightUnit: defaultLengthUnit(species.matureHeightCm),
  matureSpread: species.matureSpreadCm ? fromCm(species.matureSpreadCm, defaultLengthUnit(species.matureSpreadCm)) : "",
  spreadUnit: defaultLengthUnit(species.matureSpreadCm),
  tags: species.tags.join(", "),
  externalLinks: species.externalLinks.map(({ label, url }) => ({ label, url })),
});
