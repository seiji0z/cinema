import React from "react";
import { Link } from "react-router";
import { CreditCard, Mail, ShoppingBag } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";
import { PageContainer } from "@/components/shared/PageContainer.jsx";
import { SectionHeader } from "@/components/shared/SectionHeader.jsx";
import { EmptyState } from "@/components/ui/EmptyState.jsx";
import { Button } from "@/components/ui/Button.jsx";
import { usePurchasesStore } from "@/store/purchasesStore.js";
import { formatLongDate, formatPeso } from "@/lib/formatters.js";
import { paths } from "@/routes/paths.js";

const PAYMENT_LABELS = {
  card: "Credit / Debit Card",
  gcash: "GCash",
  maya: "Maya",
};

export default function MyPurchasesPage() {
  useDocumentTitle("My Purchases");
  const purchases = usePurchasesStore((state) => state.purchases);

  return (
    <PageContainer className="py-8 space-y-6">
      <SectionHeader
        eyebrow="Gift Shop History"
        title="My Purchases"
        description="Your saved SM Gift Card receipts and digital vouchers stored in this browser."
        size="hero"
      />

      {purchases.length === 0 ? (
        <EmptyState
          icon={ShoppingBag}
          title="No purchases yet"
          description="Completed SM Gift Card purchases made in this browser will appear here with their voucher codes and receipts."
          action={
            <Button as={Link} to={paths.shop()} variant="primary" size="md">
              Browse Gift Shop
            </Button>
          }
        />
      ) : (
        <div className="space-y-5">
          {purchases.map((purchase) => {
            const card = purchase.giftCard || {};
            const purchasedDate = purchase.purchasedAt
              ? formatLongDate(purchase.purchasedAt.slice(0, 10))
              : "Today";
            const paymentLabel =
              PAYMENT_LABELS[purchase.paymentMethod] ||
              purchase.paymentMethod ||
              "Paid";

            return (
              <article
                key={purchase.reference}
                className="overflow-hidden rounded-panel border border-line bg-surface"
              >
                <div className="flex flex-col sm:flex-row">
                  <div className="flex shrink-0 items-center justify-center bg-white p-5 sm:w-52">
                    <QRCodeSVG
                      value={purchase.reference}
                      size={144}
                      level="M"
                      title={`Voucher QR code for purchase ${purchase.reference}`}
                    />
                  </div>

                  <div className="min-w-0 flex-1 space-y-5 border-t border-dashed border-line p-5 sm:border-l sm:border-t-0 sm:p-6">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="flex items-center gap-4 min-w-0">
                        {card.imageUrl && (
                          <div className="hidden xs:flex bg-fg rounded-control p-1.5 shrink-0">
                            <img
                              src={card.imageUrl}
                              alt={card.title || "SM Gift Card"}
                              className="w-16 h-auto object-contain"
                            />
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-xs font-semibold uppercase tracking-wider text-accent">
                            Voucher · {purchase.reference}
                          </p>
                          <h2 className="mt-1 text-xl font-bold leading-snug text-fg">
                            {formatPeso(card.price)} Voucher × {purchase.quantity}
                          </h2>
                          <p className="mt-1 text-xs text-fg-muted">
                            SM Gift Card · Purchased {purchasedDate}
                          </p>
                        </div>
                      </div>

                      {card.id && (
                        <Button
                          as={Link}
                          to={paths.shopCheckout(card.id)}
                          variant="secondary"
                          size="sm"
                        >
                          Buy again
                        </Button>
                      )}
                    </div>

                    <div className="grid gap-4 border-t border-line pt-4 sm:grid-cols-2">
                      <div className="flex items-start gap-3">
                        <Mail
                          className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                          aria-hidden="true"
                        />
                        <div className="min-w-0">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-fg-muted">
                            Delivered To
                          </p>
                          <p className="mt-1 text-sm font-semibold text-fg truncate">
                            {purchase.recipientEmail || purchase.contact?.email}
                          </p>
                          <p className="mt-0.5 text-xs text-fg-muted">
                            Digital SM Gift Pass
                          </p>
                        </div>
                      </div>

                      <div className="flex items-start gap-3">
                        <CreditCard
                          className="mt-0.5 h-4 w-4 shrink-0 text-accent"
                          aria-hidden="true"
                        />
                        <div>
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-fg-muted">
                            Payment Summary
                          </p>
                          <p className="mt-1 text-sm font-semibold text-fg">
                            {formatPeso(purchase.total)}
                          </p>
                          <p className="mt-0.5 text-xs text-fg-muted">
                            Paid via {paymentLabel}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </PageContainer>
  );
}
