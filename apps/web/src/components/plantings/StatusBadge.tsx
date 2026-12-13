import type { CSSProperties } from "react";
import type { PlantingStatus } from "../../gql/graphql";
import { STATUS_LABELS } from "../../lib/plantingAttributes";

const STYLES: Record<PlantingStatus, CSSProperties> = {
  PLANNED: { background: "var(--color-cream)", borderColor: "var(--color-goldenrod)", color: "#7a5a17" },
  PLANTED: { background: "var(--color-primary-soft)", borderColor: "var(--color-primary-border)", color: "var(--color-primary)" },
  REMOVED: { background: "var(--color-border-subtle)", borderColor: "var(--color-border)", color: "var(--color-text-muted)" },
};

/** Planned, planted, or removed, as a small pill. */
export function StatusBadge({ status }: { status: PlantingStatus }) {
  return (
    <span
      style={{
        display: "inline-block",
        padding: "0 8px",
        borderRadius: "10px",
        border: "1px solid",
        fontSize: "0.8rem",
        fontWeight: 500,
        lineHeight: 1.6,
        ...STYLES[status],
      }}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
