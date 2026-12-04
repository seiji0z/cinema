import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router";
import { QRCodeSVG } from "qrcode.react";
import {
  ArrowLeft,
  CalendarPlus,
  Check,
  CheckCircle2,
  Copy,
} from "lucide-react";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";
import { PageContainer } from "@/components/shared/PageContainer.jsx";
import { Stepper } from "@/components/layout/Stepper.jsx";
import { BookingGrid } from "@/components/layout/BookingGrid.jsx";
import { BookingSummary } from "@/components/shared/BookingSummary.jsx";
import { Badge } from "@/components/ui/Badge.jsx";
import { Button } from "@/components/ui/Button.jsx";
import { EmptyState } from "@/components/ui/EmptyState.jsx";
import { useToast } from "@/components/ui/Toast.jsx";
import { useBookingStore } from "@/store/bookingStore.js";
import { useTicketsStore } from "@/store/ticketsStore.js";
import { formatLongDate, formatTime } from "@/lib/formatters.js";
import { downloadBookingIcs } from "@/lib/ics.js";
import { paths } from "@/routes/paths.js";

export default function ConfirmationPage() {
  const { reference } = useParams();
  const toast = useToast();
  const [copied, setCopied] = useState(false);

  const booking = useTicketsStore((s) =>
    s.bookings.find((b) => b.reference === reference) || null
  );

  useDocumentTitle(
    booking
      ? `Confirmed (${booking.reference}) | SM Cinema`
      : "Booking Confirmation | SM Cinema"
  );

  // Clear active booking draft once user reaches confirmation
  useEffect(() => {
    useBookingStore.getState().reset();
  }, []);

  async function handleCopyReference() {
    if (!booking?.reference) return;
    try {
      await navigator.clipboard.writeText(booking.reference);
      setCopied(true);
      toast.success("Booking reference copied to clipboard.");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.info(`Reference: ${booking.reference}`);
    }
  }

  function handleAddToCalendar() {
    if (!booking) return;
    downloadBookingIcs(booking);
    toast.success("Calendar invite (.ics) downloaded.");
  }

  if (!booking) {
    return (
      <PageContainer className="py-12 max-w-2xl">
        <EmptyState
          title="Booking not found"
          description={`We couldn't find a ticket with reference "${reference}" in this browser.`}
          action={
            <div className="flex flex-wrap justify-center gap-3">
              <Button as={Link} to={paths.tickets()} variant="secondary" size="md">
                View my tickets
              </Button>
              <Button as={Link} to={paths.movies()} variant="primary" size="md">
                Browse movies
              </Button>
            </div>
          }
        />
      </PageContainer>
    );
  }

  const sortedSeats = [...(booking.seatIds || [])].sort();
  const qrPayload = JSON.stringify({
    ref: booking.reference,
    movie: booking.movie.id,
    cinema: booking.cinema.id,
    showtime: booking.showtime.id,
    seats: sortedSeats,
  });

  return (
    <PageContainer className="py-6 space-y-6">
      <div className="pb-2">
        <Stepper current={4} allComplete className="py-1" />
      </div>

      <BookingGrid
        aside={
          <BookingSummary
            step="confirmation"
            movie={booking.movie}
            cinema={booking.cinema}
            date={booking.showtime.date}
            showtime={booking.showtime}
            seatIds={sortedSeats}
            unitPrice={
              sortedSeats.length
                ? booking.totals.subtotal / sortedSeats.length
                : 0
            }
            totals={booking.totals}
            payment={booking.payment}
          />
        }
      >
        {/* Confirmation header */}
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-accent">
              Booking confirmed
            </span>
            <CheckCircle2
              className="w-4 h-4 text-success"
              aria-hidden="true"
            />
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold text-fg tracking-tight">
            You&apos;re going to the movies
          </h1>
          <p className="text-sm sm:text-base text-fg-muted">
            Thanks for booking with SM Cinema. A confirmation has been sent to
            your email and mobile number.
          </p>
        </div>

        {/* Booking reference box */}
        <div className="bg-surface border border-line rounded-panel p-5 flex items-center justify-between gap-4">
          <div>
            <span className="text-[11px] font-semibold uppercase tracking-wider text-fg-muted block">
              Booking reference
            </span>
            <p className="text-2xl font-mono font-bold tracking-wider text-fg mt-1">
              {booking.reference}
            </p>
          </div>

          <button
            type="button"
            onClick={handleCopyReference}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline px-3 py-2 rounded-control cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        {/* E-Ticket card */}
        <div className="bg-surface border border-line rounded-panel overflow-hidden flex flex-col sm:flex-row">
          {/* QR code stub */}
          <div className="bg-fg text-canvas p-5 sm:p-6 flex items-center justify-center shrink-0">
            <QRCodeSVG
              value={qrPayload}
              size={148}
              bgColor="transparent"
              fgColor="currentColor"
              level="M"
            />
          </div>

          {/* Ticket details */}
          <div className="flex-1 p-5 sm:p-6 border-t sm:border-t-0 sm:border-l border-dashed border-line flex flex-col justify-between gap-5">
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-xl font-bold text-fg leading-snug">
                  {booking.movie.title}
                </h2>
                <Badge variant="rating" className="shrink-0">
                  {booking.movie.rating}
                </Badge>
              </div>

              <div className="space-y-1 text-xs">
                <p className="text-sm font-semibold text-fg">
                  {booking.cinema.name}
                </p>
                <p className="text-fg-muted">
                  {formatLongDate(booking.showtime.date)} ·{" "}
                  {formatTime(booking.showtime.time)}
                </p>
                <p className="text-fg-muted">
                  {booking.showtime.formatLabel} · {booking.showtime.hallName}
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between gap-4 pt-2 border-t border-line/60">
              <div className="flex flex-wrap gap-2">
                {sortedSeats.map((id) => (
                  <span
                    key={id}
                    className="inline-flex items-center justify-center min-w-[40px] h-7 px-2.5 rounded-control bg-surface-2 border border-primary/50 text-xs font-semibold text-fg"
                  >
                    {id}
                  </span>
                ))}
              </div>

              <span className="text-xs font-semibold text-accent shrink-0">
                Admit {sortedSeats.length}
              </span>
            </div>
          </div>
        </div>

        {/* Action buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Button
            type="button"
            variant="primary"
            size="lg"
            fullWidth
            leftIcon={<CalendarPlus className="w-4 h-4" aria-hidden="true" />}
            onClick={handleAddToCalendar}
          >
            Add to calendar
          </Button>

          <Button
            as={Link}
            to={paths.tickets()}
            variant="secondary"
            size="lg"
            fullWidth
            className="bg-surface text-fg hover:text-fg"
          >
            View my tickets
          </Button>
        </div>

        {/* Back to home */}
        <div className="pt-1">
          <Link
            to={paths.movies()}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-accent hover:underline py-1 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to home</span>
          </Link>
        </div>
      </BookingGrid>
    </PageContainer>
  );
}
