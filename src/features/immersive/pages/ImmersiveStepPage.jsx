import React from "react";
import { useParams, Link } from "react-router";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";
import { BookingGrid } from "@/components/layout/BookingGrid.jsx";
import { SummarySkeleton } from "@/components/ui/Skeleton.jsx";
import { Button } from "@/components/ui/Button.jsx";
import { paths } from "@/routes/paths.js";

export default function ImmersiveStepPage() {
  useDocumentTitle("Immersive Seat View");
  const params = useParams();
  const movieId = params.movieId || "mock-movie";

  return (
    <BookingGrid
      aside={
        <div className="space-y-4">
          <SummarySkeleton />
          <Button
            as={Link}
            to={paths.bookingSeats(movieId)}
            variant="secondary"
            size="md"
            fullWidth
          >
            Back to 2D Seat Map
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
      }
    >
      <div className="bg-surface border border-line rounded-control p-6 space-y-4">
        <h1 className="text-2xl font-bold text-fg">ImmersiveStepPage</h1>
        <p className="text-fg-muted text-sm">
          Route parameters: {JSON.stringify(params)}
        </p>
        <p className="text-xs text-fg-subtle">
          3D Immersive seat view layout test placeholder.
        </p>
      </div>
    </BookingGrid>
  );
}
