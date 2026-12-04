import React, { useState } from "react";
import { Tag, X } from "lucide-react";
import { Input } from "@/components/ui/Input.jsx";
import { Button } from "@/components/ui/Button.jsx";
import { validatePromo } from "@/api/promos.js";

/**
 * Promo code entry and discount status panel.
 *
 * @param {{
 *   appliedPromo: import("@/api/types.js").Promo | null,
 *   onApply: (promo: import("@/api/types.js").Promo) => void,
 *   onRemove: () => void,
 * }} props
 */
export function PromoCodeBox({ appliedPromo, onApply, onRemove }) {
  const [codeInput, setCodeInput] = useState("");
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState("");

  async function handleApply(e) {
    e.preventDefault();
    const trimmed = codeInput.trim();
    if (!trimmed) {
      setError("Enter a promo code to apply.");
      return;
    }

    setChecking(true);
    setError("");
    try {
      const promo = await validatePromo(trimmed);
      onApply(promo);
      setCodeInput("");
    } catch (err) {
      setError(err.message || "That promo code isn't valid.");
    } finally {
      setChecking(false);
    }
  }

  return (
    <section className="bg-surface border border-line rounded-panel p-6 space-y-4">
      <h2 className="text-base font-bold text-fg">Promo code</h2>

      {appliedPromo ? (
        <div className="flex items-center justify-between gap-3 p-3.5 rounded-control border border-success/40 bg-success/10">
          <div className="flex items-center gap-2.5 min-w-0">
            <Tag className="w-4 h-4 text-success shrink-0" aria-hidden="true" />
            <div className="min-w-0">
              <p className="text-sm font-semibold text-fg">
                {appliedPromo.code}
              </p>
              <p className="text-xs text-fg-muted truncate">
                {appliedPromo.description}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove promo code ${appliedPromo.code}`}
            className="inline-flex items-center gap-1 text-xs font-medium text-fg-muted hover:text-fg px-2 py-1.5 rounded-control cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Remove</span>
          </button>
        </div>
      ) : (
        <form onSubmit={handleApply} className="space-y-2">
          <div className="flex items-start gap-3">
            <div className="flex-1 min-w-0">
              <Input
                id="promo-code"
                aria-label="Promo code"
                placeholder="Enter promo code"
                value={codeInput}
                error={error}
                hint="Demo codes: MOVIENIGHT (10% off) · STUDENT (₱50 off)"
                onChange={(e) => {
                  setCodeInput(e.target.value.toUpperCase());
                  if (error) setError("");
                }}
              />
            </div>

            <Button
              type="submit"
              variant="secondary"
              size="md"
              loading={checking}
              className="h-12 px-6 bg-surface-2 text-fg hover:text-fg shrink-0"
            >
              Apply
            </Button>
          </div>
        </form>
      )}
    </section>
  );
}

export default PromoCodeBox;
