import { Link } from "react-router-dom";
import { useBedSummaryQuery, useReportHomesQuery } from "../../gql/graphql";
import { PageLayout } from "../../components/layout/PageLayout";
import { HomeSelect } from "../../components/reports/HomeSelect";
import { PrintButton } from "../../components/reports/PrintButton";
import { MoistureIcon, SunlightIcon } from "../../components/ui/ConditionIcons";
import { errorText, muted } from "../../components/ui/styles";
import { formatPrice } from "../../lib/plantingAttributes";
import { useSearchParam } from "../../lib/useSearchParam";
import "../../components/reports/reports.css";
import { errorMessage } from "../../lib/errors";

export function BedSummaryReport() {
  const [chosen, setHomeId] = useSearchParam("home");
  const homes = useReportHomesQuery().data?.homes;
  const homeId = chosen || homes?.[0]?.id || "";
  const { data, loading, error } = useBedSummaryQuery({ variables: { homeId }, skip: !homeId });
  const rows = data?.bedSummary ?? [];
  const sum = (key: "plantedCount" | "plantCount" | "plannedCount" | "removedCount" | "totalSpentCents") =>
    rows.reduce((total, r) => total + r[key], 0);

  return (
    <PageLayout title="Bed summary" back={{ to: "/reports", label: "Reports" }} actions={<PrintButton />}>
      <div className="report-filters">
        <HomeSelect label="Home" value={homeId} onChange={setHomeId} />
      </div>
      {homes?.length === 0 && <p style={muted}>Add a home to see its beds here.</p>}
      {error && <p style={errorText}>{errorMessage(error)}</p>}
      {loading && !data && <p>Loading…</p>}
      {data && rows.length === 0 && <p style={muted}>This home has no beds yet. Draw one on the home's map.</p>}
      {rows.length > 0 && (
        <div className="report-scroll">
          <table className="report-table">
            <thead>
              <tr>
                <th>Bed</th>
                <th>Conditions</th>
                <th className="num">Growing</th>
                <th className="num">Plants</th>
                <th className="num">Species</th>
                <th className="num">Planned</th>
                <th className="num">Removed</th>
                <th className="num">Spent</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ bed, ...r }) => (
                <tr key={bed.id}>
                  <td>
                    <Link to={`/homes/${homeId}/beds/${bed.id}`}>{bed.name}</Link>
                    <span className="report-muted">, {bed.yard.name}</span>
                  </td>
                  <td className="nowrap">
                    <SunlightIcon value={bed.sunlight} size={16} /> <MoistureIcon value={bed.moisture} size={16} />
                  </td>
                  <td className="num">{r.plantedCount}</td>
                  <td className="num">{r.plantCount}</td>
                  <td className="num">{r.speciesCount}</td>
                  <td className="num">{r.plannedCount}</td>
                  <td className="num">{r.removedCount}</td>
                  <td className="num">{formatPrice(r.totalSpentCents)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th colSpan={2}>
                  {rows.length} {rows.length === 1 ? "bed" : "beds"}
                </th>
                <th className="num">{sum("plantedCount")}</th>
                <th className="num">{sum("plantCount")}</th>
                <th />
                <th className="num">{sum("plannedCount")}</th>
                <th className="num">{sum("removedCount")}</th>
                <th className="num">{formatPrice(sum("totalSpentCents"))}</th>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
      <p className="report-note">
        Growing, Planned, and Removed count plantings; Plants adds up their quantities. Spent includes removed plantings.
      </p>
    </PageLayout>
  );
}
