import type { Sunlight } from "../../gql/graphql";
import { SUNLIGHT_COLORS, SUNLIGHT_LABELS } from "../../lib/bedAttributes";

/** Small color chip matching the bed's fill on the map. */
export function SunlightSwatch({ sunlight }: { sunlight: Sunlight }) {
  return (
    <span
      title={SUNLIGHT_LABELS[sunlight]}
      style={{
        display: "inline-block",
        width: "10px",
        height: "10px",
        borderRadius: "2px",
        marginRight: "6px",
        background: SUNLIGHT_COLORS[sunlight],
      }}
    />
  );
}
