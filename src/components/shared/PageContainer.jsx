import React from "react";
import { cn } from "@/lib/cn.js";

export function PageContainer({
  className,
  children,
  as: Component = "div",
  ...props
}) {
  return (
    <Component
      className={cn(
        "w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8",
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
}

export default PageContainer;
