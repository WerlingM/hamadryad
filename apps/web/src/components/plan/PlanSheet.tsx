import { useMemo, useRef, type MouseEvent } from "react";
import { legendGroups, type LegendGrouping } from "../../lib/plan/planLegend";
import { scopeBounds, within, type PlanModel, type PlanScope, type XY } from "../../lib/plan/planModel";
import { PAPERS, fitScale, sheetFrame, sheetTransform, type Paper } from "../../lib/plan/sheetLayout";
import { PlanDrawing } from "./PlanDrawing";
import { PlanNotes, sheetPoint } from "./PlanNotes";
import { PlanPanel } from "./PlanPanel";

export interface NoteEditing {
  editable: boolean;
  /** Placing a new note: the next click on the plan picks the spot it points to. */
  adding: boolean;
  onAddAt: (anchor: XY, label: XY) => void;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  onMove: (id: string, part: "label" | "anchor", to: XY) => void;
}

interface PlanSheetProps {
  model: PlanModel;
  scope: PlanScope;
  paper: Paper;
  month: number;
  grouping: LegendGrouping;
  title: string;
  subtitle: string;
  address: string;
  notes: NoteEditing;
}

/** Where a new note's text goes: up and toward the middle of the drawing, so it stays on the sheet. */
const LABEL_OFFSET_PT = 42;

/** One printable planting-plan sheet as SVG, sized in points so it prints at true scale. */
export function PlanSheet({ model, scope, paper, month, grouping, title, subtitle, address, notes }: PlanSheetProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const frame = useMemo(() => sheetFrame(paper), [paper]);
  const { drawing } = frame;

  const layout = useMemo(() => {
    const bounds = scopeBounds(model, scope) ?? [-10, -10, 10, 10];
    const scale = fitScale(bounds[2] - bounds[0], bounds[3] - bounds[1], drawing);
    const transform = sheetTransform(bounds, drawing, scale);
    const plants = model.plants.filter((p) => within(p.at, transform.visible));
    return { scale, ...transform, plants, legend: legendGroups(plants, grouping) };
  }, [model, scope, drawing, grouping]);

  const onClick = (e: MouseEvent<SVGRectElement>) => {
    if (!svgRef.current) return;
    const at = sheetPoint(svgRef.current, e);
    if (!notes.adding) return notes.onSelect(null);
    const toward = at[0] < drawing.x + drawing.w / 2 ? 1 : -1;
    const label: XY = [at[0] + toward * LABEL_OFFSET_PT, at[1] - LABEL_OFFSET_PT];
    notes.onAddAt(layout.toMeters(at), layout.toMeters(label));
  };

  const { widthIn, heightIn } = PAPERS[paper];
  return (
    <svg
      ref={svgRef}
      className={`plan-sheet__svg${notes.adding ? " plan-sheet__svg--adding" : ""}`}
      viewBox={`0 0 ${frame.width} ${frame.height}`}
      style={{ "--sheet-w": `${widthIn}in`, "--sheet-h": `${heightIn}in` } as React.CSSProperties}
      role="img"
      aria-label={`${title}: ${subtitle}`}
    >
      <defs>
        <clipPath id="plan-drawing-clip">
          <rect x={drawing.x} y={drawing.y} width={drawing.w} height={drawing.h} />
        </clipPath>
      </defs>
      <rect width={frame.width} height={frame.height} fill="#fff" />
      <g clipPath="url(#plan-drawing-clip)">
        <rect x={drawing.x} y={drawing.y} width={drawing.w} height={drawing.h} fill="#fbfaf6" onClick={onClick} />
        <g pointerEvents="none">
          <PlanDrawing model={model} plants={layout.plants} toSheet={layout.toSheet} ptPerM={layout.scale.ptPerM} month={month} />
        </g>
        <PlanNotes
          notes={model.notes.filter((n) => within(n.anchor, layout.visible))}
          box={drawing}
          svgRef={svgRef}
          toSheet={layout.toSheet}
          toMeters={layout.toMeters}
          editable={notes.editable && !notes.adding}
          selectedId={notes.selectedId}
          onSelect={notes.onSelect}
          onMove={notes.onMove}
        />
      </g>
      <rect x={drawing.x} y={drawing.y} width={drawing.w} height={drawing.h} fill="none" stroke="#2d2a24" strokeWidth={1} pointerEvents="none" />
      <PlanPanel box={frame.panel} title={title} subtitle={subtitle} address={address} scale={layout.scale} month={month} legend={layout.legend} />
    </svg>
  );
}
