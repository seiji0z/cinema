import React, { useState, useMemo } from "react";
import Fuse from "fuse.js";
import { ChevronDown } from "lucide-react";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";
import { useAsync } from "@/hooks/useAsync.js";
import { useDebounce } from "@/hooks/useDebounce.js";
import { PageContainer } from "@/components/shared/PageContainer.jsx";
import { PosterGridSkeleton } from "@/components/ui/Skeleton.jsx";
import { EmptyState } from "@/components/ui/EmptyState.jsx";
import { ErrorState } from "@/components/ui/ErrorState.jsx";
import { Button } from "@/components/ui/Button.jsx";
import { getMovies } from "@/api/movies.js";
import { MoviePosterCard } from "@/features/movies/components/MoviePosterCard.jsx";
import { MovieSearchBar } from "@/features/movies/components/MovieSearchBar.jsx";
import { MovieFilters } from "@/features/movies/components/MovieFilters.jsx";
import { cn } from "@/lib/cn.js";

/** Sort options — "featured" is the only one for now (data order = featured order) */
const SORT_OPTIONS = [{ value: "featured", label: "Featured" }];

export default function MoviesPage() {
  useDocumentTitle("Movies");

  /* Tab state */
  const [activeTab, setActiveTab] = useState("now");

  /* Filter state */
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [selectedGenre, setSelectedGenre] = useState(null);
  const [selectedRating, setSelectedRating] = useState(null);
  const [sortBy, setSortBy] = useState("featured");

  /* Search state — raw input + debounced query */
  const [searchInput, setSearchInput] = useState("");
  const searchQuery = useDebounce(searchInput, 250);

  /* Data fetching */
  const {
    data: movies,
    loading,
    error,
    reload,
  } = useAsync((signal) => getMovies({ status: activeTab, signal }), [
    activeTab,
  ]);

  /* Fuse instance — recalculate when base data changes */
  const fuse = useMemo(() => {
    if (!movies) return null;
    return new Fuse(movies, { keys: ["title"], threshold: 0.3 });
  }, [movies]);

  /* Client-side filtering */
  const filtered = useMemo(() => {
    if (!movies) return [];

    let results = movies;

    /* Fuzzy search */
    if (searchQuery.trim() && fuse) {
      results = fuse.search(searchQuery.trim()).map((r) => r.item);
    }

    if (selectedCategory) {
      results = results.filter((movie) => {
        const isConcert = movie.genres.includes("Concert");
        return selectedCategory === "concert" ? isConcert : !isConcert;
      });
    }

    /* Genre filter */
    if (selectedGenre) {
      results = results.filter((m) => m.genres.includes(selectedGenre));
    }

    /* Rating filter */
    if (selectedRating) {
      results = results.filter((m) => m.rating === selectedRating);
    }

    /* Sort — only "featured" exists; data order IS featured order */
    return results;
  }, [movies, searchQuery, fuse, selectedCategory, selectedGenre, selectedRating]);

  /* When switching tabs, reset filters */
  function handleTabChange(tab) {
    setActiveTab(tab);
    setSelectedCategory(null);
    setSelectedGenre(null);
    setSelectedRating(null);
    setSearchInput("");
  }

  /* Total in current tab (from raw data, not filtered) */
  const totalInTab = movies?.length ?? 0;

  return (
    <PageContainer className="py-10 space-y-7">
      {/* ── Hero row ─────────────────────────────────────────── */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div className="space-y-1">
          <h1 className="text-3xl md:text-4xl font-bold text-fg leading-tight">
            Good stories start here
          </h1>
          <p className="text-fg-muted text-sm md:text-base">
            Find your next big-screen experience. Your movie, your way.
          </p>
        </div>

        {/* Search bar — right-aligned on desktop, full-width on mobile */}
        <div className="w-full sm:w-72 md:w-80 shrink-0">
          <MovieSearchBar
            value={searchInput}
            onChange={(v) => setSearchInput(v)}
          />
        </div>
      </div>

      {/* ── Tab switcher ──────────────────────────────────────── */}
      <div className="border-b border-line">
        <div
          className="flex items-center gap-8 -mb-px"
          role="tablist"
          aria-label="Movie status"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "now"}
            aria-controls="movies-panel"
            onClick={() => handleTabChange("now")}
            className={cn(
              "inline-flex items-center gap-2 pb-3.5 text-sm font-semibold transition-colors border-b-2",
              activeTab === "now"
                ? "border-primary text-fg"
                : "border-transparent text-fg-muted hover:text-fg hover:border-line"
            )}
          >
            <span>Now showing</span>
            {totalInTab > 0 && activeTab === "now" && (
              <span
                className="inline-flex items-center justify-center rounded-full bg-surface-2 border border-line text-fg-muted text-xs font-semibold px-2 py-0.5 leading-none"
                aria-label={`${totalInTab} movies now showing`}
              >
                {totalInTab}
              </span>
            )}
          </button>

          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "soon"}
            aria-controls="movies-panel"
            onClick={() => handleTabChange("soon")}
            className={cn(
              "inline-flex items-center gap-2 pb-3.5 text-sm font-semibold transition-colors border-b-2",
              activeTab === "soon"
                ? "border-primary text-fg"
                : "border-transparent text-fg-muted hover:text-fg hover:border-line"
            )}
          >
            <span>Coming soon</span>
            {totalInTab > 0 && activeTab === "soon" && (
              <span
                className="inline-flex items-center justify-center rounded-full bg-surface-2 border border-line text-fg-muted text-xs font-semibold px-2 py-0.5 leading-none"
                aria-label={`${totalInTab} movies coming soon`}
              >
                {totalInTab}
              </span>
            )}
          </button>
        </div>
      </div>

      {activeTab === "soon" && (
        <p className="text-sm text-fg-muted">
          Release dates are studio announcements; Philippine release dates and
          cinema schedules may vary. Booking availability is a demo preview.
        </p>
      )}

      {/* ── Filters ───────────────────────────────────────────── */}
      <MovieFilters
        selectedGenre={selectedGenre}
        onGenreChange={setSelectedGenre}
        selectedRating={selectedRating}
        onRatingChange={setSelectedRating}
        selectedCategory={selectedCategory}
        onCategoryChange={setSelectedCategory}
      />

      {/* ── Results bar ───────────────────────────────────────── */}
      {!loading && !error && (
        <div className="flex items-center justify-between gap-4">
          <p className="text-sm">
            <span className="font-semibold text-fg">
              {filtered.length} {filtered.length === 1 ? "title" : "titles"}
            </span>
            <span className="text-fg-muted ml-3">
              Find something to see. Make a night of it.
            </span>
          </p>

          {/* Sort by dropdown */}
          <div className="flex items-center gap-2 shrink-0">
            <label
              htmlFor="sort-by"
              className="text-sm text-fg-muted whitespace-nowrap"
            >
              Sort by
            </label>
            <div className="relative">
              <select
                id="sort-by"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className={cn(
                  "appearance-none bg-surface border border-line rounded-control",
                  "text-sm text-fg font-medium pl-3 pr-8 h-10",
                  "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
                  "cursor-pointer"
                )}
              >
                {SORT_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
              <ChevronDown
                className="absolute right-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-fg-muted pointer-events-none"
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      )}

      {/* ── Movie grid / states ───────────────────────────────── */}
      <div
        id="movies-panel"
        role="tabpanel"
        aria-label={activeTab === "now" ? "Now showing" : "Coming soon"}
      >
        {loading && <PosterGridSkeleton count={12} />}

        {!loading && error && (
          <ErrorState
            message="We couldn't load movies right now. Please try again."
            onRetry={reload}
          />
        )}

        {!loading && !error && filtered.length === 0 && (
          <EmptyState
            title="No movies found"
            description={
              searchQuery || selectedCategory || selectedGenre || selectedRating
                ? "Try adjusting your filters or search term."
                : "Check back later for new releases."
            }
            action={
              searchQuery || selectedCategory || selectedGenre || selectedRating ? (
                <Button
                  variant="secondary"
                  size="md"
                  onClick={() => {
                    setSearchInput("");
                    setSelectedCategory(null);
                    setSelectedGenre(null);
                    setSelectedRating(null);
                  }}
                >
                  Clear filters
                </Button>
              ) : undefined
            }
          />
        )}

        {!loading && !error && filtered.length > 0 && (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5 lg:gap-6">
            {filtered.map((movie) => (
              <MoviePosterCard key={movie.id} movie={movie} />
            ))}
          </div>
        )}
      </div>
    </PageContainer>
  );
}
