import React, { useId } from "react";
import { cn } from "@/lib/cn.js";

export const Input = React.forwardRef(function Input(
  {
    label,
    hint,
    error,
    leftSlot,
    rightSlot,
    id,
    className,
    disabled = false,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("w-full flex flex-col gap-1.5", className)}>
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-fg-muted">
          {label}
        </label>
      )}

      <div
        className={cn(
          "relative flex items-center h-12 w-full rounded-control border bg-surface px-3 transition-colors",
          error
            ? "border-danger focus-within:ring-2 focus-within:ring-danger focus-within:border-danger"
            : "border-line focus-within:ring-2 focus-within:ring-accent focus-within:border-accent",
          disabled && "opacity-50 cursor-not-allowed bg-surface/50"
        )}
      >
        {leftSlot && <div className="shrink-0 mr-2.5 text-fg-muted">{leftSlot}</div>}

        <input
          ref={ref}
          id={inputId}
          disabled={disabled}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className="w-full bg-transparent text-fg text-base placeholder:text-fg-subtle focus:outline-none disabled:cursor-not-allowed"
          {...props}
        />

        {rightSlot && <div className="shrink-0 ml-2.5 text-fg-muted">{rightSlot}</div>}
      </div>

      {error ? (
        <p id={errorId} className="text-sm text-danger font-medium">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="text-sm text-fg-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
});

Input.displayName = "Input";

export const Textarea = React.forwardRef(function Textarea(
  { label, hint, error, id, className, disabled = false, rows = 3, ...props },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const hintId = hint ? `${inputId}-hint` : undefined;
  const errorId = error ? `${inputId}-error` : undefined;
  const describedBy = [errorId, hintId].filter(Boolean).join(" ") || undefined;

  return (
    <div className={cn("w-full flex flex-col gap-1.5", className)}>
      {label && (
        <label htmlFor={inputId} className="text-sm font-medium text-fg-muted">
          {label}
        </label>
      )}

      <div
        className={cn(
          "relative flex w-full rounded-control border bg-surface p-3 transition-colors",
          error
            ? "border-danger focus-within:ring-2 focus-within:ring-danger focus-within:border-danger"
            : "border-line focus-within:ring-2 focus-within:ring-accent focus-within:border-accent",
          disabled && "opacity-50 cursor-not-allowed bg-surface/50"
        )}
      >
        <textarea
          ref={ref}
          id={inputId}
          disabled={disabled}
          rows={rows}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className="w-full bg-transparent text-fg text-base placeholder:text-fg-subtle focus:outline-none disabled:cursor-not-allowed resize-y"
          {...props}
        />
      </div>

      {error ? (
        <p id={errorId} className="text-sm text-danger font-medium">
          {error}
        </p>
      ) : hint ? (
        <p id={hintId} className="text-sm text-fg-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
});

Textarea.displayName = "Textarea";
export default Input;
