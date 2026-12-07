import React, { useState, useMemo } from "react";
import { Link, useParams, useNavigate } from "react-router";
import { ArrowLeft, ArrowRight, ExternalLink, Film, MapPin } from "lucide-react";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";
import { useAsync } from "@/hooks/useAsync.js";
import { getCinema } from "@/api/cinemas.js";
import { getCinemaShowtimes } from "@/api/showtimes.js";
import { getNextDays } from "@/lib/dates.js";
import { HALL_TYPES } from "@/lib/constants.js";
import { paths } from "@/routes/paths.js";
import { useBookingStore } from "@/store/bookingStore.js";
import { PageContainer } from "@/components/shared/PageContainer.jsx";
import { Button } from "@/components/ui/Button.jsx";
import { Chip, ChipGroup } from "@/components/ui/Chip.jsx";
import { Skeleton, ShowtimeGroupSkeleton } from "@/components/ui/Skeleton.jsx";
import { ErrorState } from "@/components/ui/ErrorState.jsx";
import { EmptyState } from "@/components/ui/EmptyState.jsx";
import { CinemaMiniMap } from "@/features/cinemas/components/CinemaMiniMap.jsx";
import { CinemaShowtimeCard } from "@/features/cinemas/components/CinemaShowtimeCard.jsx";
import { EXPLORE_AREAS } from "@/features/cinemas/areas.js";
import { cn } from "@/lib/cn.js";

function CinemaDetailSkeleton() {
  return (
    <div className="space-y-8" aria-label="Loading cinema details">
      <Skeleton className="h-52 w-full rounded-panel" />
      <div className="grid lg:grid-cols-[1fr_320px] gap-8">
        <ShowtimeGroupSkeleton />
        <div className="space-y-4">
          <Skeleton className="h-72 w-full rounded-control" />
          <Skeleton className="h-48 w-full rounded-control" />
        </div>
      </div>
    </div>
  );
}

