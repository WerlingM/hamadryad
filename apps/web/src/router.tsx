/**
 * @file The app's pages and their addresses.
 */

import { lazy, Suspense, type ReactNode } from "react";
import { createBrowserRouter, Navigate } from "react-router-dom";
import { Login } from "./pages/Login";
import { HomesList } from "./pages/homes/HomesList";
import { HomeFormPage } from "./pages/homes/HomeFormPage";
import { ProtectedRoute } from "./components/layout/ProtectedRoute";
import { BedDetailPanel } from "./components/beds/BedDetailPanel";
import { PlantingDetailPanel } from "./components/plantings/PlantingDetailPanel";
import { CatalogBrowse } from "./pages/catalog/CatalogBrowse";
import { SpeciesDetail } from "./pages/catalog/SpeciesDetail";
import { SpeciesFormPage } from "./pages/catalog/SpeciesFormPage";
import { ReportsHub } from "./pages/reports/ReportsHub";
import { PurchaseHistoryReport } from "./pages/reports/PurchaseHistoryReport";
import { BedSummaryReport } from "./pages/reports/BedSummaryReport";
import { CrossHomeReport } from "./pages/reports/CrossHomeReport";
import { MaintenanceReport } from "./pages/reports/MaintenanceReport";
import { MaintenancePoster } from "./pages/reports/MaintenancePoster";
import { AccountPage } from "./pages/account/AccountPage";

// The map page pulls in MapLibre (~1 MB), so load it only when needed.
const HomeMap = lazy(() => import("./pages/homes/HomeMap"));
const PlanSheetPage = lazy(() => import("./pages/homes/PlanSheetPage"));

const protect = (element: ReactNode) => (
  <ProtectedRoute>
    <Suspense fallback={<p style={{ padding: "24px" }}>Loading…</p>}>{element}</Suspense>
  </ProtectedRoute>
);

export const router = createBrowserRouter([
  { path: "/", element: <Navigate to="/homes" replace /> },
  { path: "/login", element: <Login /> },
  { path: "/account", element: protect(<AccountPage />) },
  { path: "/homes", element: protect(<HomesList />) },
  { path: "/homes/new", element: protect(<HomeFormPage />) },
  {
    path: "/homes/:homeId",
    element: protect(<HomeMap />),
    children: [
      { path: "beds/:bedId", element: <BedDetailPanel /> },
      { path: "beds/:bedId/plantings/:plantingId", element: <PlantingDetailPanel /> },
    ],
  },
  { path: "/homes/:homeId/edit", element: protect(<HomeFormPage />) },
  { path: "/homes/:homeId/plan", element: protect(<PlanSheetPage />) },
  { path: "/catalog", element: protect(<CatalogBrowse />) },
  { path: "/catalog/new", element: protect(<SpeciesFormPage />) },
  { path: "/catalog/:speciesId", element: protect(<SpeciesDetail />) },
  { path: "/catalog/:speciesId/edit", element: protect(<SpeciesFormPage />) },
  { path: "/reports", element: protect(<ReportsHub />) },
  { path: "/reports/maintenance", element: protect(<MaintenanceReport />) },
  { path: "/reports/maintenance/poster", element: protect(<MaintenancePoster />) },
  { path: "/reports/candidates", element: protect(<CrossHomeReport />) },
  { path: "/reports/purchases", element: protect(<PurchaseHistoryReport />) },
  { path: "/reports/beds", element: protect(<BedSummaryReport />) },
]);
