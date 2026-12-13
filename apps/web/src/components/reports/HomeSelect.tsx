import { useReportHomesQuery } from "../../gql/graphql";
import { input } from "../ui/styles";

interface HomeSelectProps {
  label: string;
  value: string;
  onChange: (homeId: string) => void;
  /** Text for an "every home" choice (value ""); omit to require a home. */
  allLabel?: string;
  /** A home to leave out, e.g. the other side of a comparison. */
  exclude?: string;
}

/** A labelled picker over the homes the user belongs to. */
export function HomeSelect({ label, value, onChange, allLabel, exclude }: HomeSelectProps) {
  const { data } = useReportHomesQuery();
  const homes = (data?.homes ?? []).filter((h) => h.id !== exclude);
  return (
    <label className="report-filter">
      {label}
      <select value={value} onChange={(e) => onChange(e.target.value)} style={input}>
        {allLabel !== undefined ? <option value="">{allLabel}</option> : <option value="" disabled>Choose a home</option>}
        {homes.map((h) => (
          <option key={h.id} value={h.id}>
            {h.name}
          </option>
        ))}
      </select>
    </label>
  );
}
