import type { CSSProperties } from "react";

const chip: CSSProperties = {
  display: "inline-block",
  padding: "2px 8px",
  margin: "4px 4px 0 0",
  borderRadius: "10px",
  // Longhand border properties, so selectedChip can swap borderColor without React style warnings.
  borderWidth: "1px",
  borderStyle: "solid",
  borderColor: "#cdd8c8",
  background: "#eef3ea",
  color: "#2f6b3a",
  fontFamily: "inherit",
  fontSize: "0.85em",
};

export const selectedChip: CSSProperties = { ...chip, background: "#2f6b3a", borderColor: "#2f6b3a", color: "#fff" };
export const tagChip = chip;

/** Read-only tag chips. */
export function TagList({ tags }: { tags: string[] }) {
  if (!tags.length) return null;
  return (
    <div>
      {tags.map((tag) => (
        <span key={tag} style={chip}>
          {tag}
        </span>
      ))}
    </div>
  );
}
