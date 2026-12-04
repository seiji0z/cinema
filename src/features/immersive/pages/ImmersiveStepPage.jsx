import React, { Suspense, lazy, useMemo, useState } from "react";
import { useParams, useNavigate, Link } from "react-router";
import { AlertTriangle, ChevronDown, ChevronUp, Grid2x2 } from "lucide-react";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";
import { useAsync } from "@/hooks/useAsync.js";
import { BookingGrid } from "@/components/layout/BookingGrid.jsx";
import { BookingSummary } from "@/components/shared/BookingSummary.jsx";
import { Button } from "@/components/ui/Button.jsx";
import { Skeleton, SeatMapSkeleton } from "@/components/ui/Skeleton.jsx";
import { ErrorState } from "@/components/ui/ErrorState.jsx";
import { useToast } from "@/components/ui/Toast.jsx";
import { getSeatMap } from "@/api/seats.js";
import { useBookingStore } from "@/store/bookingStore.js";
import { useTicketsStore } from "@/store/ticketsStore.js";
import { getHallConfig } from "@/features/immersive/halls/index.js";
import { ImmersiveHud } from "@/features/immersive/ui/ImmersiveHud.jsx";
import { SeatMap } from "@/features/seats/components/SeatMap.jsx";
import { paths } from "@/routes/paths.js";

const TheaterCanvas = lazy(() =>
  import("@/features/immersive/scene/TheaterCanvas.jsx")
);

function detectWebGLSupport() {
  if (typeof window === "undefined" || typeof document === "undefined") {
    return false;
  }
  try {
    const canvas = document.createElement("canvas");
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext("webgl2") || canvas.getContext("webgl"))
    );
  } catch {
    return false;
  }
}

function ImmersiveViewportSkeleton() {
  return (
    <div
      className="w-full h-full relative flex items-center justify-center bg-surface"
      aria-label="Loading 3D seat view"
    >
      <Skeleton className="w-full h-full rounded-none" />
      <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-center px-4">
        <span className="text-sm font-semibold text-fg">
          Preparing 3D theater view…
        </span>
        <span className="text-xs text-fg-muted">
          Building seats, lighting, and screen preview
        </span>
      </div>
    </div>
  );
}

