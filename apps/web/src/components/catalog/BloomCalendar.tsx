import { MONTHS, bloomMonths, formatBloom } from "../../lib/catalogAttributes";
import { Tooltip } from "../ui/Tooltip";
import "./bloomCalendar.css";

interface BloomCalendarProps {
  start?: number | null;
  end?: number | null;
  /** Larger cells, for the species detail page. */
  large?: boolean;
}

/** Twelve-month strip with the bloom window filled in; the current month's initial is emphasized. */
export function BloomCalendar({ start, end, large = false }: BloomCalendarProps) {
  const text = formatBloom(start, end);
  if (!text) return null;
  const blooming = bloomMonths(start, end);
  const now = new Date().getMonth();
  const label = `Blooms ${text}`;

  return (
    <Tooltip label={label} focusable role="img" aria-label={label}>
      <span className={large ? "bloom bloom--large" : "bloom"}>
        {MONTHS.map((month, i) => (
          <span key={month} className="bloom__month">
            <span className={blooming.has(i + 1) ? "bloom__cell bloom__cell--on" : "bloom__cell"} />
            <span className={i === now ? "bloom__initial bloom__initial--now" : "bloom__initial"}>{month[0]}</span>
          </span>
        ))}
      </span>
    </Tooltip>
  );
}
