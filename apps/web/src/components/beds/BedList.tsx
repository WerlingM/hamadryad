import { NavLink } from "react-router-dom";
import type { BedFieldsFragment } from "../../gql/graphql";
import { muted } from "../ui/styles";
import { SunlightSwatch } from "./SunlightSwatch";

interface BedListProps {
  homeId: string;
  beds: BedFieldsFragment[];
}

/** A yard's beds; each links to its detail panel on the map. */
export function BedList({ homeId, beds }: BedListProps) {
  if (beds.length === 0) return <p style={muted}>No beds yet.</p>;
  return (
    <ul style={{ listStyle: "none", margin: 0, padding: 0 }}>
      {beds.map((bed) => (
        <li key={bed.id} style={{ margin: "4px 0" }}>
          <NavLink
            to={`/homes/${homeId}/beds/${bed.id}`}
            style={({ isActive }) => ({ fontWeight: isActive ? "bold" : "normal", color: "inherit" })}
          >
            <SunlightSwatch sunlight={bed.sunlight} />
            {bed.name}
          </NavLink>
        </li>
      ))}
    </ul>
  );
}
