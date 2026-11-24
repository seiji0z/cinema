import React from "react";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/cn.js";

const VARIANTS = {
  primary: "bg-primary text-fg hover:bg-primary-hover active:opacity-90 shadow-sm",
  secondary: "bg-transparent border border-line text-accent hover:bg-surface active:bg-surface-2",
  ghost: "bg-transparent text-fg hover:bg-surface active:bg-surface-2",
  link: "bg-transparent text-accent hover:underline p-0 h-auto inline-flex items-center",
};

const SIZES = {
  sm: "h-9 px-3 text-xs gap-1.5",
  md: "h-11 px-4 text-sm gap-2 min-h-[44px] min-w-[44px]",
  lg: "h-[52px] px-6 text-base font-semibold gap-2.5",
};

export const Button = React.forwardRef(function Button(
  {
    variant = "primary",
    size = "md",
    loading = false,
    fullWidth = false,
    leftIcon: LeftIcon,
    rightIcon: RightIcon,
    as: Component = "button",
    disabled = false,
    className,
    children,
    type = "button",
    ...props
  },
  ref
) {
  const isButton = Component === "button";
  const isDisabled = disabled || loading;

  return (
    <Component
      ref={ref}
      type={isButton ? type : undefined}
      disabled={isButton ? isDisabled : undefined}
      aria-disabled={isDisabled ? true : undefined}
      aria-busy={loading ? "true" : undefined}
      className={cn(
        "inline-flex items-center justify-center font-medium rounded-control select-none cursor-pointer transition-colors",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
        VARIANTS[variant] || VARIANTS.primary,
        variant !== "link" && (SIZES[size] || SIZES.md),
        fullWidth && "w-full",
        isDisabled && "opacity-50 cursor-not-allowed pointer-events-none",
        className
      )}
      {...props}
    >
      {loading ? (
        <Loader2 className="w-4 h-4 animate-spin text-current shrink-0" aria-hidden="true" />
      ) : (
        LeftIcon && <span className="shrink-0">{LeftIcon}</span>
      )}
      {children}
      {!loading && RightIcon && <span className="shrink-0">{RightIcon}</span>}
    </Component>
  );
});

Button.displayName = "Button";
export default Button;
