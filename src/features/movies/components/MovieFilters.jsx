import React from "react";
import { Info } from "lucide-react";
import { Chip, ChipGroup } from "@/components/ui/Chip.jsx";
import { GENRES, RATINGS } from "@/lib/constants.js";

/**
 * @param {{
 *   selectedGenre: string | null,
 *   onGenreChange: (genre: string | null) => void,
 *   selectedRating: string | null,
 *   onRatingChange: (rating: string | null) => void,
 *   selectedCategory: "movie" | "concert" | null,
 *   onCategoryChange: (category: "movie" | "concert" | null) => void,
 * }} props
 */
export function MovieFilters({
  selectedGenre,
  onGenreChange,
  selectedRating,
  onRatingChange,
  selectedCategory,
  onCategoryChange,
}) {
  return (
    <div className="bg-surface border border-line rounded-control p-4 md:p-5 space-y-4">
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 pb-4 border-b border-line">
        <span className="text-sm text-fg-muted font-medium w-20 shrink-0">
          Category
        </span>
        <ChipGroup aria-label="Filter by category" className="flex-1 min-w-0">
          <Chip
            selected={selectedCategory === null}
            onClick={() => onCategoryChange(null)}
          >
            All titles
          </Chip>
          <Chip
            selected={selectedCategory === "movie"}
            onClick={() => {
              onCategoryChange(selectedCategory === "movie" ? null : "movie");
              onGenreChange(null);
            }}
          >
            Movies
          </Chip>
          <Chip
            selected={selectedCategory === "concert"}
            onClick={() => {
              onCategoryChange(
                selectedCategory === "concert" ? null : "concert"
              );
              onGenreChange(null);
            }}
          >
            Concerts
          </Chip>
        </ChipGroup>
      </div>

      {selectedCategory !== "concert" && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-3 pb-4 border-b border-line">
          <span className="text-sm text-fg-muted font-medium w-20 shrink-0">
            Genre
          </span>
          <ChipGroup aria-label="Filter by genre" className="flex-1 min-w-0">
            <Chip
              selected={selectedGenre === null}
              onClick={() => onGenreChange(null)}
            >
              All genres
            </Chip>
            {GENRES.map((genre) => (
              <Chip
                key={genre}
                selected={selectedGenre === genre}
                onClick={() =>
                  onGenreChange(selectedGenre === genre ? null : genre)
                }
              >
                {genre}
              </Chip>
            ))}
          </ChipGroup>
        </div>
      )}

      {/* Age rating row */}
      <div className="flex flex-wrap items-center gap-x-4 gap-y-3 pt-0.5">
        <span className="text-sm text-fg-muted font-medium w-20 shrink-0">
          Age rating
        </span>
        <ChipGroup aria-label="Filter by age rating" className="flex-1 min-w-0">
          <Chip
            selected={selectedRating === null}
            onClick={() => onRatingChange(null)}
          >
            All ratings
          </Chip>
          {RATINGS.map((rating) => (
            <Chip
              key={rating}
              selected={selectedRating === rating}
              onClick={() =>
                onRatingChange(selectedRating === rating ? null : rating)
              }
            >
              {rating}
            </Chip>
          ))}
        </ChipGroup>

        {/* Ratings guide — far right, matching chip height (h-10) for true optical alignment */}
        <a
          href="https://mtrcb.gov.ph/film-classification/"
          target="_blank"
          rel="noopener noreferrer"
          className="h-10 inline-flex items-center gap-1.5 text-xs text-fg-muted hover:text-accent transition-colors ml-auto shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent rounded px-1"
        >
          <Info className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>Ratings guide</span>
        </a>
      </div>
    </div>
  );
}

export default MovieFilters;
