import { MONTH_NAMES } from "../../lib/maintenance";
import { formatBloom } from "../../lib/catalogAttributes";
import type { LegendGroup } from "../../lib/plan/planLegend";
import { scaleBar, type Box, type PlanScale } from "../../lib/plan/sheetLayout";
import { PlantSymbolShapes } from "../catalog/PlantSymbol";

const INK = "#2d2a24";
const MUTED = "#6b665a";
const SERIF = "var(--font-serif), Georgia, serif";
const SANS = "var(--font-sans), sans-serif";

const TITLE_H = 62;
const FOOT_H = 92;

interface PlanPanelProps {
  box: Box;
  title: string;
  subtitle: string;
  address: string;
  scale: PlanScale;
  month: number;
  legend: LegendGroup[];
}

/** Cut text to about what fits in `width` points at `fontSize`. */
const fit = (text: string, width: number, fontSize: number) => {
  const max = Math.floor(width / (fontSize * 0.48));
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
};

/** The plant list: each species' symbol, names and count, shrinking to fit and noting any that don't. */
function Legend({ box, groups }: { box: Box; groups: LegendGroup[] }) {
  const entries = groups.reduce((n, g) => n + g.entries.length, 0);
  const natural = 16 + groups.length * 16 + entries * 20;
  const k = Math.max(0.65, Math.min(1, box.h / natural));
  const [entryH, groupH] = [20 * k, 16 * k];
  const sym = 15 * k;

  let y = box.y + 12;
  let shown = 0;
  const rows: React.ReactNode[] = [
    <text key="head" x={box.x} y={y} fontFamily={SERIF} fontSize={11} fontWeight={700} fill={INK}>
      Plant list
    </text>,
  ];
  y += 6;
  for (const group of groups) {
    if (y + groupH + entryH > box.y + box.h) break;
    y += groupH;
    rows.push(
      <text key={`g-${group.label}`} x={box.x} y={y - 3} fontFamily={SANS} fontSize={8.5 * k} fontWeight={700} fill={MUTED}>
        {group.label}
      </text>
    );
    for (const { species, count } of group.entries) {
      if (y + entryH > box.y + box.h) break;
      const textX = box.x + sym + 6;
      const width = box.w - sym - 6 - 22;
      const bloom = formatBloom(species.bloomMonthStart, species.bloomMonthEnd);
      rows.push(
        <g key={species.id}>
          <g transform={`translate(${box.x} ${y + (entryH - sym) / 2 - 2}) scale(${sym / 100})`}>
            <PlantSymbolShapes species={species} size={sym} />
          </g>
          <text x={textX} y={y + 8 * k} fontFamily={SANS} fontSize={8.5 * k} fill={INK}>
            {fit(species.commonName, width, 8.5 * k)}
          </text>
          <text x={textX} y={y + 16.5 * k} fontFamily={SANS} fontSize={7.5 * k} fontStyle="italic" fill={MUTED}>
            {fit(bloom ? `${species.scientificName}, blooms ${bloom}` : species.scientificName, width, 7.5 * k)}
          </text>
          <text x={box.x + box.w} y={y + 8 * k} fontFamily={SANS} fontSize={8.5 * k} fill={INK} textAnchor="end">
            {count}
          </text>
        </g>
      );
      y += entryH;
      shown++;
    }
  }
  if (shown < entries) {
    rows.push(
      <text key="more" x={box.x} y={box.y + box.h} fontFamily={SANS} fontSize={7.5} fontStyle="italic" fill={MUTED}>
        {entries - shown} more species not listed; print a yard or bed sheet for the full list.
      </text>
    );
  }
  if (!entries) {
    rows.push(
      <text key="none" x={box.x} y={y + 14} fontFamily={SANS} fontSize={8.5} fontStyle="italic" fill={MUTED}>
        No plants placed on this sheet yet.
      </text>
    );
  }
  return <g>{rows}</g>;
}

function NorthArrow({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`} aria-label="North">
      <circle r={13} fill="none" stroke={INK} strokeWidth={0.6} />
      <path d="M0 -11 L5 6 L0 2 L-5 6 Z" fill={INK} />
      <text y={-15} textAnchor="middle" fontFamily={SERIF} fontSize={9} fontWeight={700} fill={INK}>
        N
      </text>
    </g>
  );
}

function ScaleBar({ x, y, scale }: { x: number; y: number; scale: PlanScale }) {
  const { feet, lengthPt } = scaleBar(scale);
  const seg = lengthPt / 4;
  return (
    <g transform={`translate(${x} ${y})`} fontFamily={SANS} fontSize={7} fill={INK}>
      {[0, 1, 2, 3].map((i) => (
        <rect key={i} x={i * seg} y={0} width={seg} height={4} fill={i % 2 ? "#fff" : INK} stroke={INK} strokeWidth={0.5} />
      ))}
      <text x={0} y={13} textAnchor="middle">0</text>
      <text x={lengthPt / 2} y={13} textAnchor="middle">{feet / 2}</text>
      <text x={lengthPt} y={13} textAnchor="middle">{feet} ft</text>
    </g>
  );
}

/** Title block, plant list, north arrow and scale, down the right side of the sheet. */
export function PlanPanel({ box, title, subtitle, address, scale, month, legend }: PlanPanelProps) {
  const footY = box.y + box.h - FOOT_H;
  const printed = new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
  return (
    <g>
      <text x={box.x} y={box.y + 18} fontFamily={SERIF} fontSize={19} fontWeight={700} fill={INK}>
        {fit(title, box.w, 19)}
      </text>
      <text x={box.x} y={box.y + 34} fontFamily={SERIF} fontSize={11} fontStyle="italic" fill={INK}>
        {fit(subtitle, box.w, 11)}
      </text>
      <text x={box.x} y={box.y + 47} fontFamily={SANS} fontSize={8} fill={MUTED}>
        {fit(address, box.w, 8)}
      </text>
      <line x1={box.x} x2={box.x + box.w} y1={box.y + TITLE_H - 6} y2={box.y + TITLE_H - 6} stroke={INK} strokeWidth={1.2} />

      <Legend box={{ x: box.x, y: box.y + TITLE_H, w: box.w, h: footY - box.y - TITLE_H - 12 }} groups={legend} />

      <line x1={box.x} x2={box.x + box.w} y1={footY} y2={footY} stroke={INK} strokeWidth={0.6} />
      <NorthArrow x={box.x + 16} y={footY + 32} />
      <ScaleBar x={box.x + 44} y={footY + 24} scale={scale} />
      <text x={box.x + 44} y={footY + 52} fontFamily={SANS} fontSize={8} fill={INK}>
        Scale {scale.label} when printed at 100%
      </text>
      <text x={box.x} y={footY + 72} fontFamily={SANS} fontSize={8} fill={MUTED}>
        {month ? `Colored to show what blooms in ${MONTH_NAMES[month - 1]}. ` : ""}Plants drawn at mature size.
      </text>
      <text x={box.x} y={footY + 84} fontFamily={SANS} fontSize={7} fill={MUTED}>
        Printed {printed} from Hamadryad
      </text>
    </g>
  );
}
