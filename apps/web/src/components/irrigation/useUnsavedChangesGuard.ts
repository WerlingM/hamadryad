import { useEffect } from "react";
import { useBlocker } from "react-router-dom";

const MESSAGE = "You have unsaved irrigation changes. Leave and discard them?";

/**
 * While `dirty`, asks before leaving: on in-app navigation outside `keepPrefix` (moving between
 * beds of the same home is fine) and on closing or reloading the tab.
 */
export function useUnsavedChangesGuard(dirty: boolean, keepPrefix: string) {
  const blocker = useBlocker(({ nextLocation }) => dirty && !nextLocation.pathname.startsWith(keepPrefix));

  useEffect(() => {
    if (blocker.state !== "blocked") return;
    if (window.confirm(MESSAGE)) blocker.proceed();
    else blocker.reset();
  }, [blocker]);

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);
}

export const confirmDiscard = () => window.confirm("Discard your unsaved irrigation changes?");
