import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn.js";

/**
 * Selectable cinema radio card used in Step 1 of booking.
 *
 * @param {{
 *   cinema: import("@/api/types.js").Cinema,
 *   selected: boolean,
 *   onSelect: (cinema: import("@/api/types.js").Cinema) => void,
 * }} props
 */
export function CinemaCard({ cinema, selected, onSelect }) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={() => onSelect(cinema)}
      className={cn(
        "w-full text-left p-5 rounded-control border min-h-[112px] flex items-start justify-between gap-4 transition-colors cursor-pointer",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
        selected
          ? "bg-primary/15 border-primary ring-1 ring-primary"
          : "bg-surface border-line hover:bg-surface-2 hover:border-fg-subtle"
      )}
    >
      <div className="min-w-0 space-y-1">
        <h3 className="text-base font-bold text-fg leading-snug">
          {cinema.name}
        </h3>
        <p className="text-xs font-medium text-accent">{cinema.area}</p>
        <p className="text-xs text-fg-muted leading-relaxed pt-0.5">
          {cinema.address}
        </p>
      </div>

      {/* Radio indicator */}
      <span
        aria-hidden="true"
        className={cn(
          "w-5 h-5 rounded-full border shrink-0 mt-0.5 flex items-center justify-center transition-colors",
          selected
            ? "border-primary bg-primary text-fg"
            : "border-line bg-transparent"
        )}
      >
        {selected && <Check className="w-3 h-3 stroke-[3]" />}
      </span>
    </button>
  );
}

export default CinemaCard;
