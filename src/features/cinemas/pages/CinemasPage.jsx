import React, { useState, useMemo, useCallback, useEffect } from "react";
import { useSearchParams } from "react-router";
import Fuse from "fuse.js";
import { MapPin } from "lucide-react";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";
import { useAsync } from "@/hooks/useAsync.js";
import { useDebounce } from "@/hooks/useDebounce.js";
import { useLocationStore } from "@/store/locationStore.js";
import { getCinemas } from "@/api/cinemas.js";
import { sortByNearest } from "@/lib/haversine.js";
import { PageContainer } from "@/components/shared/PageContainer.jsx";
import { SectionHeader } from "@/components/shared/SectionHeader.jsx";
import { Skeleton } from "@/components/ui/Skeleton.jsx";
import { ErrorState } from "@/components/ui/ErrorState.jsx";
import { EmptyState } from "@/components/ui/EmptyState.jsx";
import { CinemaLocatorPanel } from "@/features/cinemas/components/CinemaLocatorPanel.jsx";
import { EXPLORE_AREAS } from "@/features/cinemas/areas.js";
import { CinemaOsmMap } from "@/features/cinemas/components/CinemaOsmMap.jsx";

function CinemasPageSkeleton() {
  return (
    <div
      aria-label="Loading cinemas map"
      className="grid lg:grid-cols-[360px_1fr] rounded-panel border border-line bg-surface/60 overflow-hidden"
    >
      <div className="p-6 space-y-5 border-b lg:border-b-0 lg:border-r border-line">
        <div className="space-y-2">
          <Skeleton className="h-6 w-3/4" />
          <Skeleton className="h-4 w-full" />
        </div>
        <Skeleton className="h-11 w-full" />
        <Skeleton className="h-12 w-full" />
        <div className="space-y-2.5 pt-2">
          <Skeleton className="h-4 w-28" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
          <Skeleton className="h-11 w-full" />
        </div>
      </div>
      <Skeleton className="h-[460px] lg:h-[600px] w-full rounded-none" />
    </div>
  );
}

export default function CinemasPage() {
  useDocumentTitle("Cinemas");
  const [searchParams, setSearchParams] = useSearchParams();
  const areaParam = searchParams.get("area");
  const initialArea = useMemo(
    () => EXPLORE_AREAS.find((a) => a.id === areaParam) || null,
    [areaParam]
  );

  const [searchInput, setSearchInput] = useState("");
  const debouncedQuery = useDebounce(searchInput, 200);
  const [activeAreaId, setActiveAreaId] = useState(() => initialArea?.id || null);
  const [showAllList, setShowAllList] = useState(false);
  const [selectedCinemaId, setSelectedCinemaId] = useState(null);
  const [focusArea, setFocusArea] = useState(() =>
    initialArea ? { center: initialArea.center, zoom: initialArea.zoom } : null
  );

  useEffect(() => {
    if (initialArea) {
      setActiveAreaId(initialArea.id);
      setFocusArea({ center: initialArea.center, zoom: initialArea.zoom });
    }
  }, [initialArea]);

  const locationStatus = useLocationStore((s) => s.status);
  const userCoords = useLocationStore((s) => s.coords);
  const locationError = useLocationStore((s) => s.error);
  const requestLocation = useLocationStore((s) => s.requestLocation);

  const {
    data: cinemas,
    loading,
    error,
    reload,
  } = useAsync((signal) => getCinemas({ signal }), []);

  const fuse = useMemo(() => {
    if (!cinemas) return null;
    return new Fuse(cinemas, {
      keys: ["name", "area", "address", "region"],
      threshold: 0.35,
    });
  }, [cinemas]);

  const filteredCinemas = useMemo(() => {
    if (!cinemas) return [];

    let results = cinemas;

    if (debouncedQuery.trim() && fuse) {
      results = fuse.search(debouncedQuery.trim()).map((r) => r.item);
    } else if (activeAreaId) {
      const area = EXPLORE_AREAS.find((a) => a.id === activeAreaId);
      if (area) {
        results = results.filter(area.filter);
      }
    }

    if (locationStatus === "granted" && userCoords) {
      return sortByNearest(results, userCoords);
    }

    return results;
  }, [
    cinemas,
    debouncedQuery,
    fuse,
    activeAreaId,
    locationStatus,
    userCoords,
  ]);

  const selectedCinema = useMemo(() => {
    if (!selectedCinemaId || !cinemas) return null;
    const match =
      filteredCinemas.find((c) => c.id === selectedCinemaId) ||
      cinemas.find((c) => c.id === selectedCinemaId);
    return match || null;
  }, [selectedCinemaId, filteredCinemas, cinemas]);

  const handleSelectArea = useCallback((area) => {
    if (!area) {
      setActiveAreaId(null);
      setFocusArea(null);
      return;
    }
    setActiveAreaId(area.id);
    setSelectedCinemaId(null);
    setFocusArea({ center: area.center, zoom: area.zoom });
  }, []);

  const handleSelectCinema = useCallback((cinema) => {
    setSelectedCinemaId(cinema ? cinema.id : null);
  }, []);

  const handleClearFilters = useCallback(() => {
    setSearchInput("");
    setActiveAreaId(null);
    setShowAllList(false);
    setSelectedCinemaId(null);
    setFocusArea({ center: [12.8797, 121.774], zoom: 6 });
    if (searchParams.has("area")) {
      setSearchParams({}, { replace: true });
    }
  }, [searchParams, setSearchParams]);

  const handleRequestLocation = useCallback(() => {
    requestLocation();
  }, [requestLocation]);

  return (
    <div className="bg-hero-glow min-h-full">
      <PageContainer className="py-8 sm:py-10 space-y-6 sm:space-y-8">
        <SectionHeader
          eyebrow="Find Your Cinema"
          title="A big screen. Closer to you."
          description="Find your nearest SM Cinema and make your next movie a little closer."
          size="hero"
        />

        {loading ? (
          <CinemasPageSkeleton />
        ) : error ? (
          <ErrorState
            title="Unable to load cinemas"
            message={
              error.message ||
              "We couldn't fetch SM Cinema locations right now. Please try again."
            }
            onRetry={reload}
          />
        ) : !cinemas || cinemas.length === 0 ? (
          <EmptyState
            icon={MapPin}
            title="No cinemas available"
            description="There are currently no SM Cinema branches to display."
            action={{ label: "Reload", onClick: reload }}
          />
        ) : (
          <div className="grid lg:grid-cols-[360px_1fr] rounded-panel border border-line bg-surface/60 overflow-hidden shadow-xl">
            <CinemaLocatorPanel
              cinemas={filteredCinemas}
              totalCount={cinemas.length}
              searchInput={searchInput}
              onSearchChange={(val) => {
                setSearchInput(val);
                if (val.trim()) setActiveAreaId(null);
              }}
              activeAreaId={activeAreaId}
              onSelectArea={handleSelectArea}
              showAllList={showAllList}
              onToggleShowAll={setShowAllList}
              selectedCinema={selectedCinema}
              onSelectCinema={handleSelectCinema}
              locationStatus={locationStatus}
              locationError={locationError}
              onRequestLocation={handleRequestLocation}
              onClearFilters={handleClearFilters}
            />

            <CinemaOsmMap
              cinemas={filteredCinemas}
              selectedCinema={selectedCinema}
              onSelectCinema={handleSelectCinema}
              userCoords={locationStatus === "granted" ? userCoords : null}
              focusArea={focusArea}
            />
          </div>
        )}
      </PageContainer>
    </div>
  );
}
