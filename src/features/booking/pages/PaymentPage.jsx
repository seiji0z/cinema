import React from "react";
import { useParams, Link } from "react-router";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";
import { BookingGrid } from "@/components/layout/BookingGrid.jsx";
import { SummarySkeleton } from "@/components/ui/Skeleton.jsx";
import { Button } from "@/components/ui/Button.jsx";
import { paths } from "@/routes/paths.js";

export default function PaymentPage() {
  useDocumentTitle("Payment");
  const params = useParams();

  return (
    <BookingGrid
      aside={
        <div className="space-y-4">
          <SummarySkeleton />
          <Button
            as={Link}
            to={paths.confirmation("SMC-DEMO99")}
            variant="primary"
            size="lg"
            fullWidth
          >
            Complete Mock Payment
          </Button>
        </div>
      }
    >
      <div className="bg-surface border border-line rounded-control p-6 space-y-4">
        <h1 className="text-2xl font-bold text-fg">PaymentPage</h1>
        <p className="text-fg-muted text-sm">
          Route parameters: {JSON.stringify(params)}
        </p>
        <p className="text-xs text-fg-subtle">
          Step 4: Payment layout test placeholder.
        </p>
      </div>
    </BookingGrid>
  );
}
