import { Link } from "react-router-dom";
import { Printer } from "lucide-react";
import type { MapHome } from "../../pages/homes/homeOutlet";
import { useHomeActions } from "../homes/useHomeActions";
import { YardList } from "../yards/YardList";
import { AddBedPanel } from "../beds/AddBedPanel";
import { button, muted, row } from "../ui/styles";
import { canEdit } from "../../lib/roles";

export function MapSidebar({ home }: { home: MapHome }) {
  const editable = canEdit(home.myRole);
  const actions = useHomeActions(home);

  return (
    <aside className="home-map__sidebar">
      <div style={{ ...row, justifyContent: "space-between", alignItems: "flex-start" }}>
        <h1 style={{ margin: "0 0 2px" }}>{home.name}</h1>
        {actions.menu}
      </div>
      <p style={muted}>{home.address}</p>
      {home.notes && <p style={{ whiteSpace: "pre-wrap" }}>{home.notes}</p>}
      {actions.body}
      <Link to={`/homes/${home.id}/plan`} style={{ ...button, display: "inline-flex", textDecoration: "none", marginTop: 8 }}>
        <Printer size={16} aria-hidden />
        Planting plan
      </Link>
      {editable && (
        <div style={{ margin: "16px 0" }}>
          <AddBedPanel homeId={home.id} yards={home.yards} />
        </div>
      )}
      <YardList homeId={home.id} yards={home.yards} editable={editable} />
    </aside>
  );
}
