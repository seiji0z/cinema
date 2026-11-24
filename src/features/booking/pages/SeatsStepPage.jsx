import React from "react";
import { useParams, Link } from "react-router";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";
import { BookingGrid } from "@/components/layout/BookingGrid.jsx";
import { SummarySkeleton } from "@/components/ui/Skeleton.jsx";
import { Button } from "@/components/ui/Button.jsx";
import { paths } from "@/routes/paths.js";

export default function SeatsStepPage() {
  useDocumentTitle("Select Seats");
  const params = useParams();
  const movieId = params.movieId || "mock-movie";

  return (
    <BookingGrid
      aside={
        <div className="space-y-4">
          <SummarySkeleton />
          <div className="flex flex-col gap-2">
            <Button
              as={Link}
              to={paths.bookingImmersive(movieId)}
              variant="secondary"
              size="md"
              fullWidth
            >
              Preview in 3D Immersive View
            </Button>
            <Button
              as={Link}
              to={paths.bookingPayment(movieId)}
              variant="primary"
              size="lg"
              fullWidth
            >
              Continue to Payment
            </Button>
          </div>
        </div>
      }
    >
      <div className="bg-surface border border-line rounded-control p-6 space-y-4">
        <h1 className="text-2xl font-bold text-fg">SeatsStepPage</h1>
        <p className="text-fg-muted text-sm">
          Route parameters: {JSON.stringify(params)}
        </p>
        <p className="text-xs text-fg-subtle">
          Step 3: 2D Seat Selection layout test placeholder.
        </p>
      </div>
    </BookingGrid>
  );
}
