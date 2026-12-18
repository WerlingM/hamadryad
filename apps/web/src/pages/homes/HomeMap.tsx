import { useMemo } from "react";
import { Outlet, useNavigate, useParams } from "react-router-dom";
import { Droplets, House } from "lucide-react";
import { useHomeQuery } from "../../gql/graphql";
import { AppHeader } from "../../components/layout/AppHeader";
import { PageLayout } from "../../components/layout/PageLayout";
import { MapSidebar } from "../../components/map/MapSidebar";
import { YardMap } from "../../components/map/YardMap";
import { ParcelLayer } from "../../components/map/ParcelLayer";
import { BaseLayerToggle } from "../../components/map/BaseLayerToggle";
import { BedLayer } from "../../components/map/BedLayer";
import { BedDrawControl } from "../../components/map/BedDrawControl";
import { MapLegend } from "../../components/map/MapLegend";
import { IrrigationLayer } from "../../components/irrigation/IrrigationLayer";
import { IrrigationDrawControl } from "../../components/irrigation/IrrigationDrawControl";
import { IrrigationEditor } from "../../components/irrigation/IrrigationEditor";
import { PlantLayer } from "../../components/plants/PlantLayer";
import { LayoutDrawControl } from "../../components/plants/LayoutDrawControl";
import { LayoutEditor } from "../../components/plants/LayoutEditor";
import { useLayoutStore } from "../../stores/layoutStore";
import { useIrrigationStore } from "../../stores/irrigationStore";
import { layerFeatures } from "../../lib/featureLayer";
import type { IrrigationFeature } from "../../lib/irrigation";
import { SITE_KIND_VALUES, type SiteFeature } from "../../lib/siteFeatures";
import { useSiteStore } from "../../stores/siteStore";
import { SiteLayer } from "../../components/site/SiteLayer";
import { SiteDrawControl } from "../../components/site/SiteDrawControl";
import { SiteEditor } from "../../components/site/SiteEditor";
import { LayerToggle } from "../../components/featureLayer/LayerToggle";
import { errorText } from "../../components/ui/styles";
import { geometryBounds } from "../../lib/geo";
import { canEdit } from "../../lib/roles";
import type { HomeOutletContext } from "./homeOutlet";
import "./homeMap.css";
import { errorMessage } from "../../lib/errors";

/**
 * Core page for a home: sidebar with details and yards beside a full-screen map.
 * Child routes (bed details) render in the <Outlet> to the right of the map.
 * On phones the map sits on top, followed by the bed panel and then the sidebar.
 */
export default function HomeMap() {
  const { homeId = "", bedId } = useParams();
  const navigate = useNavigate();
  const { data, loading, error } = useHomeQuery({ variables: { id: homeId } });
  const home = data?.home;
  const beds = useMemo(() => home?.yards.flatMap((yard) => yard.beds) ?? [], [home]);
  const irrigation = useMemo(() => layerFeatures<IrrigationFeature>(home?.irrigationLayer?.featureCollection), [home]);
  const site = useMemo(() => layerFeatures<SiteFeature>(home?.siteLayer?.featureCollection), [home]);
  const editingIrrigation = useIrrigationStore((s) => s.editing);
  const showIrrigation = useIrrigationStore((s) => s.visible) && irrigation.length > 0;
  const editingSite = useSiteStore((s) => s.editing);
  const siteVisible = useSiteStore((s) => s.visible);
  const siteKinds = useMemo(() => (siteVisible ? SITE_KIND_VALUES.filter((k) => site.some((f) => f.properties.kind === k)) : []), [site, siteVisible]);
  const arrangingId = useLayoutStore((s) => s.bedId);
  const arrangingBed = beds.find((b) => b.id === arrangingId);

  if (loading || error || !home) {
    return (
      <PageLayout title="Home" back={{ to: "/homes", label: "Homes" }}>
        {loading && <p>Loading…</p>}
        {error && <p style={errorText}>{errorMessage(error)}</p>}
        {!loading && !error && <p style={errorText}>Home not found.</p>}
      </PageLayout>
    );
  }

  const editable = canEdit(home.myRole);
  return (
    <div className="home-map">
      <AppHeader />
      <div className="home-map__body">
        <MapSidebar home={home} />
        <div className="home-map__map">
          <YardMap initialBounds={geometryBounds(home.parcelGeoJson)}>
            <ParcelLayer geometry={home.parcelGeoJson} />
            <BedLayer beds={beds} selectedId={bedId} onSelect={(id) => navigate(`/homes/${home.id}/beds/${id}`)} />
            <PlantLayer beds={beds} />
            <SiteLayer saved={site} />
            <IrrigationLayer saved={irrigation} />
            <BedDrawControl />
            <LayoutDrawControl />
            <SiteDrawControl />
            <IrrigationDrawControl />
            <div className="map-toolbar">
              <BaseLayerToggle />
              <LayerToggle
                store={useSiteStore}
                layer={home.siteLayer}
                editable={editable}
                label="Site"
                icon={House}
                createLabel="Draw site features"
                editLabel="Edit site features"
              />
              <LayerToggle
                store={useIrrigationStore}
                layer={home.irrigationLayer}
                editable={editable}
                label="Irrigation"
                icon={Droplets}
                createLabel="Sketch irrigation"
                editLabel="Edit irrigation"
              />
            </div>
          </YardMap>
          {arrangingBed ? (
            <LayoutEditor homeId={home.id} bed={arrangingBed} />
          ) : editingIrrigation ? (
            <IrrigationEditor homeId={home.id} />
          ) : editingSite ? (
            <SiteEditor homeId={home.id} />
          ) : (
            (beds.length > 0 || showIrrigation || siteKinds.length > 0) && (
              <MapLegend showBeds={beds.length > 0} showParcel={!!home.parcelGeoJson} showIrrigation={showIrrigation} siteKinds={siteKinds} />
            )
          )}
        </div>
        <Outlet context={{ home, editable } satisfies HomeOutletContext} />
      </div>
    </div>
  );
}
