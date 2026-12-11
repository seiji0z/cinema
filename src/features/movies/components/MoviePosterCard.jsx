import React, { useState } from "react";
import { Link } from "react-router";
import { Bookmark, Play, ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn.js";
import { Badge } from "@/components/ui/Badge.jsx";
import { Button } from "@/components/ui/Button.jsx";
import { paths } from "@/routes/paths.js";
import { formatLongDate } from "@/lib/formatters.js";

/**
 * @param {{ movie: import("@/api/types.js").Movie, className?: string }} props
 */
export function MoviePosterCard({ movie, className }) {
  const [imgError, setImgError] = useState(false);

  return (
    <article className={cn("flex flex-col h-full", className)}>
      {/* Poster wrapper */}
      <div className="relative aspect-[2/3] rounded-control overflow-hidden bg-surface-2 group mb-3">
        {/* Poster image */}
        {!imgError ? (
          <img
            src={movie.posterUrl}
            alt={`${movie.title} poster`}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
            onError={() => setImgError(true)}
            loading="lazy"
          />
        ) : (
          /* Fallback gradient when image fails to load */
          <div
            className="w-full h-full flex items-end justify-start p-3 bg-gradient-to-t from-canvas via-surface to-surface-2"
          >
            <span className="text-fg-muted text-xs font-medium leading-tight line-clamp-3">
              {movie.title}
            </span>
          </div>
        )}

        {/* Hover overlay — subtle dark vignette on hover */}
        <div
          className="absolute inset-0 bg-canvas/0 group-hover:bg-canvas/20 transition-colors duration-300 pointer-events-none"
          aria-hidden="true"
        />

        {/* TOP LEFT — Rating badge */}
        <div className="absolute top-2.5 left-2.5">
          <Badge variant="rating">{movie.rating}</Badge>
        </div>

        {/* TOP RIGHT — Bookmark (decorative, out of MVP scope) */}
        <button
          type="button"
          aria-label="Save movie (not available in demo)"
          aria-disabled="true"
          disabled
          tabIndex={-1}
          className={cn(
            "absolute top-2.5 right-2.5",
            "w-8 h-8 flex items-center justify-center rounded-control",
            "bg-surface/90 border border-line text-fg-muted",
            "opacity-75 cursor-not-allowed"
          )}
        >
          <Bookmark className="w-4 h-4" aria-hidden="true" />
        </button>

        {/* BOTTOM RIGHT — Trailer pill */}
        {movie.trailerUrl && (
          <div className="absolute bottom-2.5 right-2.5">
            <button
              type="button"
              aria-label={`Watch ${movie.title} trailer`}
              onClick={() => window.open(movie.trailerUrl, "_blank", "noopener")}
              className={cn(
                "inline-flex items-center gap-1.5 h-7 px-2.5 rounded-full text-xs font-medium",
                "bg-canvas/80 border border-line text-fg backdrop-blur-sm",
                "transition-colors hover:bg-surface/90 cursor-pointer"
              )}
            >
              <Play className="w-3 h-3 fill-current" aria-hidden="true" />
              Trailer
            </button>
          </div>
        )}
      </div>

      {/* Content wrapper with title and CTA aligned */}
      <div className="flex-1 flex flex-col justify-between gap-3">
        {/* Title */}
        <h3 className="text-sm font-semibold text-fg leading-snug line-clamp-3">
          {movie.title}
        </h3>
        {movie.status === "soon" && movie.releaseDate && (
          <p className="text-sm text-fg-muted">
            Announced release · {formatLongDate(movie.releaseDate)}
          </p>
        )}

        {/* Upcoming titles are labeled without implying tickets are available. */}
        {movie.status === "soon" ? (
          <Button variant="secondary" size="md" fullWidth disabled>
            Coming soon
          </Button>
        ) : (
          <Button
            as={Link}
            to={paths.bookingCinema(movie.id)}
            variant="primary"
            size="md"
            fullWidth
            className="justify-between px-4 text-sm font-medium"
            rightIcon={<ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />}
          >
            Book tickets
          </Button>
        )}
      </div>
    </article>
  );
}

export default MoviePosterCard;
