import React from "react";
import { Eye, RotateCcw, ZoomIn } from "lucide-react";
import { cn } from "@/lib/cn.js";

/**
 * Lightweight HUD overlaid on the 3D cinema viewport.
 */
export function ImmersiveHud({
  activeSeatIds,
  isDefaultPreview,
  hoveredSeat,
  hoveredStatus,
  isHoveredSelected,
  fov,
  onResetView,
}) {
  return (
    <>
      {/* Top-left: current seat viewpoint */}
      <div className="pointer-events-none absolute top-3 left-3 z-10 flex flex-wrap items-center gap-2">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-control bg-canvas/85 border border-line backdrop-blur-sm text-xs">
          <Eye className="w-3.5 h-3.5 text-accent shrink-0" aria-hidden="true" />
          <span className="font-semibold text-fg">
            {isDefaultPreview
              ? `Previewing ${activeSeatIds[0] || "E6"}`
              : `Viewing from ${[...activeSeatIds].sort().join(", ")}`}
          </span>
          {isDefaultPreview && (
            <span className="text-fg-muted hidden sm:inline">
              · Click any seat to select
            </span>
          )}
        </div>
      </div>

      {/* Top-right: FOV readout & Reset view */}
      <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
        <span className="pointer-events-none inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-control bg-canvas/85 border border-line backdrop-blur-sm text-xs text-fg-muted font-mono">
          <ZoomIn className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
          {fov}°
        </span>

        <button
          type="button"
          onClick={onResetView}
          className={cn(
            "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-control text-xs font-medium",
            "bg-surface/90 border border-line text-fg hover:bg-surface-2 backdrop-blur-sm transition-colors cursor-pointer",
            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          )}
        >
          <RotateCcw className="w-3.5 h-3.5 text-accent" aria-hidden="true" />
          <span>Center view</span>
        </button>
      </div>

      {/* Bottom-left: hovered seat readout */}
      {hoveredSeat && (
        <div className="pointer-events-none absolute bottom-3 left-3 z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-control bg-canvas/90 border border-line backdrop-blur-sm text-xs">
            <span className="font-bold text-fg">
              Row {hoveredSeat.row} · Seat {hoveredSeat.number}
            </span>
            <span
              className={cn(
                "font-medium",
                hoveredStatus === "unavailable"
                  ? "text-fg-subtle"
                  : isHoveredSelected
                    ? "text-accent"
                    : "text-success"
              )}
            >
              {hoveredStatus === "unavailable"
                ? "Unavailable"
                : isHoveredSelected
                  ? "Selected (click to remove)"
                  : "Available (click to select)"}
            </span>
          </div>
        </div>
      )}

      {/* Bottom-right: subtle interaction guide */}
      <div className="pointer-events-none hidden sm:block absolute bottom-3 right-3 z-10">
        <span className="inline-block px-3 py-1.5 rounded-control bg-canvas/80 border border-line backdrop-blur-sm text-[11px] text-fg-muted">
          Drag to look around · Scroll to zoom · Click a seat to toggle
        </span>
      </div>
    </>
  );
}

export default ImmersiveHud;
