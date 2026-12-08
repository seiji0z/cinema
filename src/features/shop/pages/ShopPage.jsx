import React from "react";
import { Link } from "react-router";
import { ShoppingBag } from "lucide-react";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";
import { useAsync } from "@/hooks/useAsync.js";
import { getShopItems } from "@/api/content.js";
import { formatPeso } from "@/lib/formatters.js";
import { paths } from "@/routes/paths.js";
import { PageContainer } from "@/components/shared/PageContainer.jsx";
import { SectionHeader } from "@/components/shared/SectionHeader.jsx";
import { Button } from "@/components/ui/Button.jsx";
import { Skeleton } from "@/components/ui/Skeleton.jsx";
import { ErrorState } from "@/components/ui/ErrorState.jsx";
import { EmptyState } from "@/components/ui/EmptyState.jsx";
import { useToast } from "@/components/ui/Toast.jsx";

function ShopPageSkeleton() {
  return (
    <div className="space-y-12" aria-label="Loading gift shop">
      {[0, 1].map((section) => (
        <div key={section} className="space-y-5">
          <div className="space-y-2">
            <Skeleton className="h-7 w-48" />
            <Skeleton className="h-4 w-80 max-w-full" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[0, 1, 2].map((card) => (
              <div
                key={card}
                className="rounded-panel border border-line bg-surface overflow-hidden"
              >
                <Skeleton className="h-48 w-full rounded-none" />
                <div className="p-5 space-y-3">
                  <Skeleton className="h-5 w-1/2" />
                  <Skeleton className="h-4 w-3/4" />
                  <Skeleton className="h-11 w-full" />
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function ShopPage() {
  useDocumentTitle("Gift Shop");
  const toast = useToast();

  const { data, loading, error, reload } = useAsync(
    (signal) => getShopItems({ signal }),
    []
  );

  const giftCards = data?.giftCards || [];
  const memberships = data?.memberships || [];
  const isEmpty = !loading && !error && giftCards.length === 0 && memberships.length === 0;

  const handleDemoAction = (label) => {
    toast.info("Demo only — checkout is not available in this prototype.", label);
  };

  return (
    <PageContainer className="py-8 sm:py-10 space-y-10">
      <div className="pb-8 border-b border-line">
        <SectionHeader
          title="Gift Shop"
          description="Experience the magic of cinema firsthand. From cinema load, ticket vouchers to exclusive limited-edition movie memorabilia, find everything you need to indulge your passion for movies."
          size="hero"
          action={
            <Button
              as={Link}
              to={paths.purchases()}
              variant="secondary"
              size="sm"
              leftIcon={<ShoppingBag className="w-4 h-4" aria-hidden="true" />}
            >
              My Purchases
            </Button>
          }
        />
      </div>

      {loading ? (
        <ShopPageSkeleton />
      ) : error ? (
        <ErrorState
          title="Unable to load Gift Shop"
          message={
            error.message ||
            "We couldn't fetch gift cards and memberships right now. Please try again."
          }
          onRetry={reload}
        />
      ) : isEmpty ? (
        <EmptyState
          icon={ShoppingBag}
          title="No shop items available"
          description="Check back soon for SM Gift Cards and SMAC memberships."
          action={{ label: "Reload", onClick: reload }}
        />
      ) : (
        <div className="space-y-14">
          {/* SM Gift Card Section */}
          {giftCards.length > 0 && (
            <section aria-labelledby="gift-cards-heading" className="space-y-6">
              <SectionHeader
                title={<span id="gift-cards-heading">SM Gift Card</span>}
                description="Give the gift of movies. Load value onto an SM Gift Pass for cinema tickets, concessions and more."
                size="section"
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {giftCards.map((card) => (
                  <article
                    key={card.id}
                    className="rounded-panel border border-line bg-surface overflow-hidden flex flex-col"
                  >
                    <div className="bg-fg px-6 py-7 flex items-center justify-center aspect-[16/10]">
                      <img
                        src={card.imageUrl}
                        alt={card.title}
                        className="max-h-40 w-auto object-contain"
                        loading="lazy"
                      />
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-5">
                      <div className="space-y-1">
                        <h3 className="text-lg font-bold text-fg">
                          {formatPeso(card.price)} Voucher
                        </h3>
                        <p className="text-xs text-fg-muted">SM Gift Card</p>
                      </div>

                      <Button
                        as={Link}
                        to={paths.shopCheckout(card.id)}
                        variant="primary"
                        size="md"
                        fullWidth
                      >
                        Buy now
                      </Button>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}

          {/* SMAC Membership Section */}
          {memberships.length > 0 && (
            <section aria-labelledby="smac-heading" className="space-y-6">
              <SectionHeader
                title={<span id="smac-heading">SMAC Membership</span>}
                description="Exclusive gifts and memberships for SMAC members."
                size="section"
              />

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {memberships.map((member) => (
                  <article
                    key={member.id}
                    className="rounded-panel border border-line bg-surface overflow-hidden flex flex-col"
                  >
                    <div className="bg-fg px-6 py-7 flex items-center justify-center aspect-[16/10]">
                      <img
                        src={member.imageUrl}
                        alt={member.name}
                        className="max-h-40 w-auto object-contain"
                        loading="lazy"
                      />
                    </div>

                    <div className="p-5 flex-1 flex flex-col justify-between gap-6">
                      <div className="space-y-2">
                        <h3 className="text-lg font-bold text-fg">
                          {member.name}
                        </h3>
                        <p className="text-xs text-fg-muted leading-relaxed">
                          {member.description}
                        </p>
                      </div>

                      <div className="flex justify-end">
                        <Button
                          variant="primary"
                          size="md"
                          onClick={() => handleDemoAction(member.name)}
                        >
                          Join Now
                        </Button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </PageContainer>
  );
}
