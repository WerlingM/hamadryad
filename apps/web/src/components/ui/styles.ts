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
  padding: "7px 14px",
  border: "1px solid var(--color-border-strong)",
  borderRadius: "var(--radius)",
  background: "var(--color-surface)",
  color: "var(--color-text)",
  cursor: "pointer",
  font: "inherit",
  fontWeight: 500,
  textDecoration: "none",
};

export const primaryButton: CSSProperties = {
  ...button,
  background: "var(--color-primary)",
  borderColor: "var(--color-primary)",
  color: "var(--color-on-primary)",
};

export const dangerButton: CSSProperties = { ...button, borderColor: "var(--color-danger)", color: "var(--color-danger)" };

/** A borderless button for icon-only controls (close, more actions). */
export const iconButton: CSSProperties = {
  ...button,
  padding: "4px",
  border: "1px solid transparent",
  background: "transparent",
  color: "var(--color-text-muted)",
};

export const card: CSSProperties = {
  border: "1px solid var(--color-border)",
  borderRadius: "var(--radius)",
  padding: "16px",
  marginBottom: "12px",
  background: "var(--color-surface)",
};

export const row: CSSProperties = { display: "flex", gap: "8px", alignItems: "center" };

export const muted: CSSProperties = { color: "var(--color-text-muted)", margin: "4px 0" };

export const errorText: CSSProperties = { color: "var(--color-danger)", margin: "8px 0" };
