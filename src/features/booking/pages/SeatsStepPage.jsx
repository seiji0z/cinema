import React, { useMemo } from "react";
import { useParams, useNavigate } from "react-router";
import { Box } from "lucide-react";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";
import { useAsync } from "@/hooks/useAsync.js";
import { BookingGrid } from "@/components/layout/BookingGrid.jsx";
import { BookingSummary } from "@/components/shared/BookingSummary.jsx";
import { Button } from "@/components/ui/Button.jsx";
import { SeatMapSkeleton } from "@/components/ui/Skeleton.jsx";
import { ErrorState } from "@/components/ui/ErrorState.jsx";
import { useToast } from "@/components/ui/Toast.jsx";
import { getSeatMap } from "@/api/seats.js";
import { useBookingStore } from "@/store/bookingStore.js";
import { useTicketsStore } from "@/store/ticketsStore.js";
import { SeatMap } from "@/features/seats/components/SeatMap.jsx";
import { paths } from "@/routes/paths.js";

export default function SeatsStepPage() {
  const { movieId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const movie = useBookingStore((s) => s.movie);
  const cinema = useBookingStore((s) => s.cinema);
  const date = useBookingStore((s) => s.date);
  const showtime = useBookingStore((s) => s.showtime);
  const seatIds = useBookingStore((s) => s.seatIds);
  const toggleSeat = useBookingStore((s) => s.toggleSeat);
  const clearSeats = useBookingStore((s) => s.clearSeats);

  const bookings = useTicketsStore((s) => s.bookings);

  const reservedSeatIds = useMemo(() => {
    if (!showtime?.id) return [];
    const set = new Set();
    bookings.forEach((b) => {
      if (b.showtime?.id === showtime.id) {
        b.seatIds?.forEach((id) => set.add(id));
      }
    });
    return Array.from(set);
  }, [bookings, showtime?.id]);

  useDocumentTitle(
    movie ? `Choose Seats · ${movie.title} | SM Cinema` : "Choose Seats | SM Cinema"
  );

  const {
    data: seatMap,
    loading,
    error,
    reload,
  } = useAsync(
    (signal) => getSeatMap(showtime.id, { reservedSeatIds, signal }),
    [showtime?.id, reservedSeatIds.join(",")],
    { enabled: Boolean(showtime?.id) }
  );

  function handleToggleSeat(seatId) {
    const result = toggleSeat(seatId);
    if (result && !result.ok && result.reason === "max") {
      toast.info(
        "You can select up to 8 seats per booking.",
        "Seat limit reached"
      );
    }
  }

  return (
    <BookingGrid
      aside={
        <BookingSummary
          step="seats"
          movie={movie}
          cinema={cinema}
          date={date}
          showtime={showtime}
          seatIds={seatIds}
          showSynopsis={false}
          onClearSeats={clearSeats}
          ctaLabel="Continue to payment"
          ctaDisabled={seatIds.length === 0}
          ctaHelper={
            seatIds.length > 0
              ? "Any booking fees are shown at checkout."
              : "Select at least 1 seat to continue"
          }
          onCtaClick={() => navigate(paths.bookingPayment(movieId))}
        />
      }
    >
      {/* Heading */}
      <div className="space-y-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-accent block">
          Book your movie
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold text-fg tracking-tight">
          Choose your seats
        </h1>
        <p className="text-sm sm:text-base text-fg-muted">
          Select a seat to add it. Select it again to remove it.
        </p>
      </div>

      {/* Hall summary + Immersive view trigger */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-fg-muted">
          {showtime?.hallName} · {showtime?.formatLabel}
        </p>

        <Button
          variant="secondary"
          size="md"
          className="px-4 text-fg hover:text-fg"
          leftIcon={<Box className="w-4 h-4 text-accent" aria-hidden="true" />}
          onClick={() =>
            toast.info("3D Immersive view will be added in a later update.")
          }
        >
          Immersive view
        </Button>
      </div>

      {/* Seat map area */}
      <div className="pt-2">
        {loading && <SeatMapSkeleton />}

        {!loading && error && (
          <ErrorState
            title="Unable to load seat map"
            message={error.message || "Please try loading seats again."}
            onRetry={reload}
          />
        )}

        {!loading && !error && seatMap && (
          <SeatMap
            layout={seatMap.layout}
            seats={seatMap.seats}
            selectedSeatIds={seatIds}
            onToggleSeat={handleToggleSeat}
          />
        )}
      </div>
    </BookingGrid>
  );
}
