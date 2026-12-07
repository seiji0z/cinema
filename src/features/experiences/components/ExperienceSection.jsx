import React, { useState } from "react";
import { Camera } from "lucide-react";

function ExperienceImage({ experience }) {
  const [failed, setFailed] = useState(false);

  return (
    <div className="relative aspect-[1.45/1] overflow-hidden rounded-control border border-line bg-surface-2">
      {!failed && experience.imageUrl ? (
        <img
          src={experience.imageUrl}
          alt={`${experience.name} cinema auditorium`}
          className="h-full w-full object-cover"
          loading="lazy"
          onError={() => setFailed(true)}
        />
      ) : (
        <div className="flex h-full flex-col items-center justify-center gap-3 bg-[linear-gradient(135deg,var(--color-surface),var(--color-surface-2))] text-fg-subtle">
          <span className="flex h-12 w-12 items-center justify-center rounded-full border border-line bg-canvas/60">
            <Camera className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="text-xs font-medium">{experience.name} photo</span>
        </div>
      )}
    </div>
  );
}

export default function ExperienceSection({ experience, index }) {
  const reverse = index % 2 === 1;
  const cinemas = experience.cinemaNames || [];

  return (
    <section
      id={experience.id}
      className="scroll-mt-24 grid gap-6 md:grid-cols-2 md:items-center md:gap-10 lg:gap-12"
    >
      <div className={reverse ? "md:order-2" : "md:order-1"}>
        <ExperienceImage experience={experience} />
      </div>

      <div className={reverse ? "md:order-1" : "md:order-2"}>
        <p className="text-[10px] font-semibold uppercase tracking-wider text-accent">
          {experience.eyebrow}
        </p>
        <h2 className="mt-3 text-3xl font-bold leading-tight tracking-tight text-fg sm:text-4xl">
          {experience.name}
        </h2>
        <p className="mt-3 text-base font-medium text-fg sm:text-lg">
          {experience.tagline}
        </p>
        <p className="mt-3 max-w-xl text-sm leading-relaxed text-fg-muted">
          {experience.description}
        </p>

        {experience.featureTags?.length > 0 && (
          <p className="mt-4 text-[9px] font-medium uppercase leading-relaxed tracking-wide text-fg-subtle">
            {experience.featureTags.join("  /  ")}
          </p>
        )}

        <div className="mt-5 border-t border-line pt-4">
          <p className="mb-2 text-[10px] font-semibold uppercase tracking-wider text-accent">
            Available at
          </p>
          <p className="text-xs leading-relaxed text-fg-muted">
            {cinemas.length > 0
              ? cinemas.slice(0, 7).join(" · ")
              : "Availability varies by location."}
            {cinemas.length > 7 ? " · More participating branches" : ""}
          </p>
        </div>
      </div>
    </section>
  );
}