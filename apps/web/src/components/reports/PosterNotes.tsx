import type { MaintenanceCalendarQuery } from "../../gql/graphql";
import { place } from "./PosterMonth";

type Item = MaintenanceCalendarQuery["maintenanceCalendar"][number];

/** The owner's own maintenance notes, once per planting rather than under every month the plant appears. */
export function PosterNotes({ items, showYard }: { items: Item[]; showYard: boolean }) {
  const notes = new Map<string, { species: string; where: string; note: string }>();
  for (const item of items) {
    for (const p of item.plantings) {
      if (p.maintenanceNotes) notes.set(p.id, { species: item.species.commonName, where: place(p, showYard), note: p.maintenanceNotes });
    }
  }
  if (notes.size === 0) return null;
  return (
    <section className="poster-month poster-notes">
      <h2 className="poster-month__name">Your notes</h2>
      <ul className="poster-task__plants">
        {[...notes].map(([id, n]) => (
          <li key={id}>
            <span className="poster-task__species">{n.species}</span> <span className="poster-task__place">{n.where}</span>
            <span className="poster-task__note">{n.note}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
