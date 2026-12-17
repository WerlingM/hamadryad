import { useEffect } from "react";
import { useMap } from "./MapContext";
import { showBaseLayer } from "./baseStyle";
import { useMapStore, type BaseLayer } from "../../stores/mapStore";
import { button } from "../ui/styles";

const OPTIONS: { value: BaseLayer; label: string }[] = [
  { value: "map", label: "Map" },
  { value: "satellite", label: "Satellite" },
  { value: "plan", label: "Plan" },
];

export function BaseLayerToggle() {
  const map = useMap();
  const { baseLayer, setBaseLayer } = useMapStore();

  useEffect(() => {
    showBaseLayer(map, baseLayer);
  }, [map, baseLayer]);

  return (
    <div role="group" aria-label="Base map" style={{ display: "flex" }}>
      {OPTIONS.map(({ value, label }) => (
        <button
          key={value}
          aria-pressed={baseLayer === value}
          onClick={() => setBaseLayer(value)}
          style={{
            ...button,
            borderRadius: 0,
            background: baseLayer === value ? "var(--color-primary)" : "var(--color-surface)",
            color: baseLayer === value ? "var(--color-on-primary)" : "var(--color-text)",
          }}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
