import type { MaintenanceCalendarQuery } from "../../gql/graphql";
import { MONTH_NAMES, TASKS, TASK_ORDER, groupByDetail } from "../../lib/maintenance";

type Item = MaintenanceCalendarQuery["maintenanceCalendar"][number];
type Planting = Item["plantings"][number];

const SEASONS = ["winter", "winter", "spring", "spring", "spring", "summer", "summer", "summer", "fall", "fall", "fall", "winter"];

/** "Front strip ×3", with the yard when another yard has a bed of the same name. */
export function place(p: Planting, showYard: boolean) {
  return `${p.bed.name}${showYard ? ` (${p.bed.yard.name})` : ""}${p.quantity > 1 ? ` ×${p.quantity}` : ""}`;
}

/** One month box on the shed poster: each task, the plants it applies to and where they are, then the advice. */
export function PosterMonth({ month, items, showYard }: { month: number; items: Item[]; showYard: boolean }) {
  return (
    <section className={`poster-month poster-month--${SEASONS[month - 1]}`}>
      <h2 className="poster-month__name">{MONTH_NAMES[month - 1]}</h2>
      {items.length === 0 && <p className="poster-month__empty">Nothing scheduled</p>}
      {TASK_ORDER.map((task) => {
        const groups = groupByDetail(items, task);
        if (groups.length === 0) return null;
        const { label, icon: Icon } = TASKS[task];
        return (
          <div key={task} className="poster-task">
            <h3 className="poster-task__label">
              <Icon size={14} aria-hidden />
              {label}
            </h3>
            {groups.map(({ detail, items: group }) => (
              <div key={detail} className="poster-task__group">
                <ul className="poster-task__plants">
                  {group.map((item) => (
                    <li key={item.species.id}>
                      <span className="poster-task__species">{item.species.commonName}</span>{" "}
                      <span className="poster-task__place">{item.plantings.map((p) => place(p, showYard)).join(", ")}</span>
                    </li>
                  ))}
                </ul>
                <p className="poster-task__detail">{detail}</p>
              </div>
            ))}
          </div>
        );
      })}
    </section>
  );
}
