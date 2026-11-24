import React from "react";
import { Film } from "lucide-react";
import { Button } from "./Button.jsx";
import { cn } from "@/lib/cn.js";

/**
 * @param {{
 *   icon?: React.ElementType,
 *   title?: string,
 *   description?: string,
 *   action?: React.ReactNode | { label: string, onClick: () => void },
 *   className?: string
 * }} props
 */
export function EmptyState({
  icon: Icon = Film,
  title = "No results found",
  description = "Try adjusting your search or filters to find what you're looking for.",
  action,
  className,
}) {
  const renderAction = () => {
    if (!action) return null;
    if (React.isValidElement(action)) return action;
    if (typeof action === "object" && action.label && action.onClick) {
      return (
        <Button variant="secondary" size="md" onClick={action.onClick}>
          {action.label}
        </Button>
      );
    }
    return action;
  };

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

      {action && <div className="mt-2">{renderAction()}</div>}
    </div>
  );
}

export default EmptyState;
