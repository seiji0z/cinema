import React from "react";
import { Wallet } from "lucide-react";
import { cn } from "@/lib/cn.js";
import { Input } from "@/components/ui/Input.jsx";
import { Checkbox } from "@/components/ui/Checkbox.jsx";
import {
  formatCardNumber,
  formatExpiryInput,
  detectCardBrand,
} from "@/lib/validators.js";
import { formatPeso } from "@/lib/formatters.js";

const PAYMENT_METHODS = [
  { id: "card", label: "Credit or debit card" },
  { id: "gcash", label: "GCash" },
  { id: "maya", label: "Maya" },
];

/**
 * Payment method selector and card / e-wallet form section.
 */
export function PaymentMethodForm({
  method,
  onMethodChange,
  cardValues,
  onCardChange,
  errors,
  totalAmount,
}) {
  const brand = detectCardBrand(cardValues.cardNumber);

  return (
    <section className="bg-surface border border-line rounded-panel p-6 space-y-5">
      <h2 className="text-base font-bold text-fg">Payment method</h2>

      {/* Method radio pills */}
      <div
        role="radiogroup"
        aria-label="Choose a payment method"
        className="grid grid-cols-1 sm:grid-cols-3 gap-3"
      >
        {PAYMENT_METHODS.map((item) => {
          const isSelected = method === item.id;
          return (
            <button
              key={item.id}
              type="button"
              role="radio"
              aria-checked={isSelected}
              onClick={() => onMethodChange(item.id)}
              className={cn(
                "min-h-[48px] px-4 py-3 rounded-control border flex items-center gap-3 text-left text-sm font-medium transition-colors cursor-pointer",
                "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-canvas",
                isSelected
                  ? "bg-primary/15 border-primary text-fg ring-1 ring-primary"
                  : "bg-canvas/40 border-line text-fg-muted hover:bg-surface-2 hover:text-fg"
              )}
            >
              <span
                aria-hidden="true"
                className={cn(
                  "w-4 h-4 rounded-full border flex items-center justify-center shrink-0 transition-colors",
                  isSelected
                    ? "border-primary bg-primary"
                    : "border-line bg-transparent"
                )}
              >
                {isSelected && (
                  <span className="w-1.5 h-1.5 rounded-full bg-fg" />
                )}
              </span>
              <span className="truncate">{item.label}</span>
            </button>
          );
        })}
      </div>

      {/* Card inputs */}
      {method === "card" ? (
        <div className="space-y-4">
          <Input
            id="card-number"
            label="CARD NUMBER"
            inputMode="numeric"
            autoComplete="cc-number"
            placeholder="0000 0000 0000 0000"
            value={cardValues.cardNumber}
            error={errors.cardNumber}
            hint="Test cards: 4242 4242 4242 4242 (succeeds) · 4000 0000 0000 0002 (declined)"
            onChange={(e) =>
              onCardChange("cardNumber", formatCardNumber(e.target.value))
            }
            rightSlot={
              <div className="flex items-center gap-1.5 select-none">
                <span
                  className={cn(
                    "px-1.5 py-0.5 rounded text-[10px] font-bold tracking-wider border",
                    brand === "visa"
                      ? "bg-primary/20 border-primary text-accent"
                      : "bg-surface-2 border-line text-fg-muted"
                  )}
                >
                  VISA
                </span>
                <span
                  className={cn(
                    "px-1.5 py-0.5 rounded text-[10px] font-bold tracking-wider border",
                    brand === "mastercard"
                      ? "bg-warning/20 border-warning text-warning"
                      : "bg-surface-2 border-line text-fg-muted"
                  )}
                >
                  MC
                </span>
              </div>
            }
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Input
              id="card-expiry"
              label="EXPIRY DATE"
              inputMode="numeric"
              autoComplete="cc-exp"
              placeholder="MM / YY"
              maxLength={5}
              value={cardValues.expiry}
              error={errors.expiry}
              onChange={(e) =>
                onCardChange("expiry", formatExpiryInput(e.target.value))
              }
            />

            <Input
              id="card-cvc"
              label="CVC"
              inputMode="numeric"
              autoComplete="cc-csc"
              placeholder="123"
              maxLength={4}
              value={cardValues.cvc}
              error={errors.cvc}
              onChange={(e) =>
                onCardChange(
                  "cvc",
                  e.target.value.replace(/\D/g, "").slice(0, 4)
                )
              }
            />
          </div>

          <Input
            id="card-name"
            label="NAME ON CARD"
            autoComplete="cc-name"
            placeholder="As shown on card"
            value={cardValues.name}
            error={errors.name}
            onChange={(e) => onCardChange("name", e.target.value)}
          />

          <div className="pt-1">
            <Checkbox
              id="save-card"
              checked={cardValues.saveCard}
              onChange={(e) => onCardChange("saveCard", e.target.checked)}
            >
              Save card for faster checkout next time
            </Checkbox>
          </div>
        </div>
      ) : (
        /* GCash / Maya info card */
        <div className="rounded-control border border-line bg-canvas/40 p-4 flex items-start gap-3">
          <div className="w-10 h-10 rounded-control bg-surface-2 border border-line flex items-center justify-center text-accent shrink-0">
            <Wallet className="w-5 h-5" aria-hidden="true" />
          </div>
          <div className="space-y-1 text-xs">
            <p className="font-semibold text-fg text-sm">
              Pay with {method === "gcash" ? "GCash" : "Maya"}
            </p>
            <p className="text-fg-muted leading-relaxed">
              Your total of{" "}
              <span className="font-semibold text-fg">
                {formatPeso(totalAmount)}
              </span>{" "}
              will be confirmed using the mobile number entered in Contact
              details. This is a simulated demo checkout—no real charge occurs.
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

export default PaymentMethodForm;