export default function CinemaDetailPage() {
  const { cinemaId } = useParams();
  const navigate = useNavigate();

  const days = useMemo(() => getNextDays(7), []);
  const [selectedDate, setSelectedDate] = useState(() => days[0]?.iso || "");
  const [selectedFormat, setSelectedFormat] = useState("all");

  const setMovie = useBookingStore((s) => s.setMovie);
  const setCinema = useBookingStore((s) => s.setCinema);
  const setDate = useBookingStore((s) => s.setDate);
  const setShowtime = useBookingStore((s) => s.setShowtime);

  const {
    data: cinema,
    loading: cinemaLoading,
    error: cinemaError,
    reload: reloadCinema,
  } = useAsync((signal) => getCinema(cinemaId, { signal }), [cinemaId]);

  const {
    data: movieShowtimes,
    loading: showtimesLoading,
    error: showtimesError,
    reload: reloadShowtimes,
  } = useAsync(
    (signal) =>
      getCinemaShowtimes({ cinemaId, date: selectedDate, signal }),
    [cinemaId, selectedDate],
    { enabled: Boolean(cinemaId && selectedDate) }
  );

  useDocumentTitle(cinema ? `${cinema.name} — Cinemas` : "Cinema Details");

  // Available formats at this cinema
  const availableFormats = useMemo(() => {
    if (!cinema) return [];
    const seen = new Set();
    return cinema.halls
      .filter((h) => {
        if (seen.has(h.type)) return false;
        seen.add(h.type);
        return true;
      })
      .map((h) => ({
        id: h.type,
        label: HALL_TYPES[h.type]?.label || h.type,
      }));
  }, [cinema]);

  // Filter movie showtime groups by selected format
  const filteredShowtimes = useMemo(() => {
    if (!movieShowtimes) return [];
    if (selectedFormat === "all") return movieShowtimes;

    return movieShowtimes
      .map(({ movie, groups }) => ({
        movie,
        groups: groups.filter((g) => g.hallType === selectedFormat),
      }))
      .filter(({ groups }) => groups.length > 0);
  }, [movieShowtimes, selectedFormat]);

  const handleSelectSlot = (movie, slot) => {
    if (!cinema) return;
    setMovie(movie);
    setCinema(cinema);
    setDate(selectedDate);
    setShowtime(slot);
    navigate(paths.bookingSeats(movie.id));
  };

  const directionsUrl = cinema
    ? `https://www.openstreetmap.org/directions?to=${cinema.lat}%2C${cinema.lng}#map=16/${cinema.lat}/${cinema.lng}`
    : "#";

  return (
    <PageContainer className="py-6 sm:py-8 space-y-6">
      {/* Back to map & Breadcrumb */}
      <div className="flex flex-wrap items-center gap-4">
        <Button
          as={Link}
          to={paths.cinemas()}
          variant="secondary"
          size="sm"
          leftIcon={<ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />}
        >
          Back to map
        </Button>

        <nav aria-label="Breadcrumb" className="text-xs text-fg-muted flex items-center gap-2">
          <Link to={paths.cinemas()} className="hover:text-fg transition-colors">
            Cinemas
          </Link>
          <span aria-hidden="true">/</span>
          {cinema ? (
            <>
              <span>{cinema.region}</span>
              <span aria-hidden="true">/</span>
              <span className="text-fg font-medium">{cinema.name}</span>
            </>
          ) : (
            <span className="text-fg font-medium">Branch Details</span>
          )}
        </nav>
      </div>

      {cinemaLoading ? (
        <CinemaDetailSkeleton />
      ) : cinemaError || !cinema ? (
        <ErrorState
          title="Cinema not found"
          message={
            cinemaError?.message ||
            "We couldn't load this SM Cinema branch. Please try again or return to the map."
          }
          onRetry={reloadCinema}
        />
      ) : (
        <div className="space-y-8">
          {/* Default Orange Gradient Hero Banner */}
          <section
            aria-label={cinema.name}
            className="relative overflow-hidden rounded-panel border border-line/60 bg-cinema-banner p-6 sm:p-8 lg:p-10 shadow-xl"
          >
            <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
              <div className="space-y-3 max-w-2xl">
                <span className="inline-flex items-center gap-2 rounded-full border border-line/60 bg-canvas/75 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-fg backdrop-blur-sm">
                  <span
                    className="h-2 w-2 rounded-full bg-danger"
                    aria-hidden="true"
                  />
                  Selected Cinema
                </span>

                <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-fg">
                  {cinema.name}
                </h1>

                <p className="text-sm sm:text-base text-fg/90 flex items-start gap-2">
                  <MapPin
                    className="w-4 h-4 shrink-0 mt-1 text-fg/80"
                    aria-hidden="true"
                  />
                  <span>{cinema.address}</span>
                </p>
              </div>

              <div className="flex items-center gap-3 shrink-0">
                <Button
                  as="a"
                  href={directionsUrl}
                  target="_blank"
                  rel="noreferrer"
                  variant="primary"
                  size="md"
                  rightIcon={
                    <ExternalLink className="w-4 h-4" aria-hidden="true" />
                  }
                >
                  Get directions
                </Button>
              </div>
            </div>
          </section>

          {/* Main Content Grid */}
          <div className="grid lg:grid-cols-[1fr_320px] gap-8 items-start">
            {/* Left Column: Showtimes */}
            <section aria-labelledby="showtimes-heading" className="space-y-5">
              <h2
                id="showtimes-heading"
                className="text-2xl font-bold text-fg tracking-tight"
              >
                Showtimes
              </h2>

              {/* 7-day Date Strip */}
              <div
                role="group"
                aria-label="Choose a date"
                className="grid grid-cols-4 sm:grid-cols-7 gap-2 rounded-control border border-line bg-surface/60 p-2"
              >
                {days.map((d) => {
                  const isSelected = d.iso === selectedDate;
                  return (
                    <button
                      key={d.iso}
                      type="button"
                      aria-pressed={isSelected}
                      aria-label={`${d.weekday}, ${d.month} ${d.day}${d.isToday ? " (Today)" : ""
                        }`}
                      onClick={() => setSelectedDate(d.iso)}
                      className={cn(
                        "min-h-[76px] py-2 px-2 rounded-control border flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer",
                        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
                        isSelected
                          ? "bg-primary/25 border-primary ring-1 ring-primary"
                          : "bg-transparent border-transparent hover:bg-surface-2 hover:border-line"
                      )}
                    >
                      <span
                        className={cn(
                          "text-[10px] font-semibold uppercase tracking-wider",
                          isSelected ? "text-accent" : "text-fg-subtle"
                        )}
                      >
                        {d.isToday ? "Today" : d.weekday}
                      </span>
                      <span className="text-xl font-bold text-fg leading-tight">
                        {d.day}
                      </span>
                      <span className="text-[10px] font-medium uppercase text-fg-muted">
                        {d.month}
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Format Filter Chips */}
              <ChipGroup aria-label="Filter by cinema format">
                <Chip
                  selected={selectedFormat === "all"}
                  onClick={() => setSelectedFormat("all")}
                >
                  All formats
                </Chip>
                {availableFormats.map((fmt) => (
                  <Chip
                    key={fmt.id}
                    selected={selectedFormat === fmt.id}
                    onClick={() => setSelectedFormat(fmt.id)}
                  >
                    {fmt.label}
                  </Chip>
                ))}
              </ChipGroup>

              {/* Showtimes List */}
              {showtimesLoading ? (
                <ShowtimeGroupSkeleton />
              ) : showtimesError ? (
                <ErrorState
                  title="Couldn't load showtimes"
                  message={
                    showtimesError.message ||
                    "Failed to load today's schedule. Please try again."
                  }
                  onRetry={reloadShowtimes}
                />
              ) : filteredShowtimes.length === 0 ? (
                <EmptyState
                  icon={Film}
                  title="No showtimes available"
                  description="No screenings match the selected format on this date."
                  action={
                    selectedFormat !== "all"
                      ? {
                        label: "Show all formats",
                        onClick: () => setSelectedFormat("all"),
                      }
                      : undefined
                  }
                />
              ) : (
                <div className="space-y-4">
                  {filteredShowtimes.map(({ movie, groups }) => (
                    <CinemaShowtimeCard
                      key={movie.id}
                      movie={movie}
                      groups={groups}
                      onSelectSlot={handleSelectSlot}
                    />
                  ))}
                </div>
              )}
            </section>

            {/* Right Sidebar */}
            <aside className="space-y-5 lg:sticky lg:top-24">
              {/* Location Card */}
              <div className="rounded-control border border-line bg-surface p-4 space-y-3.5">
                <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                  Location
                </p>

                <CinemaMiniMap
                  lat={cinema.lat}
                  lng={cinema.lng}
                  name={cinema.name}
                />

                <p className="text-xs text-fg-muted leading-relaxed">
                  {cinema.address}
                </p>
              </div>

              {/* Watching somewhere else? */}
              <div className="rounded-control border border-line bg-surface p-4 space-y-3">
                <h3 className="text-sm font-bold text-fg">
                  Watching somewhere else?
                </h3>

                <div className="space-y-2">
                  {EXPLORE_AREAS.map((area) => (
                    <Link
                      key={area.id}
                      to={`${paths.cinemas()}?area=${area.id}`}
                      className="min-h-[44px] flex items-center justify-between gap-3 rounded-control border border-line bg-canvas/50 px-3.5 py-2.5 hover:border-accent/60 hover:bg-surface-2 transition-colors"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span
                          className="h-2.5 w-2.5 rounded-full border-2 border-accent shrink-0"
                          aria-hidden="true"
                        />
                        <span className="text-sm font-medium text-fg truncate">
                          {area.label}
                        </span>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs text-fg-subtle">
                          {area.region}
                        </span>
                        <ArrowRight
                          className="w-3.5 h-3.5 text-fg-muted"
                          aria-hidden="true"
                        />
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        </div>
      )}
    </PageContainer>
  );
}
