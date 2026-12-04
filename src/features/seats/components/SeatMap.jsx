import React, { useMemo, useRef, useState } from "react";
import { Check, X } from "lucide-react";
import { cn } from "@/lib/cn.js";

/**
 * Interactive 2D cinema seat map with aisle layout and roving arrow-key navigation.
 *
 * @param {{
 *   layout: { rows: string[], sections: number[] },
 *   seats: import("@/api/types.js").SeatItem[],
 *   selectedSeatIds: string[],
 *   onToggleSeat: (seatId: string) => void,
 * }} props
 */
export function SeatMap({ layout, seats, selectedSeatIds, onToggleSeat }) {
  const seatRefs = useRef({});
  const selectedSet = useMemo(() => new Set(selectedSeatIds), [selectedSeatIds]);

  const seatsById = useMemo(() => {
    const map = new Map();
    seats.forEach((s) => map.set(s.id, s));
    return map;
  }, [seats]);

  const totalCols = useMemo(
    () => layout.sections.reduce((sum, n) => sum + n, 0),
    [layout.sections]
  );

  const [focusedCoord, setFocusedCoord] = useState({ rowIdx: 0, colIdx: 0 });

  // Build section index boundaries to render aisles cleanly
  const sectionSlices = useMemo(() => {
    const slices = [];
    let start = 0;
    for (const size of layout.sections) {
      slices.push({ start, size });
      start += size;
    }
    return slices;
  }, [layout.sections]);

  function handleKeyDown(e, rowIdx, colIdx) {
    let nextRow = rowIdx;
    let nextCol = colIdx;

    if (e.key === "ArrowRight") {
      nextCol = Math.min(totalCols - 1, colIdx + 1);
    } else if (e.key === "ArrowLeft") {
      nextCol = Math.max(0, colIdx - 1);
    } else if (e.key === "ArrowDown") {
      nextRow = Math.min(layout.rows.length - 1, rowIdx + 1);
    } else if (e.key === "ArrowUp") {
      nextRow = Math.max(0, rowIdx - 1);
    } else {
      return;
    }

    e.preventDefault();
    setFocusedCoord({ rowIdx: nextRow, colIdx: nextCol });
    const targetId = `${layout.rows[nextRow]}${nextCol + 1}`;
    seatRefs.current[targetId]?.focus();
  }

  return (
    <div className="space-y-8">
      {/* Screen indicator */}
      <div className="max-w-xl mx-auto px-4">
        <div
          className="h-1.5 w-full rounded-full bg-accent shadow-lg shadow-accent/30"
          aria-hidden="true"
        />
        <p className="text-[11px] font-semibold uppercase tracking-[0.22em] text-fg-subtle text-center mt-2.5">
          Screen
        </p>
      </div>

      {/* Seat grid (horizontally scrollable on narrow phones to preserve 44px targets) */}
      <div className="overflow-x-auto pb-2">
        <div
          role="grid"
          aria-label="Cinema seat map"
          className="min-w-fit mx-auto space-y-2.5 px-2"
        >
          {layout.rows.map((rowLetter, rowIdx) => (
            <div
              key={rowLetter}
              role="row"
              className="flex items-center justify-center gap-3 sm:gap-5"
            >
              {/* Left row label */}
              <span
                className="w-5 text-center text-xs font-medium text-fg-muted select-none shrink-0"
                aria-hidden="true"
              >
                {rowLetter}
              </span>

              {/* Seat sections separated by aisles */}
              <div className="flex items-center gap-4 sm:gap-7">
                {sectionSlices.map((slice, sectionIdx) => (
                  <div
                    key={sectionIdx}
                    className="flex items-center gap-1.5 sm:gap-2"
                  >
                    {Array.from({ length: slice.size }).map((_, offset) => {
                      const colIdx = slice.start + offset;
                      const seatNumber = colIdx + 1;
                      const seatId = `${rowLetter}${seatNumber}`;
                      const seat = seatsById.get(seatId);
                      const isUnavailable = seat?.status === "unavailable";
                      const isSelected = selectedSet.has(seatId);
                      const isFocusTarget =
                        focusedCoord.rowIdx === rowIdx &&
                        focusedCoord.colIdx === colIdx;

                      return (
                        <button
                          key={seatId}
                          ref={(el) => {
                            seatRefs.current[seatId] = el;
                          }}
                          type="button"
                          role="gridcell"
                          tabIndex={isFocusTarget ? 0 : -1}
                          aria-disabled={isUnavailable || undefined}
                          aria-pressed={isSelected}
                          aria-label={`Seat ${seatId}, ${
                            isUnavailable
                              ? "unavailable"
                              : isSelected
                                ? "selected"
                                : "available"
                          }`}
                          onFocus={() => setFocusedCoord({ rowIdx, colIdx })}
                          onKeyDown={(e) => handleKeyDown(e, rowIdx, colIdx)}
                          onClick={() => {
                            if (!isUnavailable) {
                              onToggleSeat(seatId);
                            }
                          }}
                          className={cn(
                            "relative w-10 h-10 sm:w-11 sm:h-11 rounded-control border flex flex-col items-center justify-center transition-colors select-none",
                            "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
                            isUnavailable &&
                              "bg-surface/40 border-line/50 text-fg-subtle opacity-60 cursor-not-allowed",
                            !isUnavailable &&
                              isSelected &&
                              "bg-primary border-primary text-fg shadow-sm cursor-pointer",
                            !isUnavailable &&
                              !isSelected &&
                              "bg-surface border-line text-fg hover:bg-surface-2 hover:border-accent cursor-pointer"
                          )}
                        >
                          {isUnavailable ? (
                            <X
                              className="w-3.5 h-3.5 text-fg-subtle"
                              aria-hidden="true"
                            />
                          ) : (
                            <span className="inline-flex items-center gap-0.5 text-xs font-semibold leading-none">
                              <span>{seatNumber}</span>
                              {isSelected && (
                                <Check
                                  className="w-3 h-3 stroke-[3]"
                                  aria-hidden="true"
                                />
                              )}
                            </span>
                          )}

                          {/* Subtle seat cushion bar at bottom */}
                          <span
                            aria-hidden="true"
                            className={cn(
                              "w-5 h-0.5 rounded-full mt-1",
                              isSelected
                                ? "bg-fg/70"
                                : isUnavailable
                                  ? "bg-fg-subtle/25"
                                  : "bg-fg-subtle/50"
                            )}
                          />
                        </button>
                      );
                    })}
                  </div>
                ))}
              </div>

              {/* Right row label */}
              <span
                className="w-5 text-center text-xs font-medium text-fg-muted select-none shrink-0"
                aria-hidden="true"
              >
                {rowLetter}
              </span>
            </div>
          ))}
        </div>
      </div>

      {/* Legend */}
      <div
        className="flex flex-wrap items-center justify-center gap-6 sm:gap-8 pt-2 text-xs text-fg-muted"
        aria-label="Seat status legend"
      >
        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="w-5 h-5 rounded border border-line bg-surface inline-block"
          />
          <span>Available</span>
        </div>

        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="w-5 h-5 rounded border border-primary bg-primary text-fg inline-flex items-center justify-center"
          >
            <Check className="w-3 h-3 stroke-[3]" />
          </span>
          <span>Selected</span>
        </div>

        <div className="flex items-center gap-2">
          <span
            aria-hidden="true"
            className="w-5 h-5 rounded border border-line/60 bg-surface/40 text-fg-subtle inline-flex items-center justify-center"
          >
            <X className="w-3 h-3" />
          </span>
          <span>Unavailable</span>
        </div>
      </div>
    </div>
  );
}

export default SeatMap;
