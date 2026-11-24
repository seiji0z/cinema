import React from "react";
import { Link } from "react-router";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn.js";

const STEPS = [
  { step: 1, title: "Cinema" },
  { step: 2, title: "Showtime" },
  { step: 3, title: "Seats" },
  { step: 4, title: "Payment" },
];

export function Stepper({ current = 1, allComplete = false, hrefs = {}, className }) {
  const currentStep = STEPS.find((s) => s.step === current) || STEPS[0];
  const progressPercent = allComplete ? 100 : Math.round((current / STEPS.length) * 100);

  return (
    <nav aria-label="Booking progress" className={cn("w-full py-4", className)}>
      {/* Mobile: compact "Step 2 of 4: Showtime" + progress bar */}
      <div className="md:hidden space-y-2">
        <div className="flex items-center justify-between text-xs">
          <span className="font-semibold text-fg">
            {allComplete ? (
              <span className="text-success font-bold">Booking Complete</span>
            ) : (
              `Step ${current} of ${STEPS.length}: ${currentStep.title}`
            )}
          </span>
          <span className="text-fg-subtle">{progressPercent}%</span>
        </div>
        <div className="w-full bg-surface-2 h-1.5 rounded-full overflow-hidden">
          <div
            className="bg-primary h-full transition-all duration-300 rounded-full"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      {/* Desktop: 4 steps with connectors */}
      <ol className="hidden md:flex items-center justify-between w-full max-w-2xl mx-auto">
        {STEPS.map((s, index) => {
          const isComplete = allComplete || s.step < current;
          const isCurrent = !allComplete && s.step === current;
          const isUpcoming = !allComplete && s.step > current;
          const href = hrefs[s.step];
          const canLink = isComplete && href;

          const StepContent = (
            <div className="flex items-center gap-3 group">
              {/* Step indicator circle */}
              <div
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-colors shrink-0",
                  isComplete && "bg-accent/20 border border-accent text-accent",
                  isCurrent && "bg-primary text-fg ring-4 ring-primary/20",
                  isUpcoming && "border border-line bg-surface text-fg-muted"
                )}
              >
                {isComplete ? (
                  <Check className="w-4 h-4 stroke-[3]" aria-hidden="true" />
                ) : (
                  s.step
                )}
              </div>

              {/* Step title label */}
              <span
                className={cn(
                  "text-sm font-medium transition-colors select-none",
                  isComplete && "text-fg-muted group-hover:text-fg",
                  isCurrent && "text-fg font-semibold",
                  isUpcoming && "text-fg-subtle"
                )}
              >
                {s.title}
              </span>
            </div>
          );

          return (
            <li
              key={s.step}
              className="flex items-center flex-1 last:flex-initial"
              aria-current={isCurrent ? "step" : undefined}
            >
              {canLink ? (
                <Link
                  to={href}
                  className="rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
                >
                  {StepContent}
                </Link>
              ) : (
                StepContent
              )}

              {/* Connector line between steps */}
              {index < STEPS.length - 1 && (
                <div
                  className={cn(
                    "flex-1 h-0.5 mx-4 transition-colors",
                    isComplete ? "bg-accent/40" : "bg-line"
                  )}
                  aria-hidden="true"
                />
              )}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export default Stepper;
