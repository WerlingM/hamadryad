import { resolveSymbol } from "../../lib/plantSymbol";
import { EXISTING_TREE_SYMBOL, SITE_KINDS, SITE_KIND_VALUES } from "../../lib/siteFeatures";
import { bloomsIn } from "../../lib/plan/planLegend";
import type { PlanModel, PlanPlant, PlanSite, XY } from "../../lib/plan/planModel";
import { pathOf, ringCentroid } from "../../lib/plan/svgText";
import { SymbolShapes } from "../catalog/PlantSymbol";
import { INK, LOT_LINE, MULCH } from "../../lib/plan/planColors";

const LABEL_FONT = "var(--font-sans), sans-serif";
const halo = { paintOrder: "stroke", stroke: "#ffffff", strokeWidth: 2.5, strokeLinejoin: "round" } as const;

/** Areas whose kind is worth naming on the plan when they have no label of their own. */
const NAMED_KINDS = new Set(["HOUSE", "OUTBUILDING", "DECK", "DRIVEWAY"]);

interface PlanDrawingProps {
  model: PlanModel;
  plants: PlanPlant[];
  toSheet: (p: XY) => XY;
  ptPerM: number;
  /** 1–12 to color only the plants in bloom that month; 0 for each plant's own color. */
  month: number;
}

/** A symbol centered at `at`, `d` points across. */
function Symbol({ at: [x, y], d, children }: { at: XY; d: number; children: React.ReactNode }) {
  return <g transform={`translate(${(x - d / 2).toFixed(1)} ${(y - d / 2).toFixed(1)}) scale(${(d / 100).toFixed(4)})`}>{children}</g>;
}

/**
 * The plan itself, in the flat style of hand-drawn planting plans: lawn and paving, the lot line,
 * mulched beds, garden objects and existing trees, then every plant as its symbol at mature size.
 */
export function PlanDrawing({ model, plants, toSheet, ptPerM, month }: PlanDrawingProps) {
  const project = (ring: XY[]) => ring.map(toSheet);
  const byKind = (kind: string) => SITE_KIND_VALUES.indexOf(kind as never);
  const areas = model.site.filter((f) => f.geometry === "Polygon").sort((a, b) => byKind(a.properties.kind) - byKind(b.properties.kind));
  const lines = model.site.filter((f) => f.geometry === "LineString");
  const points = model.site.filter((f) => f.geometry === "Point" && f.properties.kind !== "TREE");
  const trees = model.site.filter((f) => f.properties.kind === "TREE");
  // Bigger plants first, so smaller ones are drawn over them.
  const ordered = [...plants].sort((a, b) => b.spreadM - a.spreadM);
  const size = (f: PlanSite) => (f.properties.sizeM ?? SITE_KINDS[f.properties.kind].sizeM ?? 0) * ptPerM;

  const symbolFor = (plant: PlanPlant) => {
    const { species } = plant;
    // Out of bloom in the chosen month: foliage green instead of the bloom color.
    const leafOnly = month > 0 && !bloomsIn(species, month);
    return resolveSymbol(leafOnly ? { ...species, bloomColor: null, symbolColor: null } : species);
  };

  const areaLabels = areas.flatMap((f) => {
    const text = f.properties.label ?? (NAMED_KINDS.has(f.properties.kind) ? SITE_KINDS[f.properties.kind].label : null);
    return text ? [{ id: f.id, text, at: toSheet(ringCentroid(f.coords[0])), italic: true }] : [];
  });
  const bedLabels = model.beds.map((bed) => {
    const ring = project(bed.rings[0] ?? []);
    const top = Math.min(...ring.map((p) => p[1]));
    const xs = ring.map((p) => p[0]);
    return { id: bed.id, text: bed.name, at: [(Math.min(...xs) + Math.max(...xs)) / 2, top - 4] as XY, italic: false };
  });
  const treeLabels = trees.flatMap((f) => (f.properties.label ? [{ id: f.id, text: f.properties.label, at: toSheet(f.coords[0][0]), italic: true }] : []));

  return (
    <g>
      {areas.map((f) => {
        const { fill, stroke } = SITE_KINDS[f.properties.kind];
        const building = f.properties.kind === "HOUSE" || f.properties.kind === "OUTBUILDING";
        return <path key={f.id} d={f.coords.map((r) => pathOf(project(r), true)).join("")} fill={fill} fillRule="evenodd" stroke={stroke} strokeWidth={building ? 1.2 : 0.6} />;
      })}
      {model.lot.map((ring, i) => (
        <path key={i} d={pathOf(project(ring), true)} fill="none" stroke={LOT_LINE} strokeWidth={0.8} strokeDasharray="6 3 1.5 3" />
      ))}
      {lines.map((f) =>
        f.properties.kind === "FENCE" ? (
          <path key={f.id} d={pathOf(project(f.coords[0]))} fill="none" stroke={SITE_KINDS.FENCE.stroke} strokeWidth={1} strokeDasharray="4 2" />
        ) : (
          <path key={f.id} d={pathOf(project(f.coords[0]))} fill="none" stroke={SITE_KINDS.PATH.fill} strokeWidth={size(f)} strokeLinecap="round" strokeLinejoin="round" />
        )
      )}
      {model.beds.map((bed) => (
        <path key={bed.id} d={bed.rings.map((r) => pathOf(project(r), true)).join("")} fill={MULCH.fill} fillRule="evenodd" stroke={MULCH.stroke} strokeWidth={1} />
      ))}
      {points.map((f) => {
        const [x, y] = toSheet(f.coords[0][0]);
        const { fill, stroke } = SITE_KINDS[f.properties.kind];
        return <circle key={f.id} cx={x} cy={y} r={Math.max(size(f) / 2, 1.5)} fill={fill} stroke={stroke} strokeWidth={0.6} />;
      })}
      {trees.map((f) => (
        <Symbol key={f.id} at={toSheet(f.coords[0][0])} d={size(f)}>
          <SymbolShapes symbol={EXISTING_TREE_SYMBOL} size={size(f)} />
        </Symbol>
      ))}
      {ordered.map((plant) => {
        const d = plant.spreadM * ptPerM;
        return (
          <Symbol key={plant.key} at={toSheet(plant.at)} d={d}>
            <SymbolShapes symbol={symbolFor(plant)} size={d} />
          </Symbol>
        );
      })}
      <g fontFamily={LABEL_FONT} fill={INK} textAnchor="middle">
        {[...areaLabels, ...treeLabels].map((l) => (
          <text key={l.id} x={l.at[0]} y={l.at[1]} fontSize={8} fontStyle="italic" dominantBaseline="middle" {...halo}>
            {l.text}
          </text>
        ))}
        {bedLabels.map((l) => (
          <text key={l.id} x={l.at[0]} y={l.at[1]} fontSize={8} fontWeight={700} {...halo}>
            {l.text}
          </text>
        ))}
      </g>
    </g>
  );
}
