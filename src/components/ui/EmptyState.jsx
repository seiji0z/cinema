import React from "react";
import { Film } from "lucide-react";
import { cn } from "@/lib/cn.js";

export function EmptyState({
  icon: Icon = Film,
  title = "No results found",
  description = "Try adjusting your search or filters to find what you're looking for.",
  action,
  className,
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center p-8 md:p-12 text-center rounded-control border border-line bg-surface/50",
        className
      )}
    >
      <div className="w-12 h-12 rounded-full bg-surface-2 border border-line flex items-center justify-center text-accent mb-4">
        <Icon className="w-6 h-6" aria-hidden="true" />
      </div>

      <h3 className="text-lg font-semibold text-fg mb-1.5">{title}</h3>

      {description && (
        <p className="text-sm text-fg-muted max-w-sm mb-6 leading-relaxed">
          {description}
        </p>
      )}

      {action && <div className="mt-2">{action}</div>}
    </div>
  );
}

export default EmptyState;
