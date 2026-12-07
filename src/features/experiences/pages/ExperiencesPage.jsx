import React from "react";
import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { Button } from "@/components/ui/Button.jsx";
import { EmptyState } from "@/components/ui/EmptyState.jsx";
import { ErrorState } from "@/components/ui/ErrorState.jsx";
import { PageContainer } from "@/components/shared/PageContainer.jsx";
import { Skeleton } from "@/components/ui/Skeleton.jsx";
import { getExperiences } from "@/api/content.js";
import useAsync from "@/hooks/useAsync.js";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";
import { paths } from "@/routes/paths.js";
import ExperienceSection from "@/features/experiences/components/ExperienceSection.jsx";

function ExperienceSkeleton() {
  return (
    <div className="space-y-12" aria-label="Loading cinema experiences">
      {[0, 1, 2, 3].map((item) => (
        <div
          key={item}
          className="grid gap-7 md:grid-cols-2 md:items-center md:gap-10"
        >
          <Skeleton className="aspect-[1.45/1] w-full" />
          <div className="space-y-4">
            <Skeleton className="h-3 w-36" />
            <Skeleton className="h-10 w-2/3" />
            <Skeleton className="h-5 w-3/4" />
            <Skeleton className="h-20 w-full" />
            <Skeleton className="h-16 w-full" />
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ExperiencesPage() {
  useDocumentTitle("Cinema Experiences");
  const { data: experiences, loading, error, reload } = useAsync(
    (signal) => getExperiences({ signal }),
    []
  );

  return (
    <PageContainer className="pb-12">
      <header className="pt-12 pb-9 sm:pt-16 sm:pb-12">
        <p className="mb-4 text-[11px] font-semibold uppercase tracking-wider text-accent">
          The SM Cinema Experience
        </p>
        <h1 className="max-w-[620px] text-4xl font-bold leading-[1.08] tracking-tight text-fg sm:text-5xl lg:text-6xl">
          Find your kind of big screen
        </h1>
      </header>

      {loading ? (
        <ExperienceSkeleton />
      ) : error ? (
        <ErrorState
          title="Experiences couldn’t load"
          message={error.message}
          onRetry={reload}
        />
      ) : !experiences?.length ? (
        <EmptyState
          title="No experiences available"
          description="Please check back later for cinema formats and locations."
        />
      ) : (
        <>
          <nav
            aria-label="Cinema experience formats"
            className="grid grid-cols-2 border-y border-line sm:grid-cols-4"
          >
            {experiences.map((experience, index) => (
              <a
                key={experience.id}
                href={`#${experience.id}`}
                className="flex min-h-12 items-center gap-3 py-3 pr-2 text-sm font-medium text-fg transition-colors hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
              >
                <span className="text-[10px] font-semibold text-accent">
                  {String(index + 1).padStart(2, "0")}
                </span>
                {experience.name}
              </a>
            ))}
          </nav>

          <div className="space-y-12 py-10 sm:space-y-16 sm:py-12">
            {experiences.map((experience, index) => (
              <ExperienceSection
                key={experience.id}
                experience={experience}
                index={index}
              />
            ))}
          </div>

          <footer className="flex flex-col gap-5 border-t border-line py-7 sm:flex-row sm:items-center sm:justify-between">
            <h2 className="text-xl font-bold text-fg sm:text-2xl">
              Make your next movie an experience.
            </h2>
            <Button
              as={Link}
              to={paths.movies()}
              variant="primary"
              size="md"
              rightIcon={<ArrowRight className="h-4 w-4" aria-hidden="true" />}
            >
              Explore movies
            </Button>
          </footer>
        </>
      )}
    </PageContainer>
  );
}