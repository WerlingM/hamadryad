import type { LucideIcon } from "lucide-react";
import { Tooltip } from "./Tooltip";

interface InfoIconProps {
  /** One icon, or two for a range such as "sun to shade". */
  icons: LucideIcon | LucideIcon[];
  label: string;
  color?: string;
  size?: number;
  align?: "center" | "end";
}

/** An icon that carries information: always labelled, with a tooltip on hover or focus. */
export function InfoIcon({ icons, label, color, size = 18, align }: InfoIconProps) {
  const list = Array.isArray(icons) ? icons : [icons];
  return (
    <Tooltip label={label} focusable align={align} role="img" aria-label={label} style={{ color, gap: "1px" }}>
      {list.map((Icon, i) => (
        <Icon key={i} size={size} aria-hidden />
      ))}
    </Tooltip>
  );
}