export default function ImmersiveStepPage() {
  const { movieId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const movie = useBookingStore((s) => s.movie);
  const cinema = useBookingStore((s) => s.cinema);
  const date = useBookingStore((s) => s.date);
  const showtime = useBookingStore((s) => s.showtime);
  const seatIds = useBookingStore((s) => s.seatIds);
  const toggleSeat = useBookingStore((s) => s.toggleSeat);
  const clearSeats = useBookingStore((s) => s.clearSeats);

  const bookings = useTicketsStore((s) => s.bookings);

  const [webglAvailable, setWebglAvailable] = useState(() =>
    detectWebGLSupport()
  );
  const [hoveredSeat, setHoveredSeat] = useState(null);
  const [fov, setFov] = useState(55);
  const [resetSignal, setResetSignal] = useState(0);
  const [showQuickMap, setShowQuickMap] = useState(true);

  const reservedSeatIds = useMemo(() => {
    if (!showtime?.id) return [];
    const set = new Set();
    bookings.forEach((b) => {
      if (b.showtime?.id === showtime.id) {
        b.seatIds?.forEach((id) => set.add(id));
      }
    });
    return Array.from(set);
  }, [bookings, showtime?.id]);

  useDocumentTitle(
    movie
      ? `3D Seat Preview · ${movie.title} | SM Cinema`
      : "Immersive Seat View | SM Cinema"
  );

  const {
    data: seatMap,
    loading,
    error,
    reload,
  } = useAsync(
    (signal) => getSeatMap(showtime.id, { reservedSeatIds, signal }),
    [showtime?.id, reservedSeatIds.join(",")],
    { enabled: Boolean(showtime?.id) }
  );

  const hallConfig = useMemo(
    () => getHallConfig(seatMap?.hallType || showtime?.hallType || "regular"),
    [seatMap?.hallType, showtime?.hallType]
  );

  const seatStatuses = useMemo(() => {
    const map = {};
    if (seatMap?.seats) {
      seatMap.seats.forEach((s) => {
        map[s.id] = s.status;
      });
    }
    return map;
  }, [seatMap]);

  function handleToggleSeat(seatId) {
    const result = toggleSeat(seatId);
    if (result && !result.ok && result.reason === "max") {
      toast.info(
        "You can select up to 8 seats per booking.",
        "Seat limit reached"
      );
    }
  }

  const isDefaultPreview = seatIds.length === 0;
  const activeSeatIds = isDefaultPreview
    ? [hallConfig.threeParams?.defaultSeatId || "E6"]
    : seatIds;

  return (
    <BookingGrid
      aside={
        <BookingSummary
          step="seats"
          movie={movie}
          cinema={cinema}
          date={date}
          showtime={showtime}
          seatIds={seatIds}
          showSynopsis={false}
          onClearSeats={clearSeats}
          ctaLabel="Continue to payment"
          ctaDisabled={seatIds.length === 0}
          ctaHelper={
            seatIds.length > 0
              ? "Any booking fees are shown at checkout."
              : "Select at least 1 seat to continue"
          }
          onCtaClick={() => navigate(paths.bookingPayment(movieId))}
        />
      }
    >
      {/* Heading */}
      <div className="space-y-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-accent block">
          Book your movie
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold text-fg tracking-tight">
          Immersive seat view
        </h1>
        <p className="text-sm sm:text-base text-fg-muted">
          Experience the screen angle from your selected seats before you book.
        </p>
      </div>

      {/* Hall info + 2D toggle */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <p className="text-sm text-fg-muted">
          {showtime?.hallName} · {showtime?.formatLabel}
        </p>

        <Button
          as={Link}
          to={paths.bookingSeats(movieId)}
          variant="secondary"
          size="md"
          className="px-4 text-fg hover:text-fg"
          leftIcon={<Grid2x2 className="w-4 h-4 text-accent" aria-hidden="true" />}
        >
          Back to 2D seat map
        </Button>
      </div>

      {/* Error state */}
      {!loading && error && (
        <ErrorState
          title="Unable to load theater seats"
          message={error.message || "Please try reloading the seat view."}
          onRetry={reload}
        />
      )}

      {/* WebGL unavailable fallback */}
      {!error && !webglAvailable && (
        <div className="space-y-6">
          <div
            role="status"
            className="rounded-control border border-warning/40 bg-warning/10 p-4 flex items-start gap-3"
          >
            <AlertTriangle
              className="w-5 h-5 text-warning shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="text-xs space-y-1">
              <p className="text-sm font-semibold text-fg">
                3D view is unavailable on this browser
              </p>
              <p className="text-fg-muted">
                WebGL is disabled or unsupported on your device. You can select
                your seats directly from the 2D seat map below.
              </p>
            </div>
          </div>

          {loading ? (
            <SeatMapSkeleton />
          ) : (
            seatMap && (
              <SeatMap
                layout={seatMap.layout}
                seats={seatMap.seats}
                selectedSeatIds={seatIds}
                onToggleSeat={handleToggleSeat}
              />
            )
          )}
        </div>
      )}

      {/* Lazy-loaded 3D Theater Viewport */}
      {!error && webglAvailable && (
        <div className="space-y-5">
          <div className="relative w-full h-[380px] sm:h-[460px] lg:h-[520px] rounded-panel overflow-hidden border border-line bg-canvas">
            {loading || !seatMap ? (
              <ImmersiveViewportSkeleton />
            ) : (
              <Suspense fallback={<ImmersiveViewportSkeleton />}>
                <TheaterCanvas
                  hallConfig={hallConfig}
                  seatStatuses={seatStatuses}
                  selectedSeatIds={seatIds}
                  hoveredSeatId={hoveredSeat?.id}
                  resetSignal={resetSignal}
                  onHoverSeat={setHoveredSeat}
                  onToggleSeat={handleToggleSeat}
                  onFovChange={setFov}
                  onContextLost={() => setWebglAvailable(false)}
                />

                <ImmersiveHud
                  activeSeatIds={activeSeatIds}
                  isDefaultPreview={isDefaultPreview}
                  hoveredSeat={hoveredSeat}
                  hoveredStatus={
                    hoveredSeat ? seatStatuses[hoveredSeat.id] : null
                  }
                  isHoveredSelected={
                    hoveredSeat ? seatIds.includes(hoveredSeat.id) : false
                  }
                  fov={fov}
                  onResetView={() => setResetSignal((n) => n + 1)}
                />
              </Suspense>
            )}
          </div>

          {/* Collapsible 2D Seat Selector to jump rows/seats effortlessly */}
          {seatMap && (
            <div className="bg-surface border border-line rounded-panel p-4 sm:p-5 space-y-4">
              <button
                type="button"
                aria-expanded={showQuickMap}
                onClick={() => setShowQuickMap((v) => !v)}
                className="w-full flex items-center justify-between gap-4 text-left cursor-pointer rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <div>
                  <h2 className="text-sm font-bold text-fg">
                    Quick seat selector
                  </h2>
                  <p className="text-xs text-fg-muted">
                    Select any row or seat below to move your camera view
                    immediately
                  </p>
                </div>
                {showQuickMap ? (
                  <ChevronUp className="w-4 h-4 text-fg-muted shrink-0" />
                ) : (
                  <ChevronDown className="w-4 h-4 text-fg-muted shrink-0" />
                )}
              </button>

              {showQuickMap && (
                <div className="pt-2 border-t border-line">
                  <SeatMap
                    layout={seatMap.layout}
                    seats={seatMap.seats}
                    selectedSeatIds={seatIds}
                    onToggleSeat={handleToggleSeat}
                  />
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </BookingGrid>
  );
}
