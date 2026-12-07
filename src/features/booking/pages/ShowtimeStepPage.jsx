import React, { useEffect, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";
import { useAsync } from "@/hooks/useAsync.js";
import { BookingGrid } from "@/components/layout/BookingGrid.jsx";
import { BookingSummary } from "@/components/shared/BookingSummary.jsx";
import { Skeleton } from "@/components/ui/Skeleton.jsx";
import { EmptyState } from "@/components/ui/EmptyState.jsx";
import { ErrorState } from "@/components/ui/ErrorState.jsx";
import { getShowtimes } from "@/api/showtimes.js";
import { useBookingStore } from "@/store/bookingStore.js";
import { getNextDays } from "@/lib/dates.js";
import {
  formatLongDate,
  formatMonthYear,
  formatWeekdayDayMonth,
} from "@/lib/formatters.js";
import { DateStrip } from "@/features/booking/components/DateStrip.jsx";
import { ShowtimeGroupCard } from "@/features/booking/components/ShowtimeGroupCard.jsx";
import { paths } from "@/routes/paths.js";

function ShowtimeListSkeleton() {
  return (
    <div className="space-y-4" aria-label="Loading showtimes">
      {Array.from({ length: 2 }).map((_, idx) => (
        <div
          key={idx}
          className="p-5 rounded-control border border-line bg-surface space-y-4"
        >
          <div className="flex justify-between items-center">
            <Skeleton className="h-5 w-40" />
            <Skeleton className="h-4 w-24" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
            {Array.from({ length: 4 }).map((__, slotIdx) => (
              <Skeleton key={slotIdx} className="h-[68px] rounded-control" />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ShowtimeStepPage() {
  const { movieId } = useParams();
  const navigate = useNavigate();

  const movie = useBookingStore((s) => s.movie);
  const cinema = useBookingStore((s) => s.cinema);
  const storedDate = useBookingStore((s) => s.date);
  const showtime = useBookingStore((s) => s.showtime);
  const setDate = useBookingStore((s) => s.setDate);
  const setShowtime = useBookingStore((s) => s.setShowtime);

  useDocumentTitle(
    movie
      ? `Choose Showtime · ${movie.title} | SM Cinema`
      : "Choose Showtime | SM Cinema"
  );

  const days = useMemo(() => getNextDays(7), []);
  const isStoredDateValid = days.some((d) => d.iso === storedDate);
  const activeDate = isStoredDateValid ? storedDate : days[0].iso;

  // Ensure store.date is always initialized to a valid date in the 7-day window
  useEffect(() => {
    if (!isStoredDateValid) {
      setDate(days[0].iso);
    }
  }, [isStoredDateValid, days, setDate]);

  const {
    data: groups,
    loading,
    error,
    reload,
  } = useAsync(
    (signal) =>
      getShowtimes({
        cinemaId: cinema.id,
        movieId: movie.id,
        date: activeDate,
        signal,
      }),
    [cinema?.id, movie?.id, activeDate],
    { enabled: Boolean(cinema?.id && movie?.id && activeDate) }
  );

  const handleDateChange = (iso) => {
    if (iso !== activeDate) {
      setDate(iso);
    }
  };

  return (
    <BookingGrid
      aside={
        <BookingSummary
          step="showtime"
          movie={movie}
          cinema={cinema}
          date={activeDate}
          showtime={showtime}
          ctaLabel="Continue to seats"
          ctaDisabled={!showtime}
          ctaHelper={
            showtime
              ? "You'll choose your seats next"
              : "Select a showtime to continue"
          }
          onCtaClick={() => navigate(paths.bookingSeats(movieId))}
        />
      }
    >
      {/* Heading */}
      <div className="space-y-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-accent block">
          Book your movie
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold text-fg tracking-tight">
          Choose your showtime
        </h1>
        <p className="text-sm sm:text-base text-fg-muted">
          Choose a date, then pick the screening that works for you.
        </p>
      </div>

      {/* Selected cinema banner */}
      {cinema && (
        <div className="bg-surface border border-line rounded-control px-5 py-4 flex items-center justify-between gap-4">
          <div className="min-w-0">
            <h2 className="text-base font-bold text-fg truncate">
              {cinema.name}
            </h2>
            <p className="text-xs text-fg-muted mt-0.5">
              {cinema.area} · Your selected cinema
            </p>
          </div>

          <Link
            to={paths.bookingCinema(movieId)}
            className="text-xs font-semibold text-accent hover:underline shrink-0 py-2 px-1 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            Change
          </Link>
        </div>
      )}

      {/* 1. Choose a date */}
      <div className="space-y-3 pt-1">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-sm font-semibold text-fg">1. Choose a date</h2>
          <span className="text-xs text-fg-muted">
            {formatMonthYear(activeDate)}
          </span>
        </div>

        <DateStrip
          days={days}
          selectedIso={activeDate}
          onSelect={handleDateChange}
        />
      </div>

      {/* 2. Choose a time */}
      <div className="space-y-3 pt-1">
        <div className="flex items-center justify-between gap-4">
          <h2 className="text-sm font-semibold text-fg">2. Choose a time</h2>
          <span className="text-xs text-fg-muted">
            {formatWeekdayDayMonth(activeDate)}
          </span>
        </div>

        {loading && <ShowtimeListSkeleton />}

        {!loading && error && (
          <ErrorState
            title="Couldn't load showtimes"
            message={error.message || "Please try loading showtimes again."}
            onRetry={reload}
          />
        )}

        {!loading && !error && (!groups || groups.length === 0) && (
          <EmptyState
            title={
              movie?.status === "soon" &&
              movie.releaseDate &&
              activeDate < movie.releaseDate
                ? "This movie hasn't reached its release date"
                : "No showtimes available"
            }
            description={
              movie?.status === "soon" &&
              movie.releaseDate &&
              activeDate < movie.releaseDate
                ? `The announced release date is ${formatLongDate(movie.releaseDate)}. Preview showtimes aren't shown before release; the date strip stays within the next 7 days.`
                : "There are no compatible screenings scheduled at this cinema on the selected date. Try another date or cinema."
            }
          />
        )}

        {!loading && !error && groups && groups.length > 0 && (
          <div className="space-y-4">
            {groups.map((group) => (
              <ShowtimeGroupCard
                key={group.hallId}
                group={group}
                selectedShowtimeId={showtime?.id}
                onSelect={setShowtime}
              />
            ))}
          </div>
        )}
      </div>
    </BookingGrid>
  );
}
