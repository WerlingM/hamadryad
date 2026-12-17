import { useEffect, useMemo } from "react";
import type { ExpressionSpecification, GeoJSONSource, MapLayerMouseEvent } from "maplibre-gl";
import { maplibregl } from "../map/maplibre";
import { useMap } from "../map/MapContext";
import type { PlacedPlantingFragment } from "../../gql/graphql";
import type { ResolvedSymbol } from "../../lib/plantSymbol";
import { useLayoutStore } from "../../stores/layoutStore";
import { addSymbolImages, CANOPY_SIZE, PATTERN_SIZE } from "./plantImages";
import { cappedIconSize, metersToPixels, plantFeatures, savedPlants } from "./plantFeatures";

const SOURCE_ID = "plants";
const CANOPY = "plants-canopy";
const BODY = "plants-body";
const PATTERN = "plants-pattern";
const OUTSIDE = "plants-outside";
/**
 * Invisible circles at each tree's canopy size, for hover. MapLibre hit-tests icons with their size
 * one zoom level in, so a canopy icon (which doubles each zoom) answers far outside what's drawn.
 */
const CANOPY_HIT = "plants-canopy-hit";
const LAYERS = [CANOPY, CANOPY_HIT, BODY, PATTERN, OUTSIDE];
/** Plants go under the bed name labels. */
const BEFORE = "beds-label";

const spread: ExpressionSpecification = ["get", "spreadM"];
/** Icons (whose see-through fill is baked in) fade only for planned plants. */
const faded: ExpressionSpecification = ["case", ["get", "planned"], 0.5, 1];

interface PlantLayerProps {
  beds: { id: string; plantings: PlacedPlantingFragment[] }[];
}

/**
 * Draws every placed plant as its plan symbol at its mature spread: trees as scalloped canopies,
 * other plants as filled circles, each with its pattern on top. While a bed is being arranged,
 * that bed shows the draft layout, with plants outside the bed ringed in red.
 */
export function PlantLayer({ beds }: PlantLayerProps) {
  const map = useMap();
  const { bedId: editingBed, plants: draft, bedOutline } = useLayoutStore();

  const data = useMemo(() => {
    const symbols: ResolvedSymbol[] = [];
    const plantings = beds.flatMap((bed) => bed.plantings);
    const plants = beds.flatMap((bed) => (bed.id === editingBed ? draft : savedPlants(bed.plantings)));
    const collection = plantFeatures(plantings, plants, editingBed ? bedOutline : null, (s) => symbols.push(s));
    return { collection, symbols };
  }, [beds, editingBed, draft, bedOutline]);

  useEffect(() => {
    const lat = map.getCenter().lat;
    const before = map.getLayer(BEFORE) ? BEFORE : undefined;
    map.addSource(SOURCE_ID, { type: "geojson", data: { type: "FeatureCollection", features: [] } });
    const iconLayout = { "icon-allow-overlap": true, "icon-ignore-placement": true, "symbol-z-order": "source" } as const;
    map.addLayer(
      {
        id: CANOPY,
        type: "symbol",
        source: SOURCE_ID,
        filter: ["get", "tree"],
        layout: { ...iconLayout, "icon-image": ["get", "canopy"], "icon-size": metersToPixels(spread, lat, 1 / CANOPY_SIZE) },
        paint: { "icon-opacity": faded },
      },
      before
    );
    map.addLayer(
      {
        id: CANOPY_HIT,
        type: "circle",
        source: SOURCE_ID,
        filter: ["get", "tree"],
        paint: { "circle-radius": metersToPixels(spread, lat, 0.5), "circle-opacity": 0, "circle-pitch-alignment": "map" },
      },
      before
    );
    map.addLayer(
      {
        id: BODY,
        type: "circle",
        source: SOURCE_ID,
        filter: ["!", ["get", "tree"]],
        paint: {
          "circle-radius": metersToPixels(spread, lat, 0.5),
          "circle-color": ["get", "fill"],
          "circle-opacity": ["get", "opacity"],
          "circle-stroke-color": ["get", "stroke"],
          "circle-stroke-width": 1,
          "circle-stroke-opacity": ["get", "opacity"],
          "circle-pitch-alignment": "map",
        },
      },
      before
    );
    map.addLayer(
      {
        id: PATTERN,
        type: "symbol",
        source: SOURCE_ID,
        layout: { ...iconLayout, "icon-image": ["get", "pattern"], "icon-size": cappedIconSize(spread, lat, PATTERN_SIZE) },
        paint: { "icon-opacity": faded },
      },
      before
    );
    map.addLayer(
      {
        id: OUTSIDE,
        type: "circle",
        source: SOURCE_ID,
        filter: ["get", "outside"],
        paint: {
          "circle-radius": ["+", metersToPixels(spread, lat, 0.5), 3],
          "circle-opacity": 0,
          "circle-stroke-color": "#a4452c", // --color-danger
          "circle-stroke-width": 2.5,
        },
      },
      before
    );

    // Hover names the plant.
    const popup = new maplibregl.Popup({ closeButton: false, closeOnClick: false, className: "map-tooltip", offset: 10 });
    const onMove = (e: MapLayerMouseEvent) => {
      const name = e.features?.[0]?.properties?.name;
      if (typeof name === "string") popup.setLngLat(e.lngLat).setText(name).addTo(map);
    };
    const onLeave = () => popup.remove();
    [BODY, CANOPY_HIT].forEach((layer) => {
      map.on("mousemove", layer, onMove);
      map.on("mouseleave", layer, onLeave);
    });

    return () => {
      popup.remove();
      [BODY, CANOPY_HIT].forEach((layer) => {
        map.off("mousemove", layer, onMove);
        map.off("mouseleave", layer, onLeave);
      });
      if (!map.getStyle()) return;
      [...LAYERS].reverse().forEach((id) => map.removeLayer(id));
      map.removeSource(SOURCE_ID);
    };
  }, [map]);

  useEffect(() => {
    data.symbols.forEach((symbol) => addSymbolImages(map, symbol));
    map.getSource<GeoJSONSource>(SOURCE_ID)?.setData(data.collection);
  }, [map, data]);

  return null;
}
