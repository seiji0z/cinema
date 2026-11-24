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
        "w-full max-w-[1640px] mx-auto px-4 sm:px-6 md:px-8 lg:px-12",
        className
      )}
      {...props}
    >
      {children}
    </Component>
  );
}

export default PageContainer;
