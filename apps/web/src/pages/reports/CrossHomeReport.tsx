import { Link } from "react-router-dom";
import { ArrowRightLeft } from "lucide-react";
import { useCrossHomeCandidatesQuery } from "../../gql/graphql";
import { PageLayout } from "../../components/layout/PageLayout";
import { HomeSelect } from "../../components/reports/HomeSelect";
import { PlantingPlace } from "../../components/reports/PlantingPlace";
import { PrintButton } from "../../components/reports/PrintButton";
import { BloomCalendar } from "../../components/catalog/BloomCalendar";
import { MoistureIcon, SunlightIcon } from "../../components/ui/ConditionIcons";
import { Tooltip } from "../../components/ui/Tooltip";
import { errorText, iconButton, muted } from "../../components/ui/styles";
import { useSearchParam } from "../../lib/useSearchParam";
import "../../components/reports/reports.css";
import { errorMessage } from "../../lib/errors";

export function CrossHomeReport() {
  const [source, setSource] = useSearchParam("from");
  const [target, setTarget] = useSearchParam("to");
  const ready = !!source && !!target && source !== target;
  const { data, loading, error } = useCrossHomeCandidatesQuery({
    variables: { sourceHomeId: source, targetHomeId: target },
    skip: !ready,
  });
  const candidates = data?.crossHomeCandidates ?? [];

  const swap = () => {
    setSource(target);
    setTarget(source);
  };

  return (
    <PageLayout title="Plants to try elsewhere" back={{ to: "/reports", label: "Reports" }} actions={<PrintButton />}>
      <p style={muted}>
        Plants growing at one home that aren't yet at the other, matched to the other home's beds by sun and moisture.
      </p>
      <div className="report-filters report-filters--pair">
        <HomeSelect label="Doing well at" value={source} onChange={setSource} exclude={target} />
        <Tooltip label="Swap homes">
          <button aria-label="Swap homes" style={iconButton} onClick={swap} disabled={!source && !target} className="no-print">
            <ArrowRightLeft size={18} />
          </button>
        </Tooltip>
        <HomeSelect label="Candidates for" value={target} onChange={setTarget} exclude={source} />
      </div>
      {!ready && <p style={muted}>Choose both homes to see candidates.</p>}
      {error && <p style={errorText}>{errorMessage(error)}</p>}
      {loading && <p>Loading…</p>}
      {ready && data && candidates.length === 0 && (
        <p style={muted}>
          No candidates. Either nothing is marked Planted at the first home, everything there is already at the second, or none of the
          second home's beds have the right sun and moisture.
        </p>
      )}
      <ol className="candidate-list">
        {candidates.map(({ species, sourcePlantings, fittingBeds }) => (
          <li key={species.id} className="candidate">
            <div className="candidate__head">
              <span>
                <Link to={`/catalog/${species.id}`} className="candidate__name">
                  {species.commonName}
                </Link>{" "}
                <em className="report-muted">{species.scientificName}</em>
              </span>
              <span className="nowrap">
                <SunlightIcon value={species.sunlight} /> <MoistureIcon value={species.moisture} align="end" />
              </span>
            </div>
            <BloomCalendar start={species.bloomMonthStart} end={species.bloomMonthEnd} />
            <dl className="candidate__facts">
              <dt>Growing in</dt>
              <dd>
                {sourcePlantings.map((p, i) => (
                  <span key={p.id}>
                    {i > 0 && "; "}
                    <PlantingPlace planting={p} showHome={false} />
                  </span>
                ))}
              </dd>
              <dt>Would suit</dt>
              <dd>
                {fittingBeds.map((bed, i) => (
                  <span key={bed.id}>
                    {i > 0 && "; "}
                    <Link to={`/homes/${target}/beds/${bed.id}`}>{bed.name}</Link>
                    <span className="report-muted">, {bed.yard.name}</span>
                  </span>
                ))}
              </dd>
            </dl>
          </li>
        ))}
      </ol>
    </PageLayout>
  );
}
