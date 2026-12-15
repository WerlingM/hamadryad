import type { Map as MapLibreMap } from "maplibre-gl";
import { symbolDrawing, type ResolvedSymbol, type SymbolShape } from "../../lib/plantSymbol";

const RATIO = 2;
/** CSS size the pattern image is drawn at; the layer never shows it larger (see PATTERN_PX in plantSymbol). */
export const PATTERN_SIZE = 40;
/** CSS size the tree canopy image is drawn at; scaled to the tree's spread on the map. */
export const CANOPY_SIZE = 128;

/** Image ids name what's drawn, so species that look alike share an image and an edited symbol gets a new one. */
export const patternImageId = ({ pattern, stroke }: ResolvedSymbol) => `plant-pattern-${pattern}-${stroke.slice(1)}`;
export const canopyImageId = ({ fill }: ResolvedSymbol) => `plant-canopy-${fill.slice(1)}`;

function paint(ctx: CanvasRenderingContext2D, shape: SymbolShape) {
  const path = shape.kind === "circle" ? new Path2D() : new Path2D(shape.d);
  if (shape.kind === "circle") path.arc(shape.cx, shape.cy, shape.r, 0, Math.PI * 2);
  if (shape.fill && shape.fill !== "none") {
    ctx.globalAlpha = shape.fillOpacity ?? 1;
    ctx.fillStyle = shape.fill;
    ctx.fill(path);
    ctx.globalAlpha = 1;
  }
  if (shape.stroke && shape.strokeWidth) {
    ctx.lineWidth = shape.strokeWidth;
    ctx.lineCap = "round";
    ctx.strokeStyle = shape.stroke;
    ctx.stroke(path);
  }
}

/** Rasterize some of a symbol's shapes into a square image `size` CSS pixels across. */
function render(shapes: SymbolShape[], size: number): ImageData {
  const px = size * RATIO;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = px;
  const ctx = canvas.getContext("2d")!;
  ctx.scale(px / 100, px / 100); // shapes live in a 100×100 box
  shapes.forEach((shape) => paint(ctx, shape));
  return ctx.getImageData(0, 0, px, px);
}

/**
 * Add the map images a symbol needs: its pattern (every form) and, for trees, its scalloped canopy.
 * Other forms' bodies are plain circles, drawn by a circle layer so their outline stays one pixel.
 */
export function addSymbolImages(map: MapLibreMap, symbol: ResolvedSymbol) {
  if (!map.hasImage(patternImageId(symbol))) {
    const { shapes, bodyCount } = symbolDrawing(symbol, PATTERN_SIZE);
    map.addImage(patternImageId(symbol), render(shapes.slice(bodyCount), PATTERN_SIZE), { pixelRatio: RATIO });
  }
  if (symbol.form === "TREE" && !map.hasImage(canopyImageId(symbol))) {
    const { shapes, bodyCount } = symbolDrawing(symbol, CANOPY_SIZE);
    map.addImage(canopyImageId(symbol), render(shapes.slice(0, bodyCount), CANOPY_SIZE), { pixelRatio: RATIO });
  }
}
