import { Link } from "react-router-dom";
import { ArrowRightLeft, CalendarDays, Receipt, Table2, type LucideIcon } from "lucide-react";
import { PageLayout } from "../../components/layout/PageLayout";
import "../../components/reports/reports.css";

const REPORTS: { to: string; title: string; description: string; icon: LucideIcon }[] = [
  {
    to: "maintenance",
    title: "Maintenance calendar",
    description: "What to prune, cut back, leave standing, and water each month, for the plants you have.",
    icon: CalendarDays,
  },
  {
    to: "candidates",
    title: "Plants to try elsewhere",
    description: "Plants growing at one home that would suit a bed at another.",
    icon: ArrowRightLeft,
  },
  { to: "purchases", title: "Purchase history", description: "Every plant you bought: when, where from, and what it cost.", icon: Receipt },
  { to: "beds", title: "Bed summary", description: "Plantings, plants, species, and spend for each bed at a home.", icon: Table2 },
];

export function ReportsHub() {
  return (
    <PageLayout title="Reports">
      <ul className="report-hub">
        {REPORTS.map(({ to, title, description, icon: Icon }) => (
          <li key={to}>
            <Link to={to} className="report-hub__link">
              <Icon size={22} aria-hidden className="report-hub__icon" />
              <span>
                <strong className="report-hub__title">{title}</strong>
                <span className="report-muted">{description}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </PageLayout>
  );
}
