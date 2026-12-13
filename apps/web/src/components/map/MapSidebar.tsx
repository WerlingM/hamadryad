import type { MapHome } from "../../pages/homes/homeOutlet";
import { HomeActions } from "../homes/HomeActions";
import { ParcelImport } from "../homes/ParcelImport";
import { YardList } from "../yards/YardList";
import { AddBedPanel } from "../beds/AddBedPanel";
import { muted } from "../ui/styles";
import { canEdit } from "../../lib/roles";

export function MapSidebar({ home }: { home: MapHome }) {
  const editable = canEdit(home.myRole);

  return (
    <aside style={{ width: "360px", flexShrink: 0, overflowY: "auto", padding: "16px", background: "var(--color-bg)", borderRight: "1px solid var(--color-border)" }}>
      <h1 style={{ margin: "0 0 4px" }}>{home.name}</h1>
      <p style={muted}>{home.address}</p>
      {home.notes && <p style={{ whiteSpace: "pre-wrap" }}>{home.notes}</p>}
      <HomeActions home={home} />
      {editable && (
        <div style={{ margin: "16px 0", display: "grid", gap: "12px", justifyItems: "start" }}>
          <ParcelImport homeId={home.id} hasParcel={!!home.parcelGeoJson} />
          <AddBedPanel homeId={home.id} yards={home.yards} />
        </div>
      )}
      <YardList homeId={home.id} yards={home.yards} editable={editable} />
    </aside>
  );
}
