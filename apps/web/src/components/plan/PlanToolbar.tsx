import { Printer } from "lucide-react";
import { MONTH_NAMES } from "../../lib/maintenance";
import { PAPERS, PAPER_VALUES, type Paper } from "../../lib/plan/sheetLayout";
import type { LegendGrouping } from "../../lib/plan/planLegend";
import { button, input } from "../ui/styles";

interface PlanToolbarProps {
  yards: { id: string; name: string; beds: { id: string; name: string }[] }[];
  sheet: string;
  onSheet: (sheet: string) => void;
  paper: Paper;
  onPaper: (paper: Paper) => void;
  month: number;
  onMonth: (month: number) => void;
  grouping: LegendGrouping;
  onGrouping: (grouping: LegendGrouping) => void;
}

const select = { ...input, marginTop: 0, width: "auto" };

/** What the sheet shows and how it prints: property, yard or bed; paper; bloom month; legend grouping. */
export function PlanToolbar(props: PlanToolbarProps) {
  const { yards, sheet, onSheet, paper, onPaper, month, onMonth, grouping, onGrouping } = props;
  return (
    <>
      <label className="plan-toolbar__field">
        Sheet
        <select style={select} value={sheet} onChange={(e) => onSheet(e.target.value)}>
          <option value="">Whole property</option>
          {yards.map((yard) => (
            <optgroup key={yard.id} label={yard.name}>
              <option value={`yard:${yard.id}`}>All of {yard.name}</option>
              {yard.beds.map((bed) => (
                <option key={bed.id} value={`bed:${bed.id}`}>
                  {bed.name}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
      </label>
      <label className="plan-toolbar__field">
        Paper
        <select style={select} value={paper} onChange={(e) => onPaper(e.target.value as Paper)}>
          {PAPER_VALUES.map((p) => (
            <option key={p} value={p}>
              {PAPERS[p].label}
            </option>
          ))}
        </select>
      </label>
      <label className="plan-toolbar__field">
        Group plant list by
        <select style={select} value={grouping} onChange={(e) => onGrouping(e.target.value as LegendGrouping)}>
          <option value="form">Plant form</option>
          <option value="moisture">Soil moisture</option>
        </select>
      </label>
      <label className="plan-toolbar__field plan-toolbar__month">
        <span>
          Bloom color: <strong>{month ? MONTH_NAMES[month - 1] : "All year"}</strong>
        </span>
        <input
          type="range"
          min={0}
          max={12}
          value={month}
          onChange={(e) => onMonth(Number(e.target.value))}
          aria-valuetext={month ? `Only plants blooming in ${MONTH_NAMES[month - 1]} in color` : "Every plant in its bloom color"}
        />
      </label>
      <button style={button} onClick={() => window.print()}>
        <Printer size={16} aria-hidden />
        Print
      </button>
    </>
  );
}
