import { MapPinOff } from "lucide-react";
import { geometryToSvgPath } from "../../lib/geo";
import { Tooltip } from "../ui/Tooltip";

const SIZE = 64;

/** The home's lot outline as a small drawing, or a placeholder when no boundary is imported. */
export function LotThumbnail({ geometry }: { geometry: unknown }) {
  const path = geometryToSvgPath(geometry, SIZE, 6);
  const frame = {
    width: SIZE,
    height: SIZE,
    flexShrink: 0,
    borderRadius: "var(--radius)",
    background: "var(--color-primary-soft)",
  };

  if (!path) {
    return (
      <Tooltip label="No lot boundary yet" role="img" aria-label="No lot boundary yet">
        <span style={{ ...frame, display: "grid", placeItems: "center", color: "var(--color-text-muted)" }}>
          <MapPinOff size={22} aria-hidden />
        </span>
      </Tooltip>
    );
  }
  return (
    <svg viewBox={`0 0 ${SIZE} ${SIZE}`} style={frame} role="img" aria-label="Lot outline">
      <path d={path} fill="var(--color-leaf)" fillOpacity={0.55} stroke="var(--color-primary)" strokeWidth={1.75} strokeLinejoin="round" />
    </svg>
  );
}
