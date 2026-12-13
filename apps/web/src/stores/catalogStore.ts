import { create } from "zustand";

interface CatalogState {
  /** Query string of the last catalog view ("?q=oak&sun=FULL_SUN", or ""), so back links can restore its filters. */
  lastSearch: string;
  setLastSearch: (search: string) => void;
}

export const useCatalogStore = create<CatalogState>()((set) => ({
  lastSearch: "",
  setLastSearch: (lastSearch) => set({ lastSearch }),
}));

/** Path back to the catalog list with the filters the user last had applied. */
export const useCatalogListPath = () => `/catalog${useCatalogStore((s) => s.lastSearch)}`;
