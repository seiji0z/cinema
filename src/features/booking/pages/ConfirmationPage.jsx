import React from "react";
import { useParams, Link } from "react-router";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";
import { Stepper } from "@/components/layout/Stepper.jsx";
import { PageContainer } from "@/components/shared/PageContainer.jsx";
import { Button } from "@/components/ui/Button.jsx";

export default function ConfirmationPage() {
  useDocumentTitle("Booking Confirmed");
  const params = useParams();

  return (
    <PageContainer className="py-8 space-y-8 max-w-3xl">
      <Stepper current={4} allComplete />

      <div className="bg-surface border border-line rounded-control p-6 sm:p-8 space-y-4 text-center">
        <h1 className="text-2xl font-bold text-fg">ConfirmationPage</h1>
        <p className="text-fg-muted text-sm">
          Booking Reference: <span className="font-mono text-accent font-bold">{params.reference}</span>
        </p>
        <p className="text-xs text-fg-subtle">
          E-Ticket & QR code presentation placeholder.
        </p>

        <div className="pt-4 flex justify-center gap-3">
          <Button as={Link} to="/movies" variant="secondary" size="md">
            Browse More Movies
          </Button>
          <Button as={Link} to="/tickets" variant="primary" size="md">
            View My Tickets
          </Button>
        </div>
      </div>
    </PageContainer>
  );
}
