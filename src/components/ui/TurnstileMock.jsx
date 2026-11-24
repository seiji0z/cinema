import React, { useState } from "react";
import { Loader2, Check } from "lucide-react";
import { cn } from "@/lib/cn.js";

export function TurnstileMock({ onVerify, error, className }) {
  const [status, setStatus] = useState("idle"); // "idle" | "verifying" | "verified"

  const handleClick = () => {
    if (status !== "idle") return;
    setStatus("verifying");
    setTimeout(() => {
      setStatus("verified");
      if (onVerify) onVerify(true);
    }, 800);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      handleClick();
    }
  };

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <div
        className={cn(
          "w-full max-w-[340px] h-[74px] p-3 rounded-control border bg-surface flex items-center justify-between select-none shadow-sm transition-colors",
          error ? "border-danger" : "border-line"
        )}
      >
        {/* Left: Checkbox & Label */}
        <div className="flex items-center gap-3">
          <div
            role="checkbox"
            tabIndex={0}
            aria-checked={status === "verified"}
            aria-label="Verify you are human"
            onClick={handleClick}
            onKeyDown={handleKeyDown}
            className={cn(
              "w-7 h-7 rounded-sm border flex items-center justify-center cursor-pointer transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent",
              status === "verified"
                ? "bg-success/20 border-success text-success"
                : "border-line bg-surface-2 hover:border-fg-subtle"
            )}
          >
            {status === "verifying" && (
              <Loader2 className="w-4 h-4 animate-spin text-accent" />
            )}
            {status === "verified" && (
              <Check className="w-4 h-4 text-success stroke-[3]" />
            )}
          </div>
          <span className="text-xs text-fg font-medium">Verify you are human</span>
        </div>

        {/* Right: Cloudflare Logo mark & terms */}
        <div className="flex flex-col items-end justify-center gap-0.5 text-right pl-2">
          <div className="flex items-center gap-1">
            <svg
              className="w-7 h-5 text-fg-subtle"
              viewBox="0 0 64 40"
              fill="currentColor"
              aria-label="Cloudflare logo"
            >
              <path d="M47.2 16.5C45.9 8.2 38.8 2 30.2 2c-7.3 0-13.6 4.5-16 11-5.6.6-9.9 5.3-9.9 11 0 6.2 5 11.2 11.2 11.2h32.2c5.9 0 10.7-4.8 10.7-10.7 0-4.8-3.2-8.9-7.7-10.2l-3.5-.8z" />
            </svg>
            <span className="text-[10px] font-bold tracking-tight text-fg-subtle">
              CLOUDFLARE
            </span>
          </div>
          <div className="text-[9px] text-fg-subtle hover:text-fg-muted">
            <span>Privacy</span> · <span>Terms</span>
          </div>
        </div>
      </div>

      {error && <span className="text-xs text-danger font-medium">{error}</span>}
    </div>
  );
}

export default TurnstileMock;
