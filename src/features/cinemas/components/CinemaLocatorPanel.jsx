import React from "react";
import { Link } from "react-router";
import {
  LocateFixed,
  Search,
  ArrowRight,
  ChevronRight,
  X,
  MapPin,
  AlertCircle,
} from "lucide-react";
import { paths } from "@/routes/paths.js";
import { HALL_TYPES } from "@/lib/constants.js";
import { Button } from "@/components/ui/Button.jsx";
import { Input } from "@/components/ui/Input.jsx";
import { Badge } from "@/components/ui/Badge.jsx";
import { EmptyState } from "@/components/ui/EmptyState.jsx";
import { EXPLORE_AREAS } from "@/features/cinemas/areas.js";
import { cn } from "@/lib/cn.js";

/**
 * Left-hand locator panel for the Cinemas screen:
 * Geolocation CTA, fuzzy search input, quick area selector, and matching cinema list.
 *
 * @param {{
 *   cinemas: (import("@/api/types.js").Cinema & { distanceKm?: number })[],
 *   totalCount: number,
 *   searchInput: string,
 *   onSearchChange: (val: string) => void,
 *   activeAreaId: string | null,
 *   onSelectArea: (area: typeof EXPLORE_AREAS[number] | null) => void,
 *   showAllList: boolean,
 *   onToggleShowAll: (show: boolean) => void,
 *   selectedCinema: import("@/api/types.js").Cinema | null,
 *   onSelectCinema: (cinema: import("@/api/types.js").Cinema) => void,
 *   locationStatus: string,
 *   locationError: string | null,
 *   onRequestLocation: () => void,
 *   onClearFilters: () => void,
 * }} props
 */
