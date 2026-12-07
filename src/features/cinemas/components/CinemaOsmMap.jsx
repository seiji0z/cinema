import React, { useEffect, useRef } from "react";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Link } from "react-router";
import { Plus, Minus, RotateCcw, ArrowRight, X, MapPin } from "lucide-react";
import { paths } from "@/routes/paths.js";
import { HALL_TYPES } from "@/lib/constants.js";
import { Badge } from "@/components/ui/Badge.jsx";
import { cn } from "@/lib/cn.js";

const PH_CENTER = [12.8797, 121.774];
const PH_ZOOM = 6;

/**
 * Interactive OpenStreetMap view of SM Cinema branches powered by Leaflet.
 *
 * @param {{
 *   cinemas: import("@/api/types.js").Cinema[],
 *   selectedCinema: (import("@/api/types.js").Cinema & { distanceKm?: number }) | null,
 *   onSelectCinema: (cinema: import("@/api/types.js").Cinema | null) => void,
 *   userCoords: { lat: number, lng: number } | null,
 *   focusArea: { center: [number, number], zoom: number } | null,
 *   className?: string
 * }} props
 */
export function CinemaOsmMap({
  cinemas,
  selectedCinema,
  onSelectCinema,
  userCoords,
  focusArea,
  className,
}) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const markersLayerRef = useRef(null);
  const userMarkerRef = useRef(null);

  // Initialize Leaflet map once
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current, {
      center: PH_CENTER,
      zoom: PH_ZOOM,
      zoomControl: false,
      minZoom: 5,
      maxZoom: 18,
    });

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution:
        '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noreferrer">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    markersLayerRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
      markersLayerRef.current = null;
      userMarkerRef.current = null;
    };
  }, []);

  // Render cinema markers whenever cinemas or selectedCinema changes
  useEffect(() => {
    const layer = markersLayerRef.current;
    const map = mapRef.current;
    if (!layer || !map) return;

    layer.clearLayers();

    cinemas.forEach((cinema) => {
      const isSelected = selectedCinema?.id === cinema.id;

      const marker = L.circleMarker([cinema.lat, cinema.lng], {
        radius: isSelected ? 10 : 7,
        color: isSelected ? "#6ea0f7" : "#ffffff",
        weight: isSelected ? 3 : 2,
        opacity: 0.95,
        fillColor: isSelected ? "#155bce" : "#ef4444",
        fillOpacity: 1,
      });

      marker.bindTooltip(cinema.name, {
        direction: "top",
        offset: [0, -8],
      });

      marker.on("click", () => {
        onSelectCinema(cinema);
      });

      marker.addTo(layer);
    });
  }, [cinemas, selectedCinema, onSelectCinema]);

  // Pan/zoom when selectedCinema changes
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !selectedCinema) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    const targetZoom = Math.max(map.getZoom(), 12);
    if (prefersReducedMotion) {
      map.setView([selectedCinema.lat, selectedCinema.lng], targetZoom, {
        animate: false,
      });
    } else {
      map.flyTo([selectedCinema.lat, selectedCinema.lng], targetZoom, {
        duration: 0.6,
      });
    }
  }, [selectedCinema]);

  // Pan/zoom when focusArea changes (e.g. clicking Metro Manila, Cebu, Davao)
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !focusArea) return;

    const prefersReducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    if (prefersReducedMotion) {
      map.setView(focusArea.center, focusArea.zoom, { animate: false });
    } else {
      map.flyTo(focusArea.center, focusArea.zoom, { duration: 0.6 });
    }
  }, [focusArea]);

  // Render user location marker when granted
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (userMarkerRef.current) {
      userMarkerRef.current.remove();
      userMarkerRef.current = null;
    }

    if (!userCoords) return;

    const userMarker = L.circleMarker([userCoords.lat, userCoords.lng], {
      radius: 9,
      color: "#ffffff",
      weight: 2.5,
      fillColor: "#34d399",
      fillOpacity: 1,
    })
      .bindTooltip("Your location", { direction: "top", offset: [0, -8] })
      .addTo(map);

    userMarkerRef.current = userMarker;
  }, [userCoords]);

  const handleZoomIn = () => {
    mapRef.current?.zoomIn();
  };

  const handleZoomOut = () => {
    mapRef.current?.zoomOut();
  };

  const handleResetView = () => {
    onSelectCinema(null);
    mapRef.current?.setView(PH_CENTER, PH_ZOOM);
  };

  const uniqueFormats = selectedCinema
    ? Array.from(new Set(selectedCinema.halls.map((h) => h.type)))
    : [];

  return (
    <div
      role="region"
      aria-label="Interactive OpenStreetMap of SM Cinema locations in the Philippines"
      className={cn(
        "relative w-full h-[460px] lg:h-[600px] bg-canvas overflow-hidden",
        "[&_.leaflet-tile-pane]:invert [&_.leaflet-tile-pane]:hue-rotate-180 [&_.leaflet-tile-pane]:brightness-90 [&_.leaflet-tile-pane]:contrast-95 [&_.leaflet-tile-pane]:saturate-75",
        "[&_.leaflet-control-attribution]:bg-canvas/80 [&_.leaflet-control-attribution]:text-fg-subtle [&_.leaflet-control-attribution_a]:text-accent",
        className
      )}
    >
      {/* Leaflet mount point */}
      <div ref={containerRef} className="w-full h-full z-0" />

      {/* Top-left legend pill */}
      <div className="pointer-events-none absolute top-4 left-4 z-[400] flex items-center gap-2 rounded-control border border-line bg-surface/90 px-3 py-2 text-xs font-medium text-fg shadow-md backdrop-blur-sm">
        <span
          className="h-2.5 w-2.5 rounded-full bg-danger ring-2 ring-danger/30 shrink-0"
          aria-hidden="true"
        />
        <span>SM Cinema locations ({cinemas.length})</span>
      </div>

      {/* Top-right selected cinema card or prompt pill */}
      <div className="absolute top-4 right-4 z-[400] max-w-xs">
        {selectedCinema ? (
          <div className="rounded-control border border-line bg-surface/95 p-3.5 shadow-lg backdrop-blur-sm space-y-2.5">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                  {selectedCinema.area} · {selectedCinema.region}
                </p>
                <h3 className="text-sm font-bold text-fg truncate">
                  {selectedCinema.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => onSelectCinema(null)}
                aria-label="Close cinema preview"
                className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-control text-fg-muted hover:bg-surface-2 hover:text-fg transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <p className="text-xs text-fg-muted line-clamp-2 flex items-start gap-1.5">
              <MapPin className="w-3.5 h-3.5 text-fg-subtle shrink-0 mt-0.5" aria-hidden="true" />
              <span>{selectedCinema.address}</span>
            </p>

            <div className="flex flex-wrap gap-1.5">
              {uniqueFormats.map((type) => (
                <Badge key={type} variant="neutral" className="text-[11px] px-2 py-0.5">
                  {HALL_TYPES[type]?.label || type}
                </Badge>
              ))}
              {typeof selectedCinema.distanceKm === "number" && selectedCinema.distanceKm > 0 && (
                <Badge variant="success" className="text-[11px] px-2 py-0.5">
                  {selectedCinema.distanceKm.toFixed(1)} km away
                </Badge>
              )}
            </div>

            <Link
              to={paths.cinemaDetail(selectedCinema.id)}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-control bg-primary px-3 py-2 text-xs font-semibold text-fg hover:bg-primary-hover transition-colors min-h-[36px]"
            >
              <span>View showtimes</span>
              <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
            </Link>
          </div>
        ) : (
          <div className="pointer-events-none hidden sm:flex items-center rounded-control border border-line bg-surface/90 px-3 py-2 text-xs text-fg-muted shadow-md backdrop-blur-sm">
            Select a marker to explore cinemas
          </div>
        )}
      </div>

      {/* Bottom-right custom zoom & reset controls */}
      <div className="absolute bottom-7 right-4 z-[400] flex flex-col gap-1.5">
        <button
          type="button"
          onClick={handleZoomIn}
          aria-label="Zoom in"
          className="inline-flex h-11 w-11 items-center justify-center rounded-control border border-line bg-surface/95 text-fg hover:bg-surface-2 transition-colors shadow-md cursor-pointer"
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={handleZoomOut}
          aria-label="Zoom out"
          className="inline-flex h-11 w-11 items-center justify-center rounded-control border border-line bg-surface/95 text-fg hover:bg-surface-2 transition-colors shadow-md cursor-pointer"
        >
          <Minus className="w-4 h-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={handleResetView}
          aria-label="Reset map view"
          title="Reset map view"
          className="inline-flex h-11 w-11 items-center justify-center rounded-control border border-line bg-surface/95 text-fg-muted hover:text-fg hover:bg-surface-2 transition-colors shadow-md cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

export default CinemaOsmMap;

