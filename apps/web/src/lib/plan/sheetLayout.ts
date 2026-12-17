/**
 * Geometry of a printed planting-plan sheet. Everything is in points (1/72 in): the sheet's SVG
 * viewBox is the paper itself, so the plan prints at a true scale when printed at 100%.
 */

export type Paper = "letter" | "legal" | "tabloid";

export const PAPERS: Record<Paper, { label: string; widthIn: number; heightIn: number; panelIn: number }> = {
  letter: { label: "Letter (11 × 8.5 in)", widthIn: 11, heightIn: 8.5, panelIn: 2.8 },
  legal: { label: "Legal (14 × 8.5 in)", widthIn: 14, heightIn: 8.5, panelIn: 3 },
  tabloid: { label: "Tabloid (17 × 11 in)", widthIn: 17, heightIn: 11, panelIn: 3.5 },
};
export const PAPER_VALUES = Object.keys(PAPERS) as Paper[];

export const PT_PER_IN = 72;
const MARGIN_IN = 0.4;
const GAP_IN = 0.2;
/** Room kept clear inside the drawing frame, in points. */
const INSET_PT = 10;

export interface Box {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface SheetFrame {
  width: number;
  height: number;
  /** The bordered plan drawing, left of the panel. */
  drawing: Box;
  /** Title block, legend, north arrow and scale bar, down the right side. */
  panel: Box;
}

export function sheetFrame(paper: Paper): SheetFrame {
  const { widthIn, heightIn, panelIn } = PAPERS[paper];
  const [width, height, margin, gap, panelW] = [widthIn, heightIn, MARGIN_IN, GAP_IN, panelIn].map((n) => n * PT_PER_IN);
  const inner = height - 2 * margin;
  const drawingW = width - 2 * margin - gap - panelW;
  return {
    width,
    height,
    drawing: { x: margin, y: margin, w: drawingW, h: inner },
    panel: { x: margin + drawingW + gap, y: margin, w: panelW, h: inner },
  };
}

const M_PER_FT = 0.3048;
/** Architectural scales (1/2", 1/4", 1/8", 1/16" to the foot) and engineering ones (1" = 10' and up), as feet per inch. */
const FT_PER_IN = [2, 4, 8, 10, 16, 20, 30, 40, 50, 60, 80, 100, 200, 400];
const FRACTION: Record<number, string> = { 2: "1/2", 4: "1/4", 8: "1/8", 16: "1/16" };

export interface PlanScale {
  ftPerIn: number;
  /** Points on paper per meter on the ground. */
  ptPerM: number;
  /** How the scale is written on a plan, e.g. 1/8" = 1'-0" or 1" = 20'. */
  label: string;
}

export function planScale(ftPerIn: number): PlanScale {
  const label = FRACTION[ftPerIn] ? `${FRACTION[ftPerIn]}" = 1'-0"` : `1" = ${ftPerIn}'`;
  return { ftPerIn, ptPerM: PT_PER_IN / (ftPerIn * M_PER_FT), label };
}

/** The largest standard scale at which a `widthM` × `heightM` area fits in `box`. */
export function fitScale(widthM: number, heightM: number, box: Box): PlanScale {
  const room = { w: box.w - 2 * INSET_PT, h: box.h - 2 * INSET_PT };
  const needed = Math.max(widthM / room.w, heightM / room.h) * (PT_PER_IN / M_PER_FT); // feet per inch
  const ftPerIn = FT_PER_IN.find((s) => s >= needed) ?? Math.ceil(needed / 100) * 100;
  return planScale(ftPerIn);
}

/** [minX, minY, maxX, maxY] in local meters (x east, y north). */
export type Bounds = [number, number, number, number];

export const padBounds = ([x0, y0, x1, y1]: Bounds, m: number): Bounds => [x0 - m, y0 - m, x1 + m, y1 + m];

/** Bounds of some points, or null when there are none. */
export function boundsOf(points: [number, number][]): Bounds | null {
  if (!points.length) return null;
  const xs = points.map((p) => p[0]);
  const ys = points.map((p) => p[1]);
  return [Math.min(...xs), Math.min(...ys), Math.max(...xs), Math.max(...ys)];
}

/** Local meters -> sheet points, centering `bounds` in `box` (north up, so y flips). */
export function sheetTransform(bounds: Bounds, box: Box, scale: PlanScale) {
  const [cx, cy] = [(bounds[0] + bounds[2]) / 2, (bounds[1] + bounds[3]) / 2];
  const [ox, oy] = [box.x + box.w / 2, box.y + box.h / 2];
  const k = scale.ptPerM;
  return {
    toSheet: ([x, y]: [number, number]): [number, number] => [ox + (x - cx) * k, oy - (y - cy) * k],
    toMeters: ([px, py]: [number, number]): [number, number] => [cx + (px - ox) / k, cy - (py - oy) / k],
    /** The ground area the box shows, in meters. */
    visible: [cx - box.w / 2 / k, cy - box.h / 2 / k, cx + box.w / 2 / k, cy + box.h / 2 / k] as Bounds,
  };
}

/** A scale bar about `maxPt` long: a round length in feet, in four alternating segments. */
export function scaleBar(scale: PlanScale, maxPt = 110): { feet: number; lengthPt: number } {
  const ptPerFt = scale.ptPerM * M_PER_FT;
  const feet = [1, 2, 4, 5, 10, 20, 40, 50, 100, 200, 400, 500, 1000].filter((f) => f * ptPerFt <= maxPt).pop() ?? 1;
  return { feet, lengthPt: feet * ptPerFt };
}
