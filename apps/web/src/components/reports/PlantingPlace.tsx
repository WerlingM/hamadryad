import { Link } from "react-router-dom";
import type { ReportPlantingPlaceFragment } from "../../gql/graphql";

/** "Sunny border, Back (Suburban Home)", linking to the planting on its home's map. */
export function PlantingPlace({ planting, showHome = true }: { planting: ReportPlantingPlaceFragment; showHome?: boolean }) {
  const { bed } = planting;
  const home = bed.yard.home;
  return (
    <Link to={`/homes/${home.id}/beds/${bed.id}/plantings/${planting.id}`}>
      {bed.name}
      <span className="report-muted">
        , {bed.yard.name}
        {showHome && ` (${home.name})`}
      </span>
    </Link>
  );
}
