import React from "react";
import { cn } from "@/lib/cn.js";

/**
 * Base shimmer Skeleton primitive
 */
export function Skeleton({ className, ...props }) {
  return (
    <div
      aria-hidden="true"
      className={cn(
        "rounded-control bg-gradient-to-r from-surface via-surface-2 to-surface bg-[length:200%_100%] animate-shimmer",
        className
      )}
      {...props}
    />
  );
}

/**
 * Text skeleton with multiple lines
 */
export function SkeletonText({ lines = 3, className }) {
  return (
    <div className={cn("space-y-2", className)} aria-label="Loading text">
      {Array.from({ length: lines }).map((_, i) => (
        <Skeleton
          key={i}
          className={cn("h-4", i === lines - 1 && lines > 1 ? "w-3/4" : "w-full")}
        />
      ))}
    </div>
  );
}

/**
 * Movie poster grid skeleton (2/3 aspect ratio posters)
 */
export function PosterGridSkeleton({ count = 12, className }) {
  return (
    <div
      className={cn(
        "grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-5 lg:gap-6",
        className
      )}
      aria-label="Loading movies"
    >
      {Array.from({ length: count }).map((_, i) => (
        <div key={i} className="flex flex-col gap-3">
          <Skeleton className="w-full aspect-[2/3] rounded-control" />
          <Skeleton className="h-4 w-4/5" />
          <Skeleton className="h-11 w-full rounded-control" />
        </div>
      ))}
    </div>
  );
}

/**
 * Cinema card list skeleton (~412x110)
 */
export function CardListSkeleton({ count = 4, className }) {
  return (
    <div className={cn("grid gap-4 sm:grid-cols-2", className)} aria-label="Loading cinemas">
      {Array.from({ length: count }).map((_, i) => (
        <div
          key={i}
          className="p-4 rounded-control border border-line bg-surface flex flex-col justify-between gap-3 min-h-[110px]"
        >
          <div className="space-y-1.5">
            <Skeleton className="h-5 w-2/3" />
            <Skeleton className="h-3.5 w-1/2" />
          </div>
          <div className="flex gap-2">
            <Skeleton className="h-6 w-16 rounded-full" />
            <Skeleton className="h-6 w-20 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

/**
 * Showtime group skeleton (date strip + format cards)
 */
export function ShowtimeGroupSkeleton({ className }) {
  return (
    <div className={cn("space-y-6", className)} aria-label="Loading showtimes">
      {/* 7-day strip */}
      <div className="flex gap-2 overflow-hidden py-1">
        {Array.from({ length: 7 }).map((_, i) => (
          <Skeleton key={i} className="h-16 w-16 shrink-0 rounded-control" />
        ))}
      </div>
      {/* Showtimes cards */}
      <div className="space-y-4">
        {Array.from({ length: 3 }).map((_, i) => (
          <div key={i} className="p-4 rounded-control border border-line bg-surface space-y-3">
            <Skeleton className="h-4 w-32" />
            <div className="flex flex-wrap gap-2.5">
              <Skeleton className="h-10 w-24 rounded-control" />
              <Skeleton className="h-10 w-24 rounded-control" />
              <Skeleton className="h-10 w-24 rounded-control" />
              <Skeleton className="h-10 w-24 rounded-control" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * Seat map skeleton (curved screen bar + seat grid)
 */
export function SeatMapSkeleton({ className }) {
  return (
    <div className={cn("space-y-8 flex flex-col items-center p-4", className)} aria-label="Loading seat map">
      <Skeleton className="h-3 w-3/4 max-w-lg rounded-full" />
      <div className="grid grid-cols-10 sm:grid-cols-12 gap-2 sm:gap-3">
        {Array.from({ length: 60 }).map((_, i) => (
          <Skeleton key={i} className="w-6 h-6 sm:w-7 sm:h-7 rounded-t-control rounded-b-sm" />
        ))}
      </div>
      <div className="flex gap-4">
        <Skeleton className="h-5 w-20 rounded-full" />
        <Skeleton className="h-5 w-20 rounded-full" />
        <Skeleton className="h-5 w-20 rounded-full" />
      </div>
    </div>
  );
}

/**
 * Booking summary aside skeleton
 */
export function SummarySkeleton({ className }) {
  return (
    <div
      className={cn("p-5 rounded-control border border-line bg-surface space-y-4", className)}
      aria-label="Loading summary"
    >
      <div className="flex gap-3">
        <Skeleton className="w-16 aspect-[2/3] rounded-control shrink-0" />
        <div className="space-y-2 flex-1">
          <Skeleton className="h-4 w-3/4" />
          <Skeleton className="h-3 w-1/2" />
          <Skeleton className="h-3 w-2/3" />
        </div>
      </div>
      <div className="border-t border-line pt-3 space-y-2">
        <div className="flex justify-between">
          <Skeleton className="h-4 w-20" />
          <Skeleton className="h-4 w-16" />
        </div>
        <div className="flex justify-between">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-5 w-20" />
        </div>
      </div>
      <Skeleton className="h-12 w-full rounded-control" />
    </div>
  );
}

/**
 * Cinema SVG map skeleton
 */
export function MapSkeleton({ className }) {
  return (
    <div
      className={cn("w-full h-80 md:h-[450px] rounded-control border border-line bg-surface relative overflow-hidden flex items-center justify-center", className)}
      aria-label="Loading map"
    >
      <Skeleton className="w-full h-full" />
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xs text-fg-subtle uppercase tracking-wider">Loading Map...</span>
      </div>
    </div>
  );
}

export default Skeleton;
