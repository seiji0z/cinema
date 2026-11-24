import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn.js";

export const Chip = React.forwardRef(function Chip(
  {
    selected = false,
    onClick,
    disabled = false,
    className,
    children,
    as: Component = "button",
    ...props
  },
  ref
) {
  const isButton = Component === "button";

  return (
    <Component
      ref={ref}
      type={isButton ? "button" : undefined}
      onClick={onClick}
      disabled={isButton ? disabled : undefined}
      aria-pressed={selected}
      className={cn(
        "inline-flex items-center justify-center min-h-[40px] px-4 py-2 rounded-full text-xs font-medium cursor-pointer select-none transition-colors border",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
        selected
          ? "bg-primary border-primary text-fg shadow-sm"
          : "bg-surface border-line text-fg-muted hover:text-fg hover:border-fg-subtle active:bg-surface-2",
        disabled && "opacity-50 cursor-not-allowed pointer-events-none",
        className
      )}
      {...props}
    >
      {selected && (
        <Check className="w-3.5 h-3.5 mr-1.5 stroke-[2.5] text-fg shrink-0" aria-hidden="true" />
      )}
      {children}
    </Component>
  );
});

Chip.displayName = "Chip";

export function ChipGroup({ "aria-label": ariaLabel, className, children, ...props }) {
  return (
    <div
      role="group"
      aria-label={ariaLabel}
      className={cn("flex flex-wrap items-center gap-2", className)}
      {...props}
    >
      {children}
    </div>
  );
}

export default Chip;
