import React, { useState } from "react";
import { CheckCircle2, CreditCard, Wallet } from "lucide-react";
import { cn } from "@/lib/cn.js";
import { Badge } from "@/components/ui/Badge.jsx";
import { Button } from "@/components/ui/Button.jsx";
import {
  formatLongDate,
  formatTime,
  formatPeso,
  formatRuntime,
} from "@/lib/formatters.js";

/**
 * Sticky summary panel displayed on the right side of booking steps & confirmation.
 *
 * @param {{
 *   step?: "cinema" | "showtime" | "seats" | "payment" | "confirmation",
 *   movie: import("@/api/types.js").Movie | null,
 *   cinema?: import("@/api/types.js").Cinema | null,
 *   date?: string | null,
 *   showtime?: import("@/api/types.js").Showtime | null,
 *   seatIds?: string[],
 *   unitPrice?: number,
 *   totals?: import("@/api/types.js").BookingTotals | null,
 *   promo?: import("@/api/types.js").Promo | null,
 *   payment?: import("@/api/types.js").BookingPayment | null,
 *   showSynopsis?: boolean,
 *   onClearSeats?: () => void,
 *   ctaLabel?: string,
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
  unitPrice = 0,
  totals = null,
  promo = null,
  payment = null,
  showSynopsis = step !== "seats",
  onClearSeats,
  ctaLabel,
  ctaDisabled = false,
  ctaLoading = false,
  ctaHelper,
  onCtaClick,
  className,
}) {
  const [imgError, setImgError] = useState(false);

  const heading =
    step === "cinema"
      ? "Your movie"
      : step === "confirmation"
        ? "Payment summary"
        : "Your booking";

  const statusLabel = movie?.status === "soon" ? "Coming soon" : "Now showing";
  const sortedSeats = [...seatIds].sort();
  const effectiveUnitPrice = showtime?.price ?? unitPrice ?? 0;
  const computedSubtotal =
    totals?.subtotal ?? sortedSeats.length * effectiveUnitPrice;
  const computedDiscount = totals?.discount ?? 0;
  const computedTotal = totals?.total ?? computedSubtotal;
  const showCombinedVenue =
    step === "seats" || step === "payment" || step === "confirmation";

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

            <div className="flex items-center gap-2 flex-wrap">
              <Badge variant="rating">{movie.rating}</Badge>
              {!movie.synopsis && movie.runtimeMinutes ? (
                <span className="text-xs text-fg-muted">
                  {formatRuntime(movie.runtimeMinutes)}
                </span>
              ) : null}
            </div>

            <p className="text-xs font-medium text-accent">{statusLabel}</p>

            {showSynopsis && movie.synopsis && (
              <p className="text-xs text-fg-muted leading-relaxed line-clamp-4">
                {movie.synopsis}
              </p>
            )}
          </div>
        </div>
      )}

      {/* Cinema & Showtime section */}
      {showCombinedVenue ? (
        <div className="border-t border-line pt-4 space-y-1.5">
          <span className="text-[11px] font-semibold uppercase tracking-wider text-accent block">
            Cinema &amp; Showtime
          </span>
          {cinema && (
            <p className="text-sm font-semibold text-fg">{cinema.name}</p>
          )}
          {showtime && (
            <>
              <p className="text-sm font-semibold text-fg">
                {formatLongDate(showtime.date || date)} ·{" "}
                {formatTime(showtime.time)}
              </p>
              <p className="text-xs text-fg-muted">
                {showtime.formatLabel} · {showtime.hallName}
              </p>
            </>
          )}
        </div>
      ) : (
        <>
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

          {step === "cinema" ? (
            <div className="border-t border-line pt-4 space-y-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-accent block">
                Up next
              </span>
              <p className="text-sm text-fg-muted">
                Choose your date &amp; showtime
              </p>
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
        </>
      )}

      {/* Seats & Totals (steps 3, 4 & confirmation) */}
      {showCombinedVenue && (
        <>
          <div className="border-t border-line pt-4 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-semibold uppercase tracking-wider text-accent">
                Your seats
              </span>
              {step === "seats" && sortedSeats.length > 0 && onClearSeats && (
                <button
                  type="button"
                  onClick={onClearSeats}
                  className="text-xs font-medium text-accent hover:underline cursor-pointer rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  Clear
                </button>
              )}
            </div>

            {sortedSeats.length > 0 ? (
              <>
                <div className="flex flex-wrap gap-2">
                  {sortedSeats.map((id) => (
                    <span
                      key={id}
                      className="inline-flex items-center justify-center min-w-[44px] h-8 px-2.5 rounded-control bg-surface-2 border border-primary/50 text-xs font-semibold text-fg"
                    >
                      {id}
                    </span>
                  ))}
                </div>

                <div className="flex items-center justify-between text-xs pt-1">
                  <span className="text-fg-muted">
                    {sortedSeats.length}{" "}
                    {sortedSeats.length === 1 ? "ticket" : "tickets"} ×{" "}
                    {formatPeso(effectiveUnitPrice)}
                  </span>
                  <span className="font-medium text-fg">
                    {formatPeso(computedSubtotal)}
                  </span>
                </div>
              </>
            ) : (
              <p className="text-xs text-fg-muted">
                No seats selected yet. Pick up to 8 seats from the map.
              </p>
            )}
          </div>

          <div className="border-t border-line pt-4 space-y-2.5">
            {step !== "seats" && (
              <>
                <div className="flex items-center justify-between text-xs">
                  <span className="text-fg-muted">Subtotal</span>
                  <span className="text-fg font-medium">
                    {formatPeso(computedSubtotal)}
                  </span>
                </div>

                {computedDiscount > 0 && (
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-success font-medium">
                      Promo{promo?.code ? ` (${promo.code})` : ""}
                    </span>
                    <span className="text-success font-semibold">
                      −{formatPeso(computedDiscount)}
                    </span>
                  </div>
                )}

                <div className="flex items-center justify-between text-xs">
                  <span className="text-fg-muted">Booking fee</span>
                  <span className="text-fg-muted">Included</span>
                </div>
              </>
            )}

            <div
              className={cn(
                "flex items-center justify-between",
                step !== "seats" && "pt-2 border-t border-line/60"
              )}
            >
              <span className="text-sm font-semibold text-fg">
                {step === "seats"
                  ? "Subtotal"
                  : step === "confirmation"
                    ? "Total Paid"
                    : "Total"}
              </span>
              <span className="text-xl font-bold text-fg">
                {formatPeso(step === "seats" ? computedSubtotal : computedTotal)}
              </span>
            </div>
          </div>
        </>
      )}

      {/* Confirmation Transaction Card */}
      {step === "confirmation" && payment && (
        <div className="bg-canvas/50 border border-line rounded-control p-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-control bg-surface-2 border border-line flex items-center justify-center text-accent shrink-0">
              {payment.method === "card" ? (
                <CreditCard className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Wallet className="w-4 h-4" aria-hidden="true" />
              )}
            </div>
            <div className="min-w-0">
              <p className="text-xs font-semibold text-fg truncate">
                {payment.label}
              </p>
              <p className="text-[11px] text-fg-muted">Transaction successful</p>
            </div>
          </div>
          <CheckCircle2
            className="w-5 h-5 text-success shrink-0"
            aria-label="Paid"
          />
        </div>
      )}

      {/* Action CTA */}
      {ctaLabel && (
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
      )}
    </div>
  );
}

export default BookingSummary;
