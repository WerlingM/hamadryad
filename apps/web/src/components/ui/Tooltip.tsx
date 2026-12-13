import type { HTMLAttributes, ReactNode } from "react";
import "./tooltip.css";

interface TooltipProps extends Omit<HTMLAttributes<HTMLSpanElement>, "children"> {
  /** Text shown on hover and keyboard focus. */
  label: string;
  /** Make the wrapper reachable by keyboard so focus can reveal the tooltip. */
  focusable?: boolean;
  children: ReactNode;
}

/**
 * Shows `label` in a bubble above its children on hover or focus. The bubble is hidden from
 * screen readers, so give the wrapper or its content an accessible name of its own.
 */
export function Tooltip({ label, focusable = false, children, className, ...rest }: TooltipProps) {
  return (
    <span className={`tooltip ${className ?? ""}`} tabIndex={focusable ? 0 : undefined} {...rest}>
      {children}
      <span className="tooltip__bubble" aria-hidden>
        {label}
      </span>
    </span>
  );
}
