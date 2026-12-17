import { useState } from "react";
import { useCreatePlanNoteMutation, useDeletePlanNoteMutation, useUpdatePlanNoteMutation } from "../../gql/graphql";
import type { PlanModel, XY } from "../../lib/plan/planModel";

/** Note editing on a plan sheet: placing, typing, moving and deleting notes, saved as you go. */
export function usePlanNotes(homeId: string, model: PlanModel | null) {
  const [adding, setAdding] = useState(false);
  const [pending, setPending] = useState<{ anchor: XY; label: XY } | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fail = (err: unknown) => setError((err as Error).message);

  const [create, created] = useCreatePlanNoteMutation({
    update(cache, { data }) {
      const note = data?.createPlanNote;
      if (!note) return;
      cache.modify({
        id: cache.identify({ __typename: "Home", id: homeId }),
        fields: { planNotes: (existing, { toReference }) => [...(Array.isArray(existing) ? existing : []), toReference({ __typename: "PlanNote", id: note.id })] },
      });
    },
  });
  const [update, updated] = useUpdatePlanNoteMutation();
  const [remove, removed] = useDeletePlanNoteMutation({
    update(cache, { data }, { variables }) {
      if (data?.deletePlanNote && variables) cache.evict({ id: cache.identify({ __typename: "PlanNote", id: variables.id }) });
    },
  });

  const lngLat = (p: XY) => model!.toLngLat(p);
  const reset = () => {
    setAdding(false);
    setPending(null);
    setError(null);
  };

  return {
    adding,
    pending: !!pending,
    selected: model?.notes.find((n) => n.id === selectedId) ?? null,
    selectedId,
    busy: created.loading || updated.loading || removed.loading,
    error,
    startAdding: () => {
      reset();
      setSelectedId(null);
      setAdding(true);
    },
    cancel: () => {
      reset();
      setSelectedId(null);
    },
    select: (id: string | null) => {
      if (!adding) setSelectedId(id);
    },
    placeAt: (anchor: XY, label: XY) => {
      setAdding(false);
      setPending({ anchor, label });
    },
    create: (text: string) => {
      if (!pending) return;
      create({ variables: { homeId, input: { text, anchor: lngLat(pending.anchor), label: lngLat(pending.label) } } })
        .then(({ data }) => {
          reset();
          setSelectedId(data?.createPlanNote.id ?? null);
        })
        .catch(fail);
    },
    saveText: (id: string, text: string) => void update({ variables: { id, input: { text } } }).catch(fail),
    move: (id: string, part: "label" | "anchor", to: XY) => void update({ variables: { id, input: { [part]: lngLat(to) } } }).catch(fail),
    remove: (id: string) =>
      void remove({ variables: { id } })
        .then(() => setSelectedId(null))
        .catch(fail),
  };
}
