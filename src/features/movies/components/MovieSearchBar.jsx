import React from "react";
import { Search } from "lucide-react";
import { Input } from "@/components/ui/Input.jsx";

/**
 * Controlled search bar for the movies page.
 * Debouncing is handled by the parent (MoviesPage) via useDebounce.
 *
 * @param {{ value: string, onChange: (v: string) => void, className?: string }} props
 */
export function MovieSearchBar({ value, onChange, className }) {
  return (
    <div className={className}>
      <Input
        id="movie-search"
        type="search"
        aria-label="Search movies"
        placeholder="Search movies..."
        value={value}
        onChange={(e) => onChange(e.target.value)}
        leftSlot={
          <Search
            className="w-4 h-4 text-fg-subtle shrink-0"
            aria-hidden="true"
          />
        }
      />
    </div>
  );
}

export default MovieSearchBar;
