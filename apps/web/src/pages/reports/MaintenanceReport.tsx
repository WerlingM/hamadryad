import { Link } from "react-router-dom";
import { Notebook } from "lucide-react";
import { useMaintenanceCalendarQuery } from "../../gql/graphql";
import { PageLayout } from "../../components/layout/PageLayout";
import { HomeSelect } from "../../components/reports/HomeSelect";
import { MaintenanceMonth } from "../../components/reports/MaintenanceMonth";
import { PrintButton } from "../../components/reports/PrintButton";
import { button, errorText, muted } from "../../components/ui/styles";
import { MONTH_NAMES } from "../../lib/maintenance";
import { useSearchParam } from "../../lib/useSearchParam";
import "../../components/reports/reports.css";
import { errorMessage } from "../../lib/errors";

const MONTH_SHORT = MONTH_NAMES.map((m) => m.slice(0, 3));

export function MaintenanceReport() {
  const [homeId, setHomeId] = useSearchParam("home");
  const [monthParam, setMonth] = useSearchParam("month");
  const current = new Date().getMonth() + 1;
  const wholeYear = monthParam === "all";
  const month = wholeYear ? null : Number(monthParam) || current;

  const { data, loading, error } = useMaintenanceCalendarQuery({ variables: { homeId: homeId || null } });
  const items = data?.maintenanceCalendar ?? [];
  const countFor = (m: number) => items.filter((i) => i.month === m).length;
  // The whole-year view (also the one to print) skips empty months.
  const months = wholeYear ? MONTH_NAMES.map((_, i) => i + 1).filter((m) => countFor(m) > 0) : [month!];

  return (
    <PageLayout title="Maintenance calendar" back={{ to: "/reports", label: "Reports" }} actions={
        <>
          <Link to={`/reports/maintenance/poster${homeId ? `?home=${homeId}` : ""}`} style={button}>
            <Notebook size={16} aria-hidden />
            Shed poster
          </Link>
          <PrintButton />
        </>
      }
    >
      <p style={muted}>
        Seasonal care for your current and planned plantings, based on each plant's type and bloom time. The timing suits the
        mid-Atlantic; shift it a few weeks for colder or warmer areas.
      </p>
      <div className="report-filters">
        <HomeSelect label="Home" value={homeId} onChange={setHomeId} allLabel="All homes" />
      </div>
      <div role="group" aria-label="Month" className="month-strip no-print">
        {MONTH_SHORT.map((name, i) => {
          const m = i + 1;
          const count = countFor(m);
          return (
            <button
              key={name}
              aria-pressed={month === m}
              aria-label={`${MONTH_NAMES[i]}: ${count} ${count === 1 ? "task" : "tasks"}`}
              className={["month-strip__month", m === current && "month-strip__month--now"].filter(Boolean).join(" ")}
              onClick={() => setMonth(m === current ? "" : String(m))}
            >
              {name}
              <span className="month-strip__count">{count || ""}</span>
            </button>
          );
        })}
        <button aria-pressed={wholeYear} className="month-strip__month month-strip__year" onClick={() => setMonth("all")}>
          Whole year
        </button>
      </div>
      {error && <p style={errorText}>{errorMessage(error)}</p>}
      {loading && !data && <p>Loading…</p>}
      {data && items.length === 0 && (
        <p style={muted}>No tasks yet. Add plantings to your beds, and the calendar fills in from their plant types and bloom times.</p>
      )}
      {items.length > 0 &&
        months.map((m) => {
          const monthItems = items.filter((i) => i.month === m);
          return (
            <section key={m} className="maintenance-month">
              <h2>{MONTH_NAMES[m - 1]}</h2>
              {monthItems.length === 0 ? (
                <p style={muted}>Nothing to do this month.</p>
              ) : (
                <MaintenanceMonth items={monthItems} showHome={!homeId} />
              )}
            </section>
          );
        })}
    </PageLayout>
  );
}
