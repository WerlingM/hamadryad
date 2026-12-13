import type { CSSProperties } from "react";

// Shared inline styles. Colors come from the design tokens in src/theme.css.
export const input: CSSProperties = {
  display: "block",
  width: "100%",
  padding: "8px",
  marginTop: "4px",
  boxSizing: "border-box",
  font: "inherit",
};

export const field: CSSProperties = { display: "block", marginBottom: "12px" };

export const button: CSSProperties = {
  display: "inline-flex",
  alignItems: "center",
  gap: "6px",
  padding: "8px 14px",
  border: "1px solid var(--color-border-strong)",
  borderRadius: "4px",
  background: "var(--color-surface)",
  cursor: "pointer",
  font: "inherit",
};

export const primaryButton: CSSProperties = {
  ...button,
  background: "var(--color-primary)",
  borderColor: "var(--color-primary)",
  color: "var(--color-on-primary)",
};

export const dangerButton: CSSProperties = { ...button, borderColor: "var(--color-danger)", color: "var(--color-danger)" };

export const card: CSSProperties = {
  border: "1px solid var(--color-border)",
  borderRadius: "6px",
  padding: "16px",
  marginBottom: "12px",
  background: "var(--color-surface)",
};

export const row: CSSProperties = { display: "flex", gap: "8px", alignItems: "center" };

export const muted: CSSProperties = { color: "var(--color-text-muted)", margin: "4px 0" };

export const errorText: CSSProperties = { color: "var(--color-danger)", margin: "8px 0" };
