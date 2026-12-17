import { BLOOM_COLORS, PLANT_FORM_LABELS, SYMBOL_PATTERN_LABELS } from "../../lib/plantAppearance";
import { resolveSymbol, symbolDrawing, type ResolvedSymbol, type SymbolShape, type SymbolSpecies } from "../../lib/plantSymbol";
import { Tooltip } from "../ui/Tooltip";

/** "Plan symbol: perennial (forb), magenta, star". */
export function describeSymbol(species: SymbolSpecies): string {
  const { form, pattern } = resolveSymbol(species);
  const color = species.symbolColor ? "custom color" : species.bloomColor ? BLOOM_COLORS[species.bloomColor].label : "foliage green";
  return `Plan symbol: ${PLANT_FORM_LABELS[form].toLowerCase()}, ${color.toLowerCase()}, ${SYMBOL_PATTERN_LABELS[pattern].toLowerCase()}`;
}

function Shape({ shape }: { shape: SymbolShape }) {
  const paint = { fill: shape.fill, fillOpacity: shape.fillOpacity, stroke: shape.stroke, strokeWidth: shape.strokeWidth, strokeLinecap: "round" as const };
  return shape.kind === "circle" ? <circle cx={shape.cx} cy={shape.cy} r={shape.r} {...paint} /> : <path d={shape.d} {...paint} />;
}

/** A resolved symbol's shapes in its 100×100 box, drawn `size` units across; place it with the enclosing <svg> or <g>. */
export function SymbolShapes({ symbol, size }: { symbol: ResolvedSymbol; size: number }) {
  const { shapes, patternScale, bodyCount } = symbolDrawing(symbol, size);
  return (
    <>
      {shapes.slice(0, bodyCount).map((shape, i) => (
        <Shape key={i} shape={shape} />
      ))}
      <g transform={`translate(50 50) scale(${patternScale}) translate(-50 -50)`}>
        {shapes.slice(bodyCount).map((shape, i) => (
          <Shape key={i} shape={shape} />
        ))}
      </g>
    </>
  );
}

/** A species' symbol shapes in its 100×100 box. */
export const PlantSymbolShapes = ({ species, size }: { species: SymbolSpecies; size: number }) => (
  <SymbolShapes symbol={resolveSymbol(species)} size={size} />
);

/** The bare SVG, for legends and filter chips. */
export function PlantSymbolSvg({ species, size }: { species: SymbolSpecies; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" aria-hidden style={{ display: "block", flexShrink: 0 }}>
      <PlantSymbolShapes species={species} size={size} />
    </svg>
  );
}

/** A species' plan symbol with a tooltip describing it. */
export function PlantSymbol({ species, size = 32 }: { species: SymbolSpecies; size?: number }) {
  const label = describeSymbol(species);
  return (
    <Tooltip label={label} focusable role="img" aria-label={label} style={{ flexShrink: 0 }}>
      <PlantSymbolSvg species={species} size={size} />
    </Tooltip>
  );
}
