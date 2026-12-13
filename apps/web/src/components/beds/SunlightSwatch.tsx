import type { Sunlight } from "../../gql/graphql";
import { SUNLIGHT_COLORS, SUNLIGHT_LABELS } from "../../lib/bedAttributes";
import { Tooltip } from "../ui/Tooltip";

/** Small color chip matching the bed's fill on the map, with its sunlight level as a tooltip. */
export function SunlightSwatch({ sunlight }: { sunlight: Sunlight }) {
  const label = SUNLIGHT_LABELS[sunlight];
  return (
    <Tooltip label={label} role="img" aria-label={label} style={{ marginRight: "6px" }}>
      <span style={{ display: "inline-block", width: "10px", height: "10px", borderRadius: "2px", background: SUNLIGHT_COLORS[sunlight] }} />
    </Tooltip>
  );
}
