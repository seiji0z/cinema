import React, { useState, useEffect, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router";
import Fuse from "fuse.js";
import { Search } from "lucide-react";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";
import { useAsync } from "@/hooks/useAsync.js";
import { useDebounce } from "@/hooks/useDebounce.js";
import { BookingGrid } from "@/components/layout/BookingGrid.jsx";
import { BookingSummary } from "@/components/shared/BookingSummary.jsx";
import { Input } from "@/components/ui/Input.jsx";
import { Chip, ChipGroup } from "@/components/ui/Chip.jsx";
import { Button } from "@/components/ui/Button.jsx";
import {
  CardListSkeleton,
  SummarySkeleton,
} from "@/components/ui/Skeleton.jsx";
import { EmptyState } from "@/components/ui/EmptyState.jsx";
import { ErrorState } from "@/components/ui/ErrorState.jsx";
import { getMovie } from "@/api/movies.js";
import { getCinemasForMovie } from "@/api/cinemas.js";
import { useBookingStore } from "@/store/bookingStore.js";
import { CinemaCard } from "@/features/booking/components/CinemaCard.jsx";
import { paths } from "@/routes/paths.js";

const LOCATION_FILTERS = [
  { id: "all", label: "All locations" },
  { id: "metro-manila", label: "Metro Manila" },
  { id: "Luzon", label: "Luzon" },
  { id: "Visayas", label: "Visayas" },
  { id: "Mindanao", label: "Mindanao" },
];

export default function CinemaStepPage() {
  const { movieId } = useParams();
  const navigate = useNavigate();

  const storedMovie = useBookingStore((s) => s.movie);
  const selectedCinema = useBookingStore((s) => s.cinema);
  const setMovie = useBookingStore((s) => s.setMovie);
  const setCinema = useBookingStore((s) => s.setCinema);

  const [searchInput, setSearchInput] = useState("");
  const searchQuery = useDebounce(searchInput, 200);
  const [locationFilter, setLocationFilter] = useState("all");

  const { data, loading, error, reload } = useAsync(
    async (signal) => {
      const [movie, cinemas] = await Promise.all([
        getMovie(movieId, { signal }),
        getCinemasForMovie(movieId, { signal }),
      ]);
      return { movie, cinemas };
    },
    [movieId]
  );

  const movie = data?.movie || (storedMovie?.id === movieId ? storedMovie : null);

  useDocumentTitle(
    movie ? `Choose Cinema · ${movie.title} | SM Cinema` : "Choose Cinema | SM Cinema"
  );

  // Sync fetched movie into bookingStore (preserves state if same movie)
  useEffect(() => {
    if (data?.movie) {
      setMovie(data.movie);
    }
  }, [data?.movie, setMovie]);

  const fuse = useMemo(() => {
    if (!data?.cinemas) return null;
    return new Fuse(data.cinemas, {
      keys: ["name", "area", "address"],
      threshold: 0.35,
    });
  }, [data?.cinemas]);

  const filteredCinemas = useMemo(() => {
    if (!data?.cinemas) return [];

    let list = data.cinemas;

    if (locationFilter === "metro-manila") {
      list = list.filter((c) => c.isMetroManila);
    } else if (locationFilter !== "all") {
      list = list.filter((c) => c.region === locationFilter);
    }

    if (searchQuery.trim() && fuse) {
      const matchedIds = new Set(
        fuse.search(searchQuery.trim()).map((r) => r.item.id)
      );
      list = list.filter((c) => matchedIds.has(c.id));
    }

    return list;
  }, [data?.cinemas, locationFilter, searchQuery, fuse]);

  const activeCinema =
    selectedCinema && data?.cinemas?.some((c) => c.id === selectedCinema.id)
      ? selectedCinema
      : null;

  const hasActiveFilters = locationFilter !== "all" || searchQuery.trim() !== "";

  if (!loading && error) {
    return (
      <div className="space-y-6">
        <ErrorState
          title="Unable to load cinemas"
          message={error.message || "We couldn't load cinemas for this movie."}
          onRetry={reload}
        />
        <div className="flex justify-center">
          <Button as={Link} to={paths.movies()} variant="secondary" size="md">
            Back to movies
          </Button>
        </div>
      </div>
    );
  }

  return (
    <BookingGrid
      aside={
        loading && !movie ? (
          <SummarySkeleton />
        ) : (
          <BookingSummary
            step="cinema"
            movie={movie}
            cinema={activeCinema}
            ctaLabel="Continue to showtimes"
            ctaDisabled={!activeCinema}
            ctaHelper={
              activeCinema
                ? "You'll choose your date & showtime next"
                : "Select a cinema to continue"
            }
            onCtaClick={() => navigate(paths.bookingShowtime(movieId))}
          />
        )
      }
    >
      {/* Heading */}
      <div className="space-y-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-accent block">
          Book your movie
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold text-fg tracking-tight">
          Choose your cinema
        </h1>
        <p className="text-sm sm:text-base text-fg-muted">
          Pick where you&apos;d like to watch. Showtimes come next.
        </p>
        {movie?.status === "soon" && (
          <p className="text-sm text-fg-muted">
            For this demo, cinemas are matched by compatible hall format.
            Confirmed Philippine locations and schedules may differ.
          </p>
        )}
      </div>

      {/* Search & Location Filter Chips */}
      <div className="space-y-3">
        <Input
          id="cinema-search"
          type="search"
          aria-label="Search by cinema name or city"
          placeholder="Search by cinema name or city"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          leftSlot={
            <Search className="w-4 h-4 text-fg-subtle shrink-0" aria-hidden="true" />
          }
        />

        <ChipGroup aria-label="Filter cinemas by region">
          {LOCATION_FILTERS.map((loc) => (
            <Chip
              key={loc.id}
              selected={locationFilter === loc.id}
              onClick={() => setLocationFilter(loc.id)}
              className="rounded-control"
            >
              {loc.label}
            </Chip>
          ))}
        </ChipGroup>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between gap-4 pt-1">
        <h2 className="text-sm font-semibold text-fg">Choose a location</h2>
        {!loading && (
          <span className="text-xs text-fg-muted">
            {filteredCinemas.length}{" "}
            {filteredCinemas.length === 1 ? "cinema" : "cinemas"}
          </span>
        )}
      </div>

      {/* Cinema Grid */}
      {loading ? (
        <CardListSkeleton count={6} />
      ) : filteredCinemas.length === 0 ? (
        <EmptyState
          title="No cinemas found"
          description={
            hasActiveFilters
              ? "Try a different city, cinema name, or region filter."
              : "This movie has no scheduled cinema locations yet."
          }
          action={
            hasActiveFilters ? (
              <Button
                variant="secondary"
                size="md"
                onClick={() => {
                  setSearchInput("");
                  setLocationFilter("all");
                }}
              >
                Clear filters
              </Button>
            ) : undefined
          }
        />
      ) : (
        <div
          role="radiogroup"
          aria-label="Available cinemas"
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {filteredCinemas.map((cinema) => (
            <CinemaCard
              key={cinema.id}
              cinema={cinema}
              selected={activeCinema?.id === cinema.id}
              onSelect={setCinema}
            />
          ))}
        </div>
      )}
    </BookingGrid>
  );
}
