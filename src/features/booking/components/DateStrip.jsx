import React from "react";
import { cn } from "@/lib/cn.js";

/**
 * 7-day relative date picker strip.
 *
 * @param {{
 *   days: { iso: string, weekday: string, day: number, month: string, isToday: boolean }[],
 *   selectedIso: string,
 *   onSelect: (iso: string) => void,
 *   className?: string,
 * }} props
 */
export function DateStrip({ days, selectedIso, onSelect, className }) {
  return (
    <div
      role="group"
      aria-label="Choose a date"
      className={cn("grid grid-cols-4 sm:grid-cols-7 gap-2.5", className)}
    >
      {days.map((d) => {
        const isSelected = d.iso === selectedIso;
        return (
          <button
            key={d.iso}
            type="button"
            aria-pressed={isSelected}
            aria-label={`${d.weekday}, ${d.month} ${d.day}${d.isToday ? " (Today)" : ""}`}
            onClick={() => onSelect(d.iso)}
            className={cn(
              "min-h-[76px] py-3 px-2 rounded-control border flex flex-col items-center justify-center gap-0.5 transition-colors cursor-pointer",
              "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
              isSelected
                ? "bg-primary/20 border-primary ring-1 ring-primary"
                : "bg-surface border-line hover:bg-surface-2 hover:border-fg-subtle"
            )}
          >
            <span
              className={cn(
                "text-xs font-medium",
                isSelected ? "text-accent" : "text-fg-muted"
              )}
            >
              {d.weekday}
            </span>
            <span className="text-xl font-bold text-fg leading-tight">
              {d.day}
            </span>
          </button>
        );
      })}
    </div>
  );
}

export default DateStrip;
