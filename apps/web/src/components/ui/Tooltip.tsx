import type { HTMLAttributes, ReactNode } from "react";
import "./tooltip.css";

interface TooltipProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Text shown on hover and keyboard focus. */
  label: string;
  /** Make the wrapper reachable by keyboard so focus can reveal the tooltip. */
  focusable?: boolean;
  /** "end" for anchors near a right edge, so the bubble doesn't run off it. */
  align?: "center" | "end";
  children: ReactNode;
}

/**
 * Shows `label` in a bubble above its children on hover or focus. The bubble is hidden from
 * screen readers, so give the wrapper or its content an accessible name of its own.
 */
export function Tooltip({ label, focusable = false, align = "center", children, className, ...rest }: TooltipProps) {
  return (
    <span className={["tooltip", align === "end" && "tooltip--end", className].filter(Boolean).join(" ")} tabIndex={focusable ? 0 : undefined} {...rest}>
      {children}
      <span className="tooltip__bubble" aria-hidden>
        {label}
      </span>
    </span>
  );
}
