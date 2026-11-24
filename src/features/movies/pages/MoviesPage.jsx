import React from "react";
import { useParams } from "react-router";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";
import { PageContainer } from "@/components/shared/PageContainer.jsx";
import { SectionHeader } from "@/components/shared/SectionHeader.jsx";

export default function MoviesPage() {
  useDocumentTitle("Movies");
  const params = useParams();

  return (
    <PageContainer className="py-8 space-y-6">
      <SectionHeader
        eyebrow="Now Showing & Coming Soon"
        title="Movies"
        description="Explore the latest blockbuster releases and book your favorite seats."
        size="hero"
      />

      <div className="bg-surface border border-line rounded-control p-6">
        <h2 className="text-xl font-bold text-fg">MoviesPage Placeholder</h2>
        <p className="text-fg-muted mt-2 text-sm">
          Route parameters: {JSON.stringify(params)}
        </p>
      </div>
    </PageContainer>
  );
}
