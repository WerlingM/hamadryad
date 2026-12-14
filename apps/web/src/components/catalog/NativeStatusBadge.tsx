import type { CSSProperties } from "react";
import type { NativeStatus } from "../../gql/graphql";
import { NATIVE_STATUS_LABELS } from "../../lib/plantAppearance";

const COLORS: Record<NativeStatus, CSSProperties> = {
  NATIVE: { color: "var(--color-primary)", borderColor: "var(--color-primary-border)", background: "var(--color-primary-soft)" },
  NON_NATIVE: { color: "var(--color-text-muted)", borderColor: "var(--color-border)", background: "var(--color-surface)" },
  INVASIVE: { color: "var(--color-on-primary)", borderColor: "var(--color-danger)", background: "var(--color-danger)" },
};

/** "Native", "Non-native" or "Invasive"; nothing when the status isn't recorded. */
export function NativeStatusBadge({ status }: { status?: NativeStatus | null }) {
  if (!status) return null;
  return (
    <span
      style={{
        ...COLORS[status],
        display: "inline-block",
        padding: "1px 8px",
        borderRadius: "10px",
        borderWidth: "1px",
        borderStyle: "solid",
        fontSize: "0.8em",
        fontWeight: 600,
        whiteSpace: "nowrap",
      }}
    >
      {NATIVE_STATUS_LABELS[status]}
    </span>
  );
}
