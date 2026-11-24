import React from "react";
import { useParams } from "react-router";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";
import { PageContainer } from "@/components/shared/PageContainer.jsx";
import { SectionHeader } from "@/components/shared/SectionHeader.jsx";

export default function CinemaDetailPage() {
  useDocumentTitle("Cinema Details");
  const params = useParams();

  return (
    <PageContainer className="py-8 space-y-6">
      <SectionHeader
        eyebrow="Branch Details & Showtimes"
        title="Cinema Details"
        description="View available cinema formats, screens, and 7-day schedule."
        size="hero"
      />

      <div className="bg-surface border border-line rounded-control p-6">
        <h2 className="text-xl font-bold text-fg">CinemaDetailPage Placeholder</h2>
        <p className="text-fg-muted mt-2 text-sm">
          Route parameters: {JSON.stringify(params)}
        </p>
      </div>
    </PageContainer>
  );
}
