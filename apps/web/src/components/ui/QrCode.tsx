/**
 * @file Draws a QR code in the page, so what it contains is never sent anywhere.
 */

import { encode } from "uqr";

interface QrCodeProps {
  value: string;
  /** Accessible description. */
  label: string;
  size?: number;
}

/**
 * A QR code.
 *
 * @param props - What to encode, its description, and its width in pixels.
 * @returns The code as an SVG image.
 */
export function QrCode({ value, label, size = 200 }: QrCodeProps) {
  const { data, size: cells } = encode(value, { border: 4 });
  const path = data.flatMap((row, y) => row.map((dark, x) => (dark ? `M${x} ${y}h1v1h-1z` : ""))).join("");
  return (
    <svg role="img" aria-label={label} width={size} height={size} viewBox={`0 0 ${cells} ${cells}`} shapeRendering="crispEdges">
      <rect width={cells} height={cells} fill="#fff" />
      <path d={path} fill="#000" />
    </svg>
  );
}
