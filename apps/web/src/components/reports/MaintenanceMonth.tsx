import { Link } from "react-router-dom";
import type { MaintenanceCalendarQuery } from "../../gql/graphql";
import { TASKS, TASK_ORDER } from "../../lib/maintenance";
import { PlantingPlace } from "./PlantingPlace";

type Item = MaintenanceCalendarQuery["maintenanceCalendar"][number];

/** One month's tasks, grouped by kind of task. */
export function MaintenanceMonth({ items, showHome }: { items: Item[]; showHome: boolean }) {
  return (
    <>
      {TASK_ORDER.map((task) => {
        const group = items.filter((i) => i.task === task);
        if (group.length === 0) return null;
        const { label, icon: Icon } = TASKS[task];
        return (
          <section key={task} className="task-group">
            <h3 className="task-group__title">
              <Icon size={18} aria-hidden />
              {label}
            </h3>
            <ul className="task-list">
              {group.map((item) => (
                <li key={`${item.task}-${item.species.id}`} className="task">
                  <Link to={`/catalog/${item.species.id}`} className="task__species">
                    {item.species.commonName}
                  </Link>
                  <p className="task__detail">{item.detail}</p>
                  <ul className="task__places">
                    {item.plantings.map((p) => (
                      <li key={p.id}>
                        <PlantingPlace planting={p} showHome={showHome} />
                        {p.quantity > 1 && <span className="report-muted"> ({p.quantity} plants)</span>}
                        {p.maintenanceNotes && <span className="task__notes">Your notes: {p.maintenanceNotes}</span>}
                      </li>
                    ))}
                  </ul>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </>
  );
}
