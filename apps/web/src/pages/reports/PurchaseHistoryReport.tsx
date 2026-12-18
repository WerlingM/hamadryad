import { usePurchaseHistoryQuery } from "../../gql/graphql";
import { PageLayout } from "../../components/layout/PageLayout";
import { HomeSelect } from "../../components/reports/HomeSelect";
import { PlantingPlace } from "../../components/reports/PlantingPlace";
import { PrintButton } from "../../components/reports/PrintButton";
import { errorText, input, muted } from "../../components/ui/styles";
import { formatDay, formatPrice } from "../../lib/plantingAttributes";
import { useSearchParam } from "../../lib/useSearchParam";
import "../../components/reports/reports.css";
import { errorMessage } from "../../lib/errors";

export function PurchaseHistoryReport() {
  const [homeId, setHomeId] = useSearchParam("home");
  const [from, setFrom] = useSearchParam("from");
  const [to, setTo] = useSearchParam("to");
  const [source, setSource] = useSearchParam("source");
  const { data, loading, error } = usePurchaseHistoryQuery({
    variables: { filter: { homeId: homeId || null, from: from || null, to: to || null, source: source || null } },
  });
  const rows = data?.purchaseHistory ?? [];
  const total = rows.reduce((sum, p) => sum + (p.pricePaidCents ?? 0), 0);
  const plants = rows.reduce((sum, p) => sum + p.quantity, 0);

  return (
    <PageLayout title="Purchase history" back={{ to: "/reports", label: "Reports" }} actions={<PrintButton />}>
      <div className="report-filters">
        <HomeSelect label="Home" value={homeId} onChange={setHomeId} allLabel="All homes" />
        <label className="report-filter">
          Bought from
          <input type="date" value={from} onChange={(e) => setFrom(e.target.value)} style={input} />
        </label>
        <label className="report-filter">
          Bought to
          <input type="date" value={to} onChange={(e) => setTo(e.target.value)} style={input} />
        </label>
        <label className="report-filter">
          Source
          <input type="search" placeholder="e.g. nursery name" value={source} onChange={(e) => setSource(e.target.value)} style={input} />
        </label>
      </div>
      {error && <p style={errorText}>{errorMessage(error)}</p>}
      {loading && !data && <p>Loading…</p>}
      {data && rows.length === 0 && <p style={muted}>No purchases match. Add a purchase date, source, or price to a planting to see it here.</p>}
      {rows.length > 0 && (
        <div className="report-scroll">
          <table className="report-table">
            <thead>
              <tr>
                <th>Bought</th>
                <th>Plant</th>
                <th className="num">Qty</th>
                <th>Source</th>
                <th>Where</th>
                <th className="num">Paid</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((p) => (
                <tr key={p.id}>
                  <td className="nowrap">{formatDay(p.datePurchased) ?? <span className="report-muted">Unknown</span>}</td>
                  <td>
                    {p.species.commonName}
                    {p.status === "REMOVED" && <span className="report-muted"> (removed)</span>}
                  </td>
                  <td className="num">{p.quantity}</td>
                  <td>{p.source ?? <span className="report-muted">—</span>}</td>
                  <td>
                    <PlantingPlace planting={p} showHome={!homeId} />
                  </td>
                  <td className="num">{formatPrice(p.pricePaidCents) ?? <span className="report-muted">—</span>}</td>
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th colSpan={2}>
                  {rows.length} {rows.length === 1 ? "purchase" : "purchases"}
                </th>
                <th className="num">{plants}</th>
                <th colSpan={2} />
                <th className="num">{formatPrice(total)}</th>
              </tr>
            </tfoot>
          </table>
        </div>
      )}
    </PageLayout>
  );
}
