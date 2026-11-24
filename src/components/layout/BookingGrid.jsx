import React from "react";
import { cn } from "@/lib/cn.js";

/**
 * Standard two-column booking layout grid (main content + sticky summary aside)
 */
export function BookingGrid({ children, aside, className }) {
  return (
    <div className={cn("flex flex-col lg:flex-row gap-8 items-start w-full", className)}>
      {/* Main content column */}
      <div className="flex-1 w-full min-w-0 space-y-6">
        {children}
      </div>

      {/* Sticky summary aside column (~360-400px on desktop) */}
      {aside && (
        <aside className="w-full lg:w-[380px] shrink-0 lg:sticky lg:top-24 space-y-6">
          {aside}
        </aside>
      )}
    </div>
  );
}

export default BookingGrid;
