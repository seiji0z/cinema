import React, { useId } from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/cn.js";

export const Checkbox = React.forwardRef(function Checkbox(
  {
    id,
    checked,
    defaultChecked,
    onChange,
    disabled = false,
    className,
    children,
    ...props
  },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;

  return (
    <label
      htmlFor={inputId}
      className={cn(
        "inline-flex items-start gap-2.5 cursor-pointer select-none text-sm text-fg group",
        disabled && "opacity-50 cursor-not-allowed pointer-events-none",
        className
      )}
    >
      <div className="relative flex items-center justify-center shrink-0 mt-0.5">
        <input
          ref={ref}
          id={inputId}
          type="checkbox"
          checked={checked}
          defaultChecked={defaultChecked}
          onChange={onChange}
          disabled={disabled}
          className="peer sr-only"
          {...props}
        />
        <div
          className={cn(
            "w-5 h-5 rounded-control border border-line bg-surface flex items-center justify-center transition-colors",
            "group-hover:border-fg-subtle",
            "peer-checked:bg-primary peer-checked:border-primary peer-checked:[&_svg]:opacity-100",
            "peer-focus-visible:ring-2 peer-focus-visible:ring-accent peer-focus-visible:ring-offset-2 peer-focus-visible:ring-offset-canvas"
          )}
        >
          <Check
            className="w-3.5 h-3.5 text-fg stroke-[3] opacity-0 transition-opacity"
            aria-hidden="true"
          />
        </div>
      </div>
      {children && <span className="text-sm leading-tight text-fg-muted group-hover:text-fg">{children}</span>}
    </label>
  );
});

Checkbox.displayName = "Checkbox";
export default Checkbox;
