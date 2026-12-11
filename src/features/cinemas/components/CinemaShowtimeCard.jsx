import React from "react";
import { Badge } from "@/components/ui/Badge.jsx";
import { formatRuntime, formatTime, formatPeso } from "@/lib/formatters.js";
import { cn } from "@/lib/cn.js";

/**
 * Displays a movie's poster, metadata, and clickable showtime slots for a cinema branch.
 *
 * @param {{
 *   movie: import("@/api/types.js").Movie,
 *   groups: import("@/api/types.js").ShowtimeGroup[],
 *   onSelectSlot: (movie: import("@/api/types.js").Movie, slot: import("@/api/types.js").Showtime) => void,
 * }} props
 */
export function CinemaShowtimeCard({ movie, groups, onSelectSlot }) {
  return (
    <article className="rounded-control border border-line bg-surface p-4 sm:p-5 transition-colors">
      <div className="flex flex-col sm:flex-row gap-4 sm:gap-5">
        {/* Poster */}
        <div className="relative w-24 sm:w-28 aspect-[2/3] shrink-0 self-start rounded-control overflow-hidden bg-surface-2 border border-line/60">
          <img
            src={movie.posterUrl}
            alt={`${movie.title} poster`}
            className="w-full h-full object-cover"
            loading="lazy"
          />
          <span className="absolute top-1.5 left-1.5 rounded bg-canvas/85 px-1.5 py-0.5 text-[10px] font-semibold text-fg border border-line/60">
            {movie.rating}
          </span>
        </div>

        {/* Details + Showtime Groups */}
        <div className="flex-1 min-w-0 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h3 className="text-lg font-bold text-fg leading-snug">
                {movie.title}
              </h3>
              <div className="mt-1.5 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm">
                {movie.runtimeMinutes && (
                  <div>
                    <span className="block text-[10px] font-semibold uppercase tracking-wider text-fg-subtle">
                      Runtime
                    </span>
                    <span className="text-fg-muted font-medium">
                      {formatRuntime(movie.runtimeMinutes)}
                    </span>
                  </div>
                )}
                <div>
                  <span className="block text-xs font-semibold uppercase tracking-wider text-fg-subtle">
                    {movie.genres.includes("Concert") ? "Event type" : "Genre"}
                  </span>
                  <span className="text-fg-muted font-medium">
                    {movie.genres.includes("Concert")
                      ? "Concert"
                      : movie.genres.slice(0, 2).join(", ")}
                  </span>
                </div>
              </div>
            </div>

            <Badge variant="neutral" className="shrink-0">
              {movie.rating}
            </Badge>
          </div>

          {/* Hall / Format groups */}
          <div className="space-y-3">
            {groups.map((group) => (
              <div key={group.hallId} className="space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-semibold uppercase tracking-wider text-accent">
                    {group.formatLabel} · {group.hallName}
                  </span>
                  <span className="text-fg-muted font-medium">
                    {formatPeso(group.price)}
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {group.showtimes.map((slot) => {
                    const isDisabled =
                      slot.status === "past" || slot.status === "soldout";
                    const isFew = slot.status === "few";

                    return (
                      <button
                        key={slot.id}
                        type="button"
                        disabled={isDisabled}
                        onClick={() => onSelectSlot(movie, slot)}
                        aria-label={`${movie.title}, ${group.formatLabel}, ${formatTime(slot.time)}${
                          slot.status === "soldout"
                            ? " (Sold out)"
                            : slot.status === "past"
                            ? " (Past)"
                            : isFew
                            ? " (Few seats left)"
                            : ""
                        }`}
                        className={cn(
                          "min-h-[44px] px-3.5 py-2 rounded-control border text-sm font-medium transition-colors flex flex-col items-center justify-center",
                          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-surface",
                          isDisabled
                            ? "border-line/50 bg-canvas/40 text-fg-subtle cursor-not-allowed opacity-50 line-through"
                            : isFew
                            ? "border-warning/60 bg-canvas/60 text-fg hover:border-warning hover:bg-warning/10 cursor-pointer"
                            : "border-line bg-canvas/60 text-fg hover:border-primary hover:bg-primary/15 cursor-pointer"
                        )}
                      >
                        <span>{formatTime(slot.time)}</span>
                        {isFew && !isDisabled && (
                          <span className="text-[10px] font-semibold text-warning leading-none mt-0.5">
                            Few left
                          </span>
                        )}
                        {slot.status === "soldout" && (
                          <span className="text-[10px] font-medium text-fg-subtle leading-none mt-0.5 no-underline">
                            Sold out
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}

export default CinemaShowtimeCard;

