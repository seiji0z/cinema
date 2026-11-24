import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";
import { Button } from "./Button.jsx";
import { cn } from "@/lib/cn.js";

export function ErrorState({
  title = "Something went wrong",
  message = "We couldn't load the requested information. Please try again.",
  onRetry,
  className,
}) {
  return (
    <div
      role="alert"
      className={cn(
        "flex flex-col items-center justify-center p-8 md:p-12 text-center rounded-control border border-danger/30 bg-surface/50",
        className
      )}
    >
      <div className="w-12 h-12 rounded-full bg-danger/10 border border-danger/30 flex items-center justify-center text-danger mb-4">
        <AlertTriangle className="w-6 h-6" aria-hidden="true" />
      </div>

      <h3 className="text-lg font-semibold text-fg mb-1.5">{title}</h3>

      <p className="text-sm text-fg-muted max-w-sm mb-6 leading-relaxed">
        {message}
      </p>

      {onRetry && (
        <Button
          variant="secondary"
          size="md"
          leftIcon={<RefreshCw className="w-4 h-4" />}
          onClick={onRetry}
        >
          Try again
        </Button>
      )}
    </div>
  );
}

export default ErrorState;
