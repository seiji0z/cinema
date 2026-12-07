import React from "react";
import { Link } from "react-router";
import { CalendarDays, Clock3, CreditCard, MapPin, Ticket } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";
import { PageContainer } from "@/components/shared/PageContainer.jsx";
import { SectionHeader } from "@/components/shared/SectionHeader.jsx";
import { EmptyState } from "@/components/ui/EmptyState.jsx";
import { Button } from "@/components/ui/Button.jsx";
import { useTicketsStore } from "@/store/ticketsStore.js";
import { formatLongDate, formatPeso, formatTime } from "@/lib/formatters.js";
import { paths } from "@/routes/paths.js";

export default function MyTicketsPage() {
  useDocumentTitle("My Tickets");
  const bookings = useTicketsStore((state) => state.bookings);

  return (
    <PageContainer className="py-8 space-y-6">
      <SectionHeader
        eyebrow="Purchase History"
        title="My Tickets"
        description="Your saved booking receipts and digital QR e-tickets stored in this browser."
        size="hero"
      />

      {bookings.length === 0 ? (
        <EmptyState
          icon={Ticket}
          title="No tickets yet"
          description="Completed bookings made in this browser will appear here with their e-tickets and receipts."
          action={
            <Button as={Link} to={paths.movies()} variant="primary" size="md">
              Browse movies
            </Button>
          }
        />
      ) : (
        <div className="space-y-5">
          {bookings.map((booking) => {
            const seatIds = [...(booking.seatIds || [])].sort();
            const totals = booking.totals || {};
            const paymentLabel =
              booking.payment?.label || booking.payment?.method || "Paid";

            return (
              <article
                key={booking.reference}
                className="overflow-hidden rounded-panel border border-line bg-surface"
              >
                <div className="flex flex-col sm:flex-row">
                  <div className="flex shrink-0 items-center justify-center bg-white p-5 sm:w-52">
                    <QRCodeSVG
                      value={booking.reference}
                      size={144}
                      level="M"
                      title={`E-ticket QR code for booking ${booking.reference}`}
                    />
                  </div>

                  <div className="min-w-0 flex-1 space-y-5 border-t border-dashed border-line p-5 sm:border-l sm:border-t-0 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                          E-ticket · {booking.reference}
                        </p>
                        <h2 className="mt-1 text-xl font-bold leading-snug text-fg">
                          {booking.movie?.title || "Movie ticket"}
                        </h2>
                        {booking.movie?.rating && (
                          <p className="mt-1 text-xs text-fg-muted">
                            Rated {booking.movie.rating}
                          </p>
                        )}
                      </div>
                      <Button
                        as={Link}
                        to={paths.confirmation(booking.reference)}
                        variant="secondary"
                        size="sm"
                      >
                        Open ticket
                      </Button>
                    </div>

                    <div className="grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
                      <div className="flex items-start gap-3">
                        <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-fg-muted">
                            Cinema
                          </p>
                          <p className="mt-1 text-sm font-semibold text-fg">
                            {booking.cinema?.name || "Cinema details unavailable"}
                          </p>
                          {booking.cinema?.address && (
                            <p className="mt-0.5 text-xs leading-relaxed text-fg-muted">
                              {booking.cinema.address}
                            </p>
                          )}
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <CalendarDays className="mt-0.5 h-4 w-4 shrink-0 text-accent" aria-hidden="true" />
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-fg-muted">
                            Cinema &amp; Showtime
                          </p>
                          <p className="mt-1 text-sm font-semibold text-fg">
                            {formatLongDate(booking.showtime?.date)}
                          </p>
                          <p className="mt-0.5 flex items-center gap-1.5 text-xs text-fg-muted">
                            <Clock3 className="h-3.5 w-3.5" aria-hidden="true" />
                            {formatTime(booking.showtime?.time)}
                          </p>
                          <p className="mt-1 text-xs text-fg-muted">
                            Screen: {booking.showtime?.formatLabel || "Screening"}
                            {booking.showtime?.hallName
                              ? ` · ${booking.showtime.hallName}`
                              : ""}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
                      <div>
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-fg-muted">
                          Seat numbers
                        </p>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {seatIds.length > 0 ? (
                            seatIds.map((seatId) => (
                              <span
                                key={seatId}
                                className="inline-flex h-8 min-w-10 items-center justify-center rounded-control border border-primary/50 bg-surface-2 px-2.5 text-xs font-semibold text-fg"
                              >
                                {seatId}
                              </span>
                            ))
                          ) : (
                            <span className="text-xs text-fg-muted">Not available</span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-fg-muted">
                        <CreditCard className="h-4 w-4 text-accent" aria-hidden="true" />
                        <span>{paymentLabel}</span>
                      </div>
                    </div>

                    <div className="space-y-2 border-t border-line pt-4">
                      <h3 className="text-sm font-bold text-fg">Payment summary</h3>
                      <div className="flex justify-between gap-4 text-xs">
                        <span className="text-fg-muted">Subtotal</span>
                        <span className="text-fg">{formatPeso(totals.subtotal)}</span>
                      </div>
                      {totals.discount > 0 && (
                        <div className="flex justify-between gap-4 text-xs">
                          <span className="text-success">Discount</span>
                          <span className="text-success">−{formatPeso(totals.discount)}</span>
                        </div>
                      )}
                      <div className="flex justify-between gap-4 text-xs">
                        <span className="text-fg-muted">Booking fee</span>
                        <span className="text-fg-muted">
                          {totals.bookingFee ? formatPeso(totals.bookingFee) : "Included"}
                        </span>
                      </div>
                      <div className="flex justify-between gap-4 border-t border-line/60 pt-2">
                        <span className="text-sm font-semibold text-fg">Total paid</span>
                        <span className="text-base font-bold text-fg">
                          {formatPeso(totals.total)}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </PageContainer>
  );
}
