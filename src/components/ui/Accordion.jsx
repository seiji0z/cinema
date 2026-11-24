import React, { useState, useId } from "react";
import { Plus, Minus } from "lucide-react";
import { cn } from "@/lib/cn.js";

export function Accordion({
  items = [],
  allowMultiple = false,
  defaultOpenIds = [],
  className,
}) {
  const [openIds, setOpenIds] = useState(
    Array.isArray(defaultOpenIds) ? defaultOpenIds : [defaultOpenIds].filter(Boolean)
  );

  const toggleItem = (id) => {
    setOpenIds((prev) => {
      const isOpen = prev.includes(id);
      if (allowMultiple) {
        return isOpen ? prev.filter((item) => item !== id) : [...prev, id];
      }
      return isOpen ? [] : [id];
    });
  };

  return (
    <div className={cn("divide-y divide-line border-y border-line", className)}>
      {items.map((item) => (
        <AccordionRow
          key={item.id}
          item={item}
          isOpen={openIds.includes(item.id)}
          onToggle={() => toggleItem(item.id)}
        />
      ))}
    </div>
  );
}

function AccordionRow({ item, isOpen, onToggle }) {
  const generatedId = useId();
  const triggerId = `accordion-trigger-${item.id || generatedId}`;
  const contentId = `accordion-content-${item.id || generatedId}`;

  return (
    <div className="py-2">
      <button
        id={triggerId}
        type="button"
        aria-expanded={isOpen}
        aria-controls={contentId}
        onClick={onToggle}
        className={cn(
          "w-full flex items-center justify-between py-3 px-2 text-left text-sm md:text-base font-semibold text-fg cursor-pointer rounded-control transition-colors",
          "hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        )}
      >
        <span>{item.title}</span>
        <span
          className="ml-4 shrink-0 text-accent flex items-center justify-center w-6 h-6 rounded-control bg-surface border border-line"
          aria-hidden="true"
        >
          {isOpen ? <Minus className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
        </span>
      </button>

      <div
        id={contentId}
        role="region"
        aria-labelledby={triggerId}
        className={cn(
          "grid transition-all duration-200 ease-in-out px-2",
          isOpen ? "grid-rows-[1fr] opacity-100 pb-3 pt-1" : "grid-rows-[0fr] opacity-0"
        )}
      >
        <div className="overflow-hidden text-sm text-fg-muted leading-relaxed">
          {item.content}
        </div>
      </div>
    </div>
  );
}

export default Accordion;
