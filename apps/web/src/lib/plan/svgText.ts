import type { XY } from "./planModel";

/** Break text into lines of about `maxChars`, at spaces where possible. */
export function wrapText(text: string, maxChars: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (const word of paragraph.split(/\s+/).filter(Boolean)) {
      if (line && line.length + 1 + word.length > maxChars) {
        lines.push(line);
        line = word;
      } else line = line ? `${line} ${word}` : word;
    }
    lines.push(line);
  }
  return lines;
}

/** Rough width of text in points, for laying out labels (Alegreya Sans averages about half an em). */
export const textWidth = (text: string, fontSize: number) => text.length * fontSize * 0.5;

/** Area-weighted center of a ring; falls back to the average point for degenerate rings. */
export function ringCentroid(ring: XY[]): XY {
  let [a, cx, cy] = [0, 0, 0];
  for (let i = 0; i < ring.length - 1; i++) {
    const [x0, y0] = ring[i];
    const [x1, y1] = ring[i + 1];
    const cross = x0 * y1 - x1 * y0;
    a += cross;
    cx += (x0 + x1) * cross;
    cy += (y0 + y1) * cross;
  }
  if (Math.abs(a) < 1e-9) return [ring.reduce((s, p) => s + p[0], 0) / ring.length, ring.reduce((s, p) => s + p[1], 0) / ring.length];
  return [cx / (3 * a), cy / (3 * a)];
}

/** Where the line from a box's center toward `target` leaves the box. */
export function boxExit([cx, cy]: XY, halfW: number, halfH: number, [tx, ty]: XY): XY {
  const [dx, dy] = [tx - cx, ty - cy];
  if (!dx && !dy) return [cx, cy];
  const t = Math.min(dx ? halfW / Math.abs(dx) : Infinity, dy ? halfH / Math.abs(dy) : Infinity, 1);
  return [cx + dx * t, cy + dy * t];
}

/** An SVG path through some points, closed for rings. */
export const pathOf = (points: XY[], close = false) =>
  points.map(([x, y], i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`).join("") + (close ? "Z" : "");
