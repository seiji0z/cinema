import React from "react";
import { useParams } from "react-router";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";
import { PageContainer } from "@/components/shared/PageContainer.jsx";
import { SectionHeader } from "@/components/shared/SectionHeader.jsx";

export default function FaqsPage() {
  useDocumentTitle("FAQs");
  const params = useParams();

  return (
    <PageContainer className="py-8 space-y-6">
      <SectionHeader
        eyebrow="Help & Support"
        title="Frequently Asked Questions"
        description="Answers to common questions regarding bookings, tickets, and safety policies."
        size="hero"
      />

      <div className="bg-surface border border-line rounded-control p-6">
        <h2 className="text-xl font-bold text-fg">FaqsPage Placeholder</h2>
        <p className="text-fg-muted mt-2 text-sm">
          Route parameters: {JSON.stringify(params)}
        </p>
      </div>
    </PageContainer>
  );
}
