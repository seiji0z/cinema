import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn.js";
import { formatPeso, formatTime } from "@/lib/formatters.js";

/**
 * Auditorium card grouping showtime slots by hall format & room.
 *
 * @param {{
 *   group: import("@/api/types.js").ShowtimeGroup,
 *   selectedShowtimeId?: string | null,
 *   onSelect: (showtime: import("@/api/types.js").Showtime) => void,
 * }} props
 */
export function ShowtimeGroupCard({ group, selectedShowtimeId, onSelect }) {
  return (
    <section className="bg-surface border border-line rounded-control p-5 space-y-4">
      {/* Group header */}
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <div className="flex flex-wrap items-baseline gap-2">
          <h3 className="text-base font-bold text-fg">{group.formatLabel}</h3>
          <span className="text-xs text-fg-muted">{group.hallName}</span>
        </div>
        <span className="text-sm font-semibold text-fg">
          {formatPeso(group.price)} / ticket
        </span>
      </div>

      {/* Time slots */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {group.showtimes.map((slot) => {
          const isUnavailable =
            slot.status === "soldout" || slot.status === "past";
          const isSelected = selectedShowtimeId === slot.id;

          let statusText = "Available";
          let statusClass = "text-success";

          if (isSelected) {
            statusText = "Selected";
            statusClass = "text-accent";
          } else if (slot.status === "past") {
            statusText = "Ended";
            statusClass = "text-fg-subtle";
          } else if (slot.status === "soldout") {
            statusText = "Sold out";
            statusClass = "text-fg-subtle";
          } else if (slot.status === "few") {
            statusText = "Few seats left";
            statusClass = "text-warning";
          }

          return (
            <button
              key={slot.id}
              type="button"
              disabled={isUnavailable}
              aria-pressed={isSelected}
              onClick={() => onSelect(slot)}
              className={cn(
                "min-h-[68px] px-3 py-2.5 rounded-control border flex flex-col items-center justify-center gap-1 transition-colors",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
                isUnavailable &&
                  "bg-canvas/50 border-line/60 opacity-50 cursor-not-allowed",
                !isUnavailable &&
                  isSelected &&
                  "bg-primary/20 border-primary ring-1 ring-primary cursor-pointer",
                !isUnavailable &&
                  !isSelected &&
                  "bg-canvas/40 border-line hover:bg-surface-2 hover:border-fg-subtle cursor-pointer"
              )}
            >
              <span
                className={cn(
                  "inline-flex items-center gap-1.5 text-sm font-bold leading-none",
                  isUnavailable ? "text-fg-subtle" : "text-fg"
                )}
              >
                {isSelected && (
                  <Check
                    className="w-3.5 h-3.5 stroke-[2.5] shrink-0"
                    aria-hidden="true"
                  />
                )}
                <span>{formatTime(slot.time)}</span>
              </span>

              <span className={cn("text-xs font-medium", statusClass)}>
                {statusText}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}

export default ShowtimeGroupCard;
