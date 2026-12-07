import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { cn } from "@/lib/cn.js";

/**
 * Compact non-cluttered OpenStreetMap preview for a single cinema branch.
 *
 * @param {{
 *   lat: number,
 *   lng: number,
 *   name: string,
 *   className?: string
 * }} props
 */
export function CinemaMiniMap({ lat, lng, name, className }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: [lat, lng],
      zoom: 14,
      zoomControl: false,
      attributionControl: false,
      scrollWheelZoom: false,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      maxZoom: 18,
    }).addTo(map);

    L.circleMarker([lat, lng], {
      radius: 8,
      color: "#ffffff",
      weight: 2,
      fillColor: "#ef4444",
      fillOpacity: 1,
    })
      .bindTooltip(name, { direction: "top", offset: [0, -8] })
      .addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, [lat, lng, name]);

  return (
    <div
      role="region"
      aria-label={`Map showing ${name}`}
      className={cn(
        "relative w-full h-44 rounded-control border border-line overflow-hidden bg-canvas",
        "[&_.leaflet-tile-pane]:invert [&_.leaflet-tile-pane]:hue-rotate-180 [&_.leaflet-tile-pane]:brightness-90 [&_.leaflet-tile-pane]:contrast-95 [&_.leaflet-tile-pane]:saturate-75",
        className
      )}
    >
      <div ref={containerRef} className="w-full h-full z-0" />
    </div>
  );
}

export default CinemaMiniMap;

