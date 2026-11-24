import React from "react";
import { cn } from "@/lib/cn.js";

const VARIANTS = {
  rating:
    "border border-line bg-surface-2 text-fg font-mono font-bold text-xs px-2 py-0.5 rounded-control tracking-wider",
  status:
    "bg-surface border border-accent/40 text-accent font-medium text-xs px-2.5 py-0.5 rounded-full",
  "seats-left":
    "bg-warning/15 border border-warning/40 text-warning font-medium text-xs px-2.5 py-0.5 rounded-full",
  available:
    "bg-success/15 border border-success/40 text-success font-medium text-xs px-2.5 py-0.5 rounded-full",
};

export function Badge({ variant = "status", className, children, ...props }) {
  return (
    <span
      className={cn(
        "inline-flex items-center justify-center select-none leading-none",
        VARIANTS[variant] || VARIANTS.status,
        className
      )}
      {...props}
    >
      {children}
    </span>
  );
}

export default Badge;
