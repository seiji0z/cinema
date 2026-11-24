import React from "react";
import { useParams } from "react-router";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";
import { PageContainer } from "@/components/shared/PageContainer.jsx";
import { SectionHeader } from "@/components/shared/SectionHeader.jsx";

export default function MyTicketsPage() {
  useDocumentTitle("My Tickets");
  const params = useParams();

  return (
    <PageContainer className="py-8 space-y-6">
      <SectionHeader
        eyebrow="Purchase History"
        title="My Tickets"
        description="Your saved booking receipts and digital QR e-tickets stored in this browser."
        size="hero"
      />

      <div className="bg-surface border border-line rounded-control p-6">
        <h2 className="text-xl font-bold text-fg">MyTicketsPage Placeholder</h2>
        <p className="text-fg-muted mt-2 text-sm">
          Route parameters: {JSON.stringify(params)}
        </p>
      </div>
    </PageContainer>
  );
}
