import { useEffect } from "react";
import { useBlocker } from "react-router-dom";

/**
 * While `dirty`, asks before leaving: on in-app navigation outside `keepPrefix` (moving between
 * beds of the same home is fine) and on closing or reloading the tab. `what` names the changes,
 * e.g. "irrigation changes".
 */
export function useUnsavedChangesGuard(dirty: boolean, keepPrefix: string, what: string) {
  const blocker = useBlocker(({ nextLocation }) => dirty && !nextLocation.pathname.startsWith(keepPrefix));

  useEffect(() => {
    if (blocker.state !== "blocked") return;
    if (window.confirm(`You have unsaved ${what}. Leave and discard them?`)) blocker.proceed();
    else blocker.reset();
  }, [blocker, what]);

  useEffect(() => {
    if (!dirty) return;
    const onBeforeUnload = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", onBeforeUnload);
    return () => window.removeEventListener("beforeunload", onBeforeUnload);
  }, [dirty]);
}
