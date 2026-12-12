import { useOutletContext } from "react-router-dom";
import type { HomeQuery } from "../../gql/graphql";

export type MapHome = NonNullable<HomeQuery["home"]>;

/** Data the home map page shares with panels rendered in its <Outlet>. */
export interface HomeOutletContext {
  home: MapHome;
  editable: boolean;
}

export const useHomeOutlet = () => useOutletContext<HomeOutletContext>();
