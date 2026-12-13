import type { Map as MapLibreMap } from "maplibre-gl";
import { COLORS, COLOR_VALUES, type IrrigationColor, type IrrigationMarker } from "../../lib/irrigation";

const SIZE = 28; // CSS pixels
export const RATIO = 2;

/** MapLibre image id for a marker type in a color, e.g. "irrigation-SPRINKLER-blue". */
export const markerImageId = (marker: IrrigationMarker, color: IrrigationColor) => `irrigation-${marker}-${color}`;

async function svgImage(svg: string): Promise<HTMLImageElement> {
  const img = new Image();
  img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  await img.decode();
  return img;
}

/** A white icon on a colored disc with a white rim, so it reads on street and satellite maps. */
function markerImage(icon: HTMLImageElement, color: string): ImageData {
  const px = SIZE * RATIO;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = px;
  const ctx = canvas.getContext("2d")!;
  ctx.beginPath();
  ctx.arc(px / 2, px / 2, px / 2 - RATIO, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.lineWidth = 2 * RATIO;
  ctx.strokeStyle = "#ffffff";
  ctx.stroke();
  ctx.drawImage(icon, (px - icon.width) / 2, (px - icon.height) / 2);
  return ctx.getImageData(0, 0, px, px);
}

/**
 * Register every marker type x color as a map image, from each type's icon as SVG markup
 * (white strokes, already sized for RATIO). Safe to call more than once.
 */
export async function addMarkerImages(map: MapLibreMap, svgs: [IrrigationMarker, string][]): Promise<void> {
  const icons = await Promise.all(svgs.map(async ([marker, svg]) => [marker, await svgImage(svg)] as const));
  if (!map.getStyle()) return; // the map was removed while icons loaded
  for (const [marker, icon] of icons) {
    for (const color of COLOR_VALUES) {
      const id = markerImageId(marker, color);
      if (!map.hasImage(id)) map.addImage(id, markerImage(icon, COLORS[color].hex), { pixelRatio: RATIO });
    }
  }
}
