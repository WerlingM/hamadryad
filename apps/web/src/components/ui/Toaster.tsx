import { useEffect } from "react";
import { X } from "lucide-react";
import { useToastStore } from "../../stores/toastStore";
import { errorMessage, isExpectedFailure } from "../../lib/errors";
import "./toaster.css";

/**
 * Shows failures nothing else reported: any rejected promise left uncaught (a save started
 * from a button with no error display, say) becomes a toast. Errors a form or panel catches
 * stay where they are.
 */
export function Toaster() {
  const { toasts, push, dismiss } = useToastStore();

  useEffect(() => {
    const onRejection = ({ reason }: PromiseRejectionEvent) => {
      if (reason instanceof DOMException && reason.name === "AbortError") return; // cancelled, e.g. map tiles
      push(isExpectedFailure(reason) ? errorMessage(reason) : "Something went wrong. Reload the page and try again.");
    };
    window.addEventListener("unhandledrejection", onRejection);
    return () => window.removeEventListener("unhandledrejection", onRejection);
  }, [push]);

  return (
    <div className="toaster no-print" role="status" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className="toaster__toast">
          <span>{t.message}</span>
          <button type="button" className="toaster__close" onClick={() => dismiss(t.id)} aria-label="Dismiss">
            <X size={16} aria-hidden />
          </button>
        </div>
      ))}
    </div>
  );
}
