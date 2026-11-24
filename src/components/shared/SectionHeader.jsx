import React from "react";
import { cn } from "@/lib/cn.js";

export function SectionHeader({
  eyebrow,
  title,
  description,
  size = "section", // "hero" | "section" | "compact"
  align = "left", // "left" | "center"
  className,
  action,
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-2",
        align === "center" && "items-center text-center",
        className
      )}
    >
      <div className="flex items-center justify-between gap-4 w-full">
        <div>
          {eyebrow && (
            <span className="text-xs font-semibold uppercase tracking-wider text-accent mb-1 block">
              {eyebrow}
            </span>
          )}

          <h2
            className={cn(
              "font-bold text-fg tracking-tight",
              size === "hero" && "text-3xl sm:text-4xl lg:text-5xl tracking-tighter leading-tight",
              size === "section" && "text-2xl sm:text-3xl leading-snug",
              size === "compact" && "text-lg sm:text-xl"
            )}
          >
            {title}
          </h2>
        </div>

        {action && <div className="shrink-0">{action}</div>}
      </div>

      {description && (
        <p
          className={cn(
            "text-fg-muted leading-relaxed",
            size === "hero" ? "text-base sm:text-lg max-w-2xl" : "text-sm sm:text-base max-w-xl"
          )}
        >
          {description}
        </p>
      )}
    </div>
  );
}

export default SectionHeader;
