import { Cloud, CloudSun, Droplet, Sun, Waves, type LucideIcon } from "lucide-react";
import type { MoistureExt, SunlightExt } from "../../gql/graphql";
import { MOISTURE_EXT_LABELS, SUNLIGHT_EXT_LABELS } from "../../lib/catalogAttributes";
import { InfoIcon } from "./InfoIcon";

// Moisture reads as a gauge (more drops = wetter, waves = standing water).
// "Variable" conditions show the two ends of the range.
export const SUNLIGHT_ICONS: Record<SunlightExt, LucideIcon | LucideIcon[]> = {
  FULL_SUN: Sun,
  PART_SHADE: CloudSun,
  FULL_SHADE: Cloud,
  VARIABLE: [Sun, Cloud],
};

export const MOISTURE_ICONS: Record<MoistureExt, LucideIcon | LucideIcon[]> = {
  DRY: Droplet,
  AVERAGE: [Droplet, Droplet],
  MOIST: [Droplet, Droplet, Droplet],
  WET: Waves,
  VARIABLE: [Droplet, Waves],
};

/** The icons for a condition, decorative: for use beside a visible text label. */
export function ConditionGlyphs({ icons, size = 16 }: { icons: LucideIcon | LucideIcon[]; size?: number }) {
  return (
    <span aria-hidden style={{ display: "inline-flex", gap: "1px" }}>
      {(Array.isArray(icons) ? icons : [icons]).map((Icon, i) => (
        <Icon key={i} size={size} />
      ))}
    </span>
  );
}

/** Sunlight as an icon with a tooltip. Bed sunlight values are a subset of the catalog's. */
export function SunlightIcon({ value, size }: { value: SunlightExt; size?: number }) {
  return (
    <InfoIcon icons={SUNLIGHT_ICONS[value]} label={SUNLIGHT_EXT_LABELS[value]} color="var(--color-goldenrod)" size={size} />
  );
}

/** Moisture as an icon with a tooltip. */
export function MoistureIcon({ value, size, align }: { value: MoistureExt; size?: number; align?: "center" | "end" }) {
  return (
    <InfoIcon icons={MOISTURE_ICONS[value]} label={MOISTURE_EXT_LABELS[value]} color="var(--color-water)" size={size} align={align} />
  );
}
