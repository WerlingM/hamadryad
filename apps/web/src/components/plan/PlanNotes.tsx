import { useState, type PointerEvent as ReactPointerEvent, type RefObject } from "react";
import type { PlanNote, XY } from "../../lib/plan/planModel";
import type { Box } from "../../lib/plan/sheetLayout";
import { boxExit, textWidth, wrapText } from "../../lib/plan/svgText";

const FONT = 8;
const LINE_H = 9.5;
const PAD = 2.5;
const INK = "#2d2a24";
const SELECTED = "#c4922a"; // --color-goldenrod

type Part = "label" | "anchor";

interface PlanNotesProps {
  notes: PlanNote[];
  /** The drawing frame: note text is kept inside it. */
  box: Box;
  svgRef: RefObject<SVGSVGElement | null>;
  toSheet: (p: XY) => XY;
  toMeters: (p: XY) => XY;
  editable: boolean;
  selectedId: string | null;
  onSelect: (id: string | null) => void;
  /** A label or anchor dropped somewhere new, in plan meters. */
  onMove: (id: string, part: Part, to: XY) => void;
}

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));

/** Sheet coordinates of a pointer event. */
export function sheetPoint(svg: SVGSVGElement, e: { clientX: number; clientY: number }): XY {
  const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM()?.inverse());
  return [p.x, p.y];
}

/**
 * Notes on the plan: wrapped text on a white ground with a leader line to a dot at the spot it
 * describes. Editors drag the text or (once selected) the dot to move them.
 */
export function PlanNotes({ notes, box, svgRef, toSheet, toMeters, editable, selectedId, onSelect, onMove }: PlanNotesProps) {
  const [drag, setDrag] = useState<{ id: string; part: Part; at: XY; moved: boolean } | null>(null);

  const start = (e: ReactPointerEvent, id: string, part: Part, at: XY) => {
    if (!editable || !svgRef.current) return;
    e.stopPropagation();
    (e.target as Element).setPointerCapture(e.pointerId);
    setDrag({ id, part, at, moved: false });
    onSelect(id);
  };
  const move = (e: ReactPointerEvent) => {
    if (drag && svgRef.current) setDrag({ ...drag, at: sheetPoint(svgRef.current, e), moved: true });
  };
  const end = () => {
    if (drag?.moved) onMove(drag.id, drag.part, toMeters(drag.at));
    setDrag(null);
  };

  return (
    <g fontFamily="var(--font-sans), sans-serif" fontSize={FONT} fill={INK}>
      {notes.map((note) => {
        const anchor = drag?.id === note.id && drag.part === "anchor" ? drag.at : toSheet(note.anchor);
        const lines = wrapText(note.text, 28);
        const halfW = Math.max(...lines.map((l) => textWidth(l, FONT))) / 2 + PAD;
        const halfH = (lines.length * LINE_H) / 2 + PAD;
        const [lx, ly] = drag?.id === note.id && drag.part === "label" ? drag.at : toSheet(note.label);
        // A sheet that shows the spot but not where the text was put (a yard or bed sheet) pulls the text inside the frame.
        const label: XY = [clamp(lx, box.x + halfW + 2, box.x + box.w - halfW - 2), clamp(ly, box.y + halfH + 2, box.y + box.h - halfH - 2)];
        const [ex, ey] = boxExit(label, halfW, halfH, anchor);
        const selected = note.id === selectedId;
        return (
          <g key={note.id}>
            <line x1={ex} y1={ey} x2={anchor[0]} y2={anchor[1]} stroke={INK} strokeWidth={0.6} />
            <circle cx={anchor[0]} cy={anchor[1]} r={1.8} fill={INK} />
            <rect
              x={label[0] - halfW}
              y={label[1] - halfH}
              width={halfW * 2}
              height={halfH * 2}
              fill="#fff"
              fillOpacity={0.88}
              stroke={selected ? SELECTED : "none"}
              strokeWidth={1}
              strokeDasharray="3 2"
              className={[editable && "plan-note__handle", selected && "plan-note__selected"].filter(Boolean).join(" ") || undefined}
              onPointerDown={(e) => start(e, note.id, "label", label)}
              onPointerMove={move}
              onPointerUp={end}
            />
            <text textAnchor="middle" pointerEvents="none">
              {lines.map((line, i) => (
                <tspan key={i} x={label[0]} y={label[1] - halfH + PAD + LINE_H * (i + 0.8)}>
                  {line}
                </tspan>
              ))}
            </text>
            {editable && selected && (
              <circle
                className="plan-note__handle no-print"
                cx={anchor[0]}
                cy={anchor[1]}
                r={5}
                fill="none"
                stroke={SELECTED}
                strokeWidth={1.5}
                pointerEvents="all"
                onPointerDown={(e) => start(e, note.id, "anchor", anchor)}
                onPointerMove={move}
                onPointerUp={end}
              />
            )}
          </g>
        );
      })}
    </g>
  );
}
