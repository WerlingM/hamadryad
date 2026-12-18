import { useEffect } from "react";
import { Link } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { useMaintenanceCalendarQuery, useReportHomesQuery } from "../../gql/graphql";
import { HomeSelect } from "../../components/reports/HomeSelect";
import { PosterMonth } from "../../components/reports/PosterMonth";
import { PosterNotes } from "../../components/reports/PosterNotes";
import { PrintButton } from "../../components/reports/PrintButton";
import { errorText } from "../../components/ui/styles";
import { useSearchParam } from "../../lib/useSearchParam";
import "../../components/reports/poster.css";
import { errorMessage } from "../../lib/errors";

const MONTHS = Array.from({ length: 12 }, (_, i) => i + 1);

/** A one-sheet, twelve-month care calendar for one property, laid out to print landscape and pin up. */
export function MaintenancePoster() {
  const [homeId, setHomeId] = useSearchParam("home");
  const homes = useReportHomesQuery().data?.homes;
  // Default to the first home: the poster is always for a single property.
  useEffect(() => {
    if (!homeId && homes?.length) setHomeId(homes[0].id);
  }, [homeId, homes, setHomeId]);

  const { data, loading, error } = useMaintenanceCalendarQuery({ variables: { homeId }, skip: !homeId });
  const items = data?.maintenanceCalendar ?? [];
  const home = homes?.find((h) => h.id === homeId);
  // Bed names are usually enough to find a plant; add the yard only when two yards share a bed name.
  const beds = new Map(items.flatMap((i) => i.plantings.map((p) => [p.bed.id, p.bed.name] as const)));
  const showYard = new Set(beds.values()).size < beds.size;
  const printed = new Date().toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });

  return (
    <div className="poster-page">
      <div className="poster-toolbar no-print">
        <Link to={`/reports/maintenance${homeId ? `?home=${homeId}` : ""}`} className="poster-toolbar__back">
          <ArrowLeft size={16} aria-hidden />
          Maintenance calendar
        </Link>
        <HomeSelect label="Home" value={homeId} onChange={setHomeId} />
        <PrintButton />
        <p className="poster-toolbar__hint">Prints on one landscape sheet; a large property may run to a second.</p>
      </div>
      {error && <p style={errorText}>{errorMessage(error)}</p>}
      {loading && !data && <p className="poster-toolbar">Loading…</p>}
      {home && data && (
        <article className="poster" aria-label={`${home.name} yard care by month`}>
          <header className="poster__header">
            <h1 className="poster__title">{home.name}</h1>
            <p className="poster__subtitle">Yard care by month</p>
          </header>
          {items.length === 0 ? (
            <p>No tasks yet. Add plantings to this home's beds, and the poster fills in from their plant types and bloom times.</p>
          ) : (
            <div className="poster__grid">
              {MONTHS.map((m) => (
                <PosterMonth key={m} month={m} items={items.filter((i) => i.month === m)} showYard={showYard} />
              ))}
              <PosterNotes items={items} showYard={showYard} />
            </div>
          )}
          <footer className="poster__footer">
            Printed {printed} from Hamadryad. Timing suits the mid-Atlantic; shift it a few weeks for colder or warmer areas.
          </footer>
        </article>
      )}
    </div>
  );
}
