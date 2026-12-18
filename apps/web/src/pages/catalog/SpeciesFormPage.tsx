import { useNavigate, useParams } from "react-router-dom";
import {
  useCatalogSpeciesQuery,
  useCreateCatalogSpeciesMutation,
  useUpdateCatalogSpeciesMutation,
} from "../../gql/graphql";
import { PageLayout } from "../../components/layout/PageLayout";
import { EMPTY_SPECIES, SpeciesForm, type SpeciesFormValues } from "../../components/catalog/SpeciesForm";
import { errorText } from "../../components/ui/styles";
import { toSpeciesFormValues, toSpeciesInput } from "./speciesFormValues";
import { useCatalogListPath } from "../../stores/catalogStore";
import { errorMessage } from "../../lib/errors";

/** Lists and tag pickers may now be stale (new names, tags, sort positions): drop them. */
function evictCatalogLists(cache: { evict: (o: { fieldName: string }) => boolean; gc: () => string[] }) {
  cache.evict({ fieldName: "catalog" });
  cache.evict({ fieldName: "catalogTags" });
  cache.gc();
}

/** Add a species (/catalog/new) or edit one (/catalog/:speciesId/edit). */
export function SpeciesFormPage() {
  const { speciesId } = useParams();
  const navigate = useNavigate();
  const isEdit = !!speciesId;
  const catalogPath = useCatalogListPath();

  const { data, loading, error } = useCatalogSpeciesQuery({ variables: { id: speciesId ?? "" }, skip: !isEdit });
  const [createSpecies] = useCreateCatalogSpeciesMutation({ update: evictCatalogLists });
  const [updateSpecies] = useUpdateCatalogSpeciesMutation({ update: evictCatalogLists });

  const handleSubmit = async (values: SpeciesFormValues) => {
    const input = toSpeciesInput(values);
    if (isEdit) {
      await updateSpecies({ variables: { id: speciesId, input } });
      navigate(`/catalog/${speciesId}`);
    } else {
      const result = await createSpecies({ variables: { input } });
      const id = result.data?.createCatalogSpecies.id;
      navigate(id ? `/catalog/${id}` : catalogPath);
    }
  };

  const species = data?.catalogSpecies;
  const back = isEdit ? `/catalog/${speciesId}` : catalogPath;

  return (
    <PageLayout
      title={isEdit ? "Edit species" : "Add species"}
      back={{ to: back, label: species?.commonName ?? "Plant catalog" }}
    >
      {isEdit && loading && <p>Loading…</p>}
      {isEdit && error && <p style={errorText}>{errorMessage(error)}</p>}
      {isEdit && !loading && !error && !species && <p style={errorText}>Species not found.</p>}
      {(!isEdit || species) && (
        <SpeciesForm
          initial={species ? toSpeciesFormValues(species) : EMPTY_SPECIES}
          submitLabel={isEdit ? "Save" : "Add to catalog"}
          onSubmit={handleSubmit}
          onCancel={() => navigate(back)}
        />
      )}
    </PageLayout>
  );
}
