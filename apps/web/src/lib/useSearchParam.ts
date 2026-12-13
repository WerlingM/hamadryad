import { useSearchParams } from "react-router-dom";

/** One URL search parameter as state, so report filters survive reloads and can be shared. */
export function useSearchParam(name: string): [string, (value: string) => void] {
  const [params, setParams] = useSearchParams();
  const set = (value: string) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        if (value) next.set(name, value);
        else next.delete(name);
        return next;
      },
      { replace: true }
    );
  return [params.get(name) ?? "", set];
}
