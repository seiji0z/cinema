import React from "react";
import { useParams } from "react-router";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";
import { PageContainer } from "@/components/shared/PageContainer.jsx";
import { SectionHeader } from "@/components/shared/SectionHeader.jsx";

export default function CinemasPage() {
  useDocumentTitle("Cinemas");
  const params = useParams();

  return (
    <PageContainer className="py-8 space-y-6">
      <SectionHeader
        eyebrow="Find Your Nearest Screen"
        title="Cinemas"
        description="Locate SM Cinema branches across the Philippines with interactive map and showtimes."
        size="hero"
      />

      <div className="bg-surface border border-line rounded-control p-6">
        <h2 className="text-xl font-bold text-fg">CinemasPage Placeholder</h2>
        <p className="text-fg-muted mt-2 text-sm">
          Route parameters: {JSON.stringify(params)}
        </p>
      </div>
    </PageContainer>
  );
}
