import { useMemo } from "react";
import { Link, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useHomeQuery } from "../../gql/graphql";
import { layerFeatures } from "../../lib/featureLayer";
import type { SiteFeature } from "../../lib/siteFeatures";
import { planModel, type PlanScope } from "../../lib/plan/planModel";
import { PAPERS, type Paper } from "../../lib/plan/sheetLayout";
import type { LegendGrouping } from "../../lib/plan/planLegend";
import { useSearchParam } from "../../lib/useSearchParam";
import { canEdit } from "../../lib/roles";
import { PlanSheet } from "../../components/plan/PlanSheet";
import { PlanToolbar } from "../../components/plan/PlanToolbar";
import { PlanNoteBar } from "../../components/plan/PlanNoteBar";
import { usePlanNotes } from "../../components/plan/usePlanNotes";
import { errorText } from "../../components/ui/styles";
import "../../components/plan/plan.css";
import { errorMessage } from "../../lib/errors";

/** "yard:<id>" or "bed:<id>" in the URL; anything else is the whole property. */
function parseScope(value: string): PlanScope {
  const [kind, id] = value.split(":");
  return (kind === "yard" || kind === "bed") && id ? { kind, id } : { kind: "home" };
}

/**
 * A printable planting plan for a property, one yard, or one bed: the plan drawn to scale with
 * its plant list, north arrow and scale bar, plus notes with leader lines.
 */
export default function PlanSheetPage() {
  const { homeId = "" } = useParams();
  const [scopeParam, setScope] = useSearchParam("sheet");
  const [paperParam, setPaper] = useSearchParam("paper");
  const [monthParam, setMonth] = useSearchParam("month");
  const [groupParam, setGrouping] = useSearchParam("group");
  const paper: Paper = paperParam in PAPERS ? (paperParam as Paper) : "tabloid";
  const month = Math.min(12, Math.max(0, Number(monthParam) || 0));
  const grouping: LegendGrouping = groupParam === "moisture" ? "moisture" : "form";
  const scope = parseScope(scopeParam);

  const { data, loading, error } = useHomeQuery({ variables: { id: homeId } });
  const home = data?.home;
  const model = useMemo(
    () => home && planModel({ ...home, site: layerFeatures<SiteFeature>(home.siteLayer?.featureCollection), notes: home.planNotes }),
    [home]
  );
  const notes = usePlanNotes(homeId, model ?? null);

  const yard = scope.kind === "yard" ? home?.yards.find((y) => y.id === scope.id) : undefined;
  const bedId = scope.kind === "bed" ? scope.id : undefined;
  const bedYard = bedId ? home?.yards.find((y) => y.beds.some((b) => b.id === bedId)) : undefined;
  const bed = bedYard?.beds.find((b) => b.id === bedId);
  const sheetName = bed ? `${bed.name}, ${bedYard!.name}` : yard ? yard.name : "Whole property";
  const editable = canEdit(home?.myRole);

  return (
    <div className="plan-page">
      <style>{`@page { size: ${PAPERS[paper].widthIn}in ${PAPERS[paper].heightIn}in; margin: 0; }`}</style>
      <div className="plan-toolbar no-print">
        <Link to={`/homes/${homeId}`} className="plan-toolbar__back">
          <ArrowLeft size={16} aria-hidden />
          Back to the map
        </Link>
        {home && (
          <PlanToolbar
            yards={home.yards}
            sheet={scopeParam}
            onSheet={setScope}
            paper={paper}
            onPaper={(p) => setPaper(p === "tabloid" ? "" : p)}
            month={month}
            onMonth={(m) => setMonth(m ? String(m) : "")}
            grouping={grouping}
            onGrouping={(g) => setGrouping(g === "form" ? "" : g)}
          />
        )}
        {editable && model && (
          <PlanNoteBar
            key={notes.selectedId ?? (notes.pending ? "new" : "none")}
            adding={notes.adding}
            pending={notes.pending}
            selected={notes.selected}
            busy={notes.busy}
            onStartAdding={notes.startAdding}
            onCancel={notes.cancel}
            onCreate={notes.create}
            onSaveText={notes.saveText}
            onDelete={notes.remove}
          />
        )}
        {notes.error && (
          <p role="alert" style={{ ...errorText, flexBasis: "100%", margin: 0 }}>
            {notes.error}
          </p>
        )}
        <p className="plan-toolbar__hint">
          Print at actual size (100%, no "fit to page") on {PAPERS[paper].label.toLowerCase()} paper, and the plan measures true to its scale.
        </p>
      </div>
      {loading && !data && <p className="plan-toolbar">Loading…</p>}
      {error && <p className="plan-toolbar" style={errorText}>{errorMessage(error)}</p>}
      {data && !home && <p className="plan-toolbar" style={errorText}>Home not found.</p>}
      {model && model.plants.length === 0 && (
        <p className="plan-toolbar plan-toolbar__hint no-print">
          No plants are placed on the map yet, so the plan shows only beds and site features. To place them, open a bed on
          the map and choose <strong>Arrange plants on the map</strong> from its ⋯ menu.
        </p>
      )}
      {home && model && (
        <div className="plan-sheet">
          <PlanSheet
            model={model}
            scope={scope}
            paper={paper}
            month={month}
            grouping={grouping}
            title={home.name}
            subtitle={sheetName}
            address={`Planting plan for ${home.address}`}
            notes={{
              editable,
              adding: notes.adding,
              onAddAt: notes.placeAt,
              selectedId: notes.selectedId,
              onSelect: notes.select,
              onMove: notes.move,
            }}
          />
        </div>
      )}
    </div>
  );
}
