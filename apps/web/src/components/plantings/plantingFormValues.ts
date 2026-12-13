import type { CatalogSpeciesSummaryFragment, CreatePlantingInput, PlantingFieldsFragment, PlantingStatus } from "../../gql/graphql";
import { parsePrice } from "../../lib/plantingAttributes";
import type { LinkValue } from "../catalog/ExternalLinksField";

export interface PlantingFormValues {
  species: CatalogSpeciesSummaryFragment | null;
  nickname: string;
  quantity: string;
  status: PlantingStatus;
  /** yyyy-mm-dd as typed in a date input, or "". */
  datePlanted: string;
  datePurchased: string;
  source: string;
  /** Dollars as typed, e.g. "12.50". */
  price: string;
  maintenanceNotes: string;
  externalLinks: LinkValue[];
}

export const EMPTY_PLANTING: PlantingFormValues = {
  species: null,
  nickname: "",
  quantity: "1",
  status: "PLANTED",
  datePlanted: "",
  datePurchased: "",
  source: "",
  price: "",
  maintenanceNotes: "",
  externalLinks: [],
};

export const plantingToFormValues = (p: PlantingFieldsFragment): PlantingFormValues => ({
  species: p.species,
  nickname: p.nickname ?? "",
  quantity: String(p.quantity),
  status: p.status,
  datePlanted: p.datePlanted ?? "",
  datePurchased: p.datePurchased ?? "",
  source: p.source ?? "",
  price: p.pricePaidCents == null ? "" : (p.pricePaidCents / 100).toFixed(2),
  maintenanceNotes: p.maintenanceNotes ?? "",
  externalLinks: p.externalLinks.map(({ label, url }) => ({ label, url })),
});

/** Form values -> mutation input. Blank fields become null so editing can clear them. Throws on bad input. */
export function formValuesToInput(v: PlantingFormValues): CreatePlantingInput {
  if (!v.species) throw new Error("Choose a plant from the catalog.");
  const pricePaidCents = parsePrice(v.price);
  if (pricePaidCents === undefined) throw new Error("Enter the price as a dollar amount, e.g. 12.50.");
  return {
    speciesId: v.species.id,
    nickname: v.nickname.trim() || null,
    quantity: Number(v.quantity),
    status: v.status,
    datePlanted: v.datePlanted || null,
    datePurchased: v.datePurchased || null,
    source: v.source.trim() || null,
    pricePaidCents,
    maintenanceNotes: v.maintenanceNotes.trim() || null,
    externalLinks: v.externalLinks,
  };
}
