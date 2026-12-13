import { button, input, row } from "../ui/styles";

export interface LinkValue {
  label: string;
  url: string;
}

interface ExternalLinksFieldProps {
  links: LinkValue[];
  onChange: (links: LinkValue[]) => void;
}

/** Editable list of { label, url } reference links. */
export function ExternalLinksField({ links, onChange }: ExternalLinksFieldProps) {
  const update = (index: number, patch: Partial<LinkValue>) =>
    onChange(links.map((link, i) => (i === index ? { ...link, ...patch } : link)));

  return (
    <fieldset style={{ border: "1px solid var(--color-border)", borderRadius: "4px", marginBottom: "12px" }}>
      <legend>Reference links</legend>
      {links.map((link, i) => (
        <div key={i} style={{ ...row, marginBottom: "8px" }}>
          <input
            style={{ ...input, marginTop: 0, flex: 1 }}
            placeholder="Label (e.g. Wikipedia)"
            aria-label={`Link ${i + 1} label`}
            value={link.label}
            onChange={(e) => update(i, { label: e.target.value })}
            required
            maxLength={100}
          />
          <input
            style={{ ...input, marginTop: 0, flex: 2 }}
            type="url"
            placeholder="https://…"
            aria-label={`Link ${i + 1} URL`}
            value={link.url}
            onChange={(e) => update(i, { url: e.target.value })}
            required
          />
          <button type="button" style={button} onClick={() => onChange(links.filter((_, j) => j !== i))}>
            Remove
          </button>
        </div>
      ))}
      <button type="button" style={button} onClick={() => onChange([...links, { label: "", url: "" }])}>
        Add link
      </button>
    </fieldset>
  );
}