export function CinemaLocatorPanel({
  cinemas,
  totalCount,
  searchInput,
  onSearchChange,
  activeAreaId,
  onSelectArea,
  showAllList,
  onToggleShowAll,
  selectedCinema,
  onSelectCinema,
  locationStatus,
  locationError,
  onRequestLocation,
  onClearFilters,
}) {
  const isFiltering =
    Boolean(searchInput.trim()) ||
    Boolean(activeAreaId) ||
    locationStatus === "granted" ||
    showAllList;

  const isLocationError =
    locationStatus === "denied" ||
    locationStatus === "unavailable" ||
    locationStatus === "timeout";

  return (
    <aside className="flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-line bg-surface/80 p-5 sm:p-6 lg:h-[600px]">
      <div className="flex flex-col min-h-0 flex-1 space-y-5">
        {/* Heading */}
        <div className="space-y-1">
          <h2 className="text-xl font-bold text-fg tracking-tight">
            Where are you watching?
          </h2>
          <p className="text-sm text-fg-muted">
            Start with your location. We&apos;ll help you find a cinema nearby.
          </p>
        </div>

        {/* Geolocation CTA */}
        <div className="space-y-2">
          <Button
            variant="primary"
            size="md"
            fullWidth
            loading={locationStatus === "loading"}
            leftIcon={<LocateFixed className="w-4 h-4" aria-hidden="true" />}
            onClick={onRequestLocation}
          >
            Use your current location
          </Button>

          {locationStatus === "granted" && (
            <p className="text-xs text-success font-medium flex items-center gap-1.5">
              <LocateFixed className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>Sorted by nearest to your location</span>
            </p>
          )}

          {isLocationError && locationError && (
            <div
              role="alert"
              className="flex items-start gap-2 rounded-control border border-warning/40 bg-warning/10 p-2.5 text-xs text-fg"
            >
              <AlertCircle
                className="w-4 h-4 text-warning shrink-0 mt-0.5"
                aria-hidden="true"
              />
              <span>{locationError}</span>
            </div>
          )}
        </div>

        {/* Divider */}
        <div className="relative flex items-center">
          <div className="flex-1 border-t border-line" />
          <span className="px-3 text-xs text-fg-subtle">or search for a place</span>
          <div className="flex-1 border-t border-line" />
        </div>

        {/* Search input */}
        <Input
          id="cinema-search"
          type="search"
          aria-label="Search city, mall, or cinema"
          placeholder="City, mall, or cinema"
          hint='Try "SM Aura" or "Quezon City"'
          value={searchInput}
          onChange={(e) => onSearchChange(e.target.value)}
          leftSlot={
            <Search className="w-4 h-4 text-fg-subtle" aria-hidden="true" />
          }
          rightSlot={
            searchInput ? (
              <button
                type="button"
                onClick={() => onSearchChange("")}
                aria-label="Clear search"
                className="inline-flex items-center justify-center rounded-control p-1 text-fg-muted hover:text-fg cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            ) : null
          }
        />

        {/* Explore by area OR filtered cinema results */}
        {!isFiltering ? (
          <div className="space-y-2.5 flex-1 min-h-0">
            <div className="flex items-center justify-between">
              <p className="text-xs font-semibold text-fg-muted">
                Explore by area
              </p>
              <button
                type="button"
                onClick={() => onToggleShowAll(true)}
                className="text-xs font-medium text-accent hover:underline cursor-pointer"
              >
                View all ({totalCount})
              </button>
            </div>

            <div className="space-y-2">
              {EXPLORE_AREAS.map((area) => (
                <button
                  key={area.id}
                  type="button"
                  onClick={() => onSelectArea(area)}
                  className={cn(
                    "w-full min-h-[44px] flex items-center justify-between gap-3 rounded-control border border-line bg-canvas/50 px-3.5 py-2.5 text-left transition-colors cursor-pointer",
                    "hover:border-accent/60 hover:bg-surface-2"
                  )}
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
                    <span className="text-xs text-fg-subtle">{area.region}</span>
                    <ArrowRight
                      className="w-3.5 h-3.5 text-fg-muted"
                      aria-hidden="true"
                    />
                  </div>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <div className="flex flex-col min-h-0 flex-1 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs font-semibold text-fg-muted">
                {cinemas.length} {cinemas.length === 1 ? "cinema" : "cinemas"} found
              </p>
              <button
                type="button"
                onClick={onClearFilters}
                className="text-xs font-medium text-accent hover:underline cursor-pointer"
              >
                Back to areas
              </button>
            </div>

            {cinemas.length === 0 ? (
              <EmptyState
                icon={MapPin}
                title="No cinemas found"
                description="No SM Cinema branches matched your search. Try another city or mall name."
                action={{ label: "Clear filters", onClick: onClearFilters }}
                className="p-6 md:p-6"
              />
            ) : (
              <ul
                aria-label="Matching SM Cinema branches"
                className="space-y-2 overflow-y-auto pr-1 flex-1 min-h-0 max-h-[260px] lg:max-h-none"
              >
                {cinemas.map((cinema) => {
                  const isSelected = selectedCinema?.id === cinema.id;
                  const formats = Array.from(
                    new Set(cinema.halls.map((h) => h.type))
                  );

                  return (
                    <li
                      key={cinema.id}
                      className={cn(
                        "rounded-control border transition-colors",
                        isSelected
                          ? "border-primary bg-primary/15"
                          : "border-line bg-canvas/50 hover:border-accent/50 hover:bg-surface-2"
                      )}
                    >
                      <div className="flex items-stretch">
                        <button
                          type="button"
                          onClick={() => onSelectCinema(cinema)}
                          className="flex-1 min-h-[44px] p-3 text-left cursor-pointer min-w-0"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-sm font-semibold text-fg truncate">
                              {cinema.name}
                            </span>
                            {typeof cinema.distanceKm === "number" &&
                              cinema.distanceKm > 0 && (
                                <span className="text-xs font-medium text-success shrink-0">
                                  {cinema.distanceKm.toFixed(1)} km
                                </span>
                              )}
                          </div>
                          <p className="text-xs text-fg-muted truncate mt-0.5">
                            {cinema.area} · {cinema.region}
                          </p>
                          <div className="flex flex-wrap gap-1 mt-2">
                            {formats.map((type) => (
                              <Badge
                                key={type}
                                variant="neutral"
                                className="text-[10px] px-1.5 py-0"
                              >
                                {HALL_TYPES[type]?.label || type}
                              </Badge>
                            ))}
                          </div>
                        </button>

                        <Link
                          to={paths.cinemaDetail(cinema.id)}
                          aria-label={`View ${cinema.name} showtimes`}
                          className="flex items-center justify-center px-3 border-l border-line/60 text-accent hover:bg-surface-2 transition-colors min-w-[44px]"
                        >
                          <ChevronRight className="w-4 h-4" aria-hidden="true" />
                        </Link>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        )}
      </div>

      {/* Privacy note near location control */}
      <p className="pt-4 mt-4 border-t border-line/60 text-xs text-fg-subtle flex items-center gap-2 shrink-0">
        <LocateFixed className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
        <span>Your location is only used to find cinemas.</span>
      </p>
    </aside>
  );
}

export default CinemaLocatorPanel;
