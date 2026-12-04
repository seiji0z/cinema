import React, { useState } from "react";
import { cn } from "@/lib/cn.js";
import { Badge } from "@/components/ui/Badge.jsx";
import { Button } from "@/components/ui/Button.jsx";
import { formatLongDate, formatTime, formatPeso } from "@/lib/formatters.js";

/**
 * Sticky summary panel displayed on the right side of booking steps.
 *
 * @param {{
 *   step?: "cinema" | "showtime" | "seats" | "payment",
 *   movie: import("@/api/types.js").Movie | null,
 *   cinema?: import("@/api/types.js").Cinema | null,
 *   date?: string | null,
 *   showtime?: import("@/api/types.js").Showtime | null,
 *   seatIds?: string[],
 *   totals?: import("@/api/types.js").BookingTotals | null,
 *   ctaLabel: string,
 *   ctaDisabled?: boolean,
 *   ctaLoading?: boolean,
 *   ctaHelper?: string,
 *   onCtaClick?: () => void,
 *   className?: string,
 * }} props
 */
export function BookingSummary({
  step = "cinema",
  movie,
  cinema = null,
  date = null,
  showtime = null,
  seatIds = [],
  totals = null,
  ctaLabel,
  ctaDisabled = false,
  ctaLoading = false,
  ctaHelper,
  onCtaClick,
  className,
}) {
  const [imgError, setImgError] = useState(false);

  const heading = step === "cinema" ? "Your movie" : "Your booking";
  const statusLabel = movie?.status === "soon" ? "Coming soon" : "Now showing";
  const sortedSeats = [...seatIds].sort();

  return (
    <div
      className={cn(
        "bg-surface border border-line rounded-panel p-6 space-y-5",
        className
      )}
    >
      <h2 className="text-base font-bold text-fg">{heading}</h2>

      {/* Movie info */}
      {movie && (
        <div className="flex gap-4 items-start">
          <div className="w-20 sm:w-24 aspect-[2/3] rounded-control overflow-hidden bg-surface-2 border border-line shrink-0">
            {!imgError && movie.posterUrl ? (
              <img
                src={movie.posterUrl}
                alt={`${movie.title} poster`}
                className="w-full h-full object-cover"
                onError={() => setImgError(true)}
              />
            ) : (
              <div className="w-full h-full flex items-end p-2 bg-surface-2">
                <span className="text-[10px] text-fg-muted leading-tight line-clamp-3">
                  {movie.title}
                </span>
              </div>
            )}
          </div>

          <div className="min-w-0 flex-1 space-y-2">
            <h3 className="text-base font-bold text-fg leading-snug">
              {movie.title}
            </h3>

            <div>
              <Badge variant="rating">{movie.rating}</Badge>
            </div>

            <p className="text-xs font-medium text-accent">{statusLabel}</p>

            {movie.synopsis && (
              <p className="text-xs text-fg-muted leading-relaxed line-clamp-4">
                {movie.synopsis}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Cinema section */}
      <div className="border-t border-line pt-4 space-y-1.5">
        <span className="text-[11px] font-semibold uppercase tracking-wider text-accent block">
          Cinema
        </span>
        {cinema ? (
          <>
            <p className="text-sm font-semibold text-fg">{cinema.name}</p>
            <p className="text-xs text-fg-muted leading-relaxed">
              {cinema.address}
            </p>
          </>
        ) : (
          <>
            <p className="text-sm font-semibold text-fg">
              No cinema selected yet
            </p>
            <p className="text-xs text-fg-muted leading-relaxed">
              Choose a cinema from the list to see available dates and
              showtimes.
            </p>
          </>
        )}
      </div>

      {/* Step-specific details */}
      {step === "cinema" ? (
        <div className="border-t border-line pt-4 space-y-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-accent block">
            Up next
          </span>
          <p className="text-sm text-fg-muted">Choose your date &amp; showtime</p>
        </div>
      ) : (
        <div className="border-t border-line pt-4 space-y-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-accent block">
            Date &amp; Showtime
          </span>
          {showtime ? (
            <>
              <p className="text-sm font-semibold text-fg">
                {formatLongDate(showtime.date || date)} ·{" "}
                {formatTime(showtime.time)}
              </p>
              <p className="text-xs text-fg-muted">
                {showtime.formatLabel} · {showtime.hallName}
              </p>
              <p className="text-xs font-medium text-fg pt-0.5">
                {formatPeso(showtime.price)} / ticket
              </p>
            </>
          ) : (
            <>
              <p className="text-sm font-semibold text-fg">
                No showtime selected yet
              </p>
              <p className="text-xs text-fg-muted leading-relaxed">
                Pick a screening time from the list to continue.
              </p>
            </>
          )}
        </div>
      )}

      {/* Seats & totals (for steps 3 & 4) */}
      {(step === "seats" || step === "payment") && (
        <div className="border-t border-line pt-4 space-y-2">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-accent block">
            Seats ({sortedSeats.length})
          </span>
          {sortedSeats.length > 0 ? (
            <p className="text-sm font-semibold text-fg">
              {sortedSeats.join(", ")}
            </p>
          ) : (
            <p className="text-xs text-fg-muted">No seats selected yet</p>
          )}

          {totals && sortedSeats.length > 0 && (
            <div className="flex items-center justify-between pt-2 border-t border-line/60">
              <span className="text-xs text-fg-muted">Total</span>
              <span className="text-base font-bold text-fg">
                {formatPeso(totals.total)}
              </span>
            </div>
          )}
        </div>
      )}

      {/* Action button + helper */}
      <div className="pt-1 space-y-2.5">
        <Button
          type="button"
          variant="primary"
          size="lg"
          fullWidth
          disabled={ctaDisabled}
          loading={ctaLoading}
          onClick={onCtaClick}
        >
          {ctaLabel}
        </Button>

        {ctaHelper && (
          <p className="text-xs text-fg-subtle text-center">{ctaHelper}</p>
        )}
      </div>
    </div>
  );
}

export default BookingSummary;
