import { Link } from "react-router-dom";
import { Sprout } from "lucide-react";
import type { Moisture, PlantingSummaryFragment, Sunlight } from "../../gql/graphql";
import { formatDay } from "../../lib/plantingAttributes";
import { muted, row } from "../ui/styles";
import { FitWarning } from "./FitWarning";
import { StatusBadge } from "./StatusBadge";
import "./plantings.css";

interface PlantingCardProps {
  planting: PlantingSummaryFragment;
  to: string;
  bed: { sunlight: Sunlight; moisture: Moisture };
}

/** One planting in a bed's list: photo or sprout, quantity and name, status, and a fit warning. */
export function PlantingCard({ planting, to, bed }: PlantingCardProps) {
  const { species } = planting;
  const photo = planting.photos[0];
  const planted = planting.status === "PLANTED" && formatDay(planting.datePlanted);

  return (
    <li className="planting-card">
      {photo ? (
        <img className="planting-card__thumb" src={photo.url} alt="" loading="lazy" />
      ) : (
        <span className="planting-card__thumb planting-card__thumb--empty" aria-hidden>
          <Sprout size={20} />
        </span>
      )}
      <div style={{ minWidth: 0, flex: 1 }}>
        <div style={{ ...row, justifyContent: "space-between", alignItems: "flex-start" }}>
          <Link to={to} className="title-link planting-card__name">
            {planting.quantity > 1 && <span className="planting-card__qty">{planting.quantity} × </span>}
            {planting.nickname ?? species.commonName}
          </Link>
          <FitWarning species={species} bed={bed} align="end" />
        </div>
        <div className="scientific-name" style={{ fontSize: "0.9rem" }}>
          {species.scientificName}
        </div>
        <div style={{ ...row, gap: "8px", marginTop: "4px" }}>
          <StatusBadge status={planting.status} />
          {planted && <span style={{ ...muted, margin: 0, fontSize: "0.85rem" }}>{planted}</span>}
        </div>
      </div>
    </li>
  );
}
