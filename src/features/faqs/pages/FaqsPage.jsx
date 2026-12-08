import React, { useState, useMemo, useId } from "react";
import Fuse from "fuse.js";
import { Search, Plus, Minus, HelpCircle, X } from "lucide-react";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";
import { useAsync } from "@/hooks/useAsync.js";
import { useDebounce } from "@/hooks/useDebounce.js";
import { getFaqs, getFaqCategories } from "@/api/content.js";
import { PageContainer } from "@/components/shared/PageContainer.jsx";
import { SectionHeader } from "@/components/shared/SectionHeader.jsx";
import { Input } from "@/components/ui/Input.jsx";
import { Chip, ChipGroup } from "@/components/ui/Chip.jsx";
import { Button } from "@/components/ui/Button.jsx";
import { Skeleton } from "@/components/ui/Skeleton.jsx";
import { ErrorState } from "@/components/ui/ErrorState.jsx";
import { EmptyState } from "@/components/ui/EmptyState.jsx";
import { useToast } from "@/components/ui/Toast.jsx";
import { cn } from "@/lib/cn.js";

function FaqsPageSkeleton() {
  return (
    <div className="space-y-6" aria-label="Loading FAQs">
      <div className="flex gap-2 overflow-hidden">
        {Array.from({ length: 6 }).map((_, i) => (
          <Skeleton key={i} className="h-9 w-28 rounded-full shrink-0" />
        ))}
      </div>
      <div className="grid lg:grid-cols-[240px_1fr] gap-6 items-start">
        <div className="hidden lg:block space-y-2">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-11 w-full" />
          ))}
        </div>
        <div className="space-y-3">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      </div>
    </div>
  );
}

function FaqAccordionCard({ faq, isOpen, onToggle }) {
  const generatedId = useId();
  const triggerId = `faq-trigger-${faq.id || generatedId}`;
  const contentId = `faq-content-${faq.id || generatedId}`;

  return (
    <div className="rounded-control border border-line bg-surface/80 transition-colors hover:border-line/80">
      <button
        id={triggerId}
        type="button"
        aria-expanded={isOpen}
        aria-controls={contentId}
        onClick={onToggle}
        className={cn(
          "w-full min-h-[56px] flex items-center justify-between gap-4 px-5 py-4 text-left text-sm sm:text-base font-semibold text-fg cursor-pointer rounded-control transition-colors",
          "hover:text-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
        )}
      >
        <span>{faq.question}</span>
        <span
          className="shrink-0 text-accent flex items-center justify-center w-6 h-6"
          aria-hidden="true"
        >
          {isOpen ? (
            <Minus className="w-4 h-4" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
        </span>
      </button>

      <div
        id={contentId}
        role="region"
        aria-labelledby={triggerId}
        className={cn(
          "grid transition-all duration-200 ease-in-out px-5",
          isOpen
            ? "grid-rows-[1fr] opacity-100 pb-5"
            : "grid-rows-[0fr] opacity-0"
        )}
      >
        <div className="overflow-hidden text-sm text-fg-muted leading-relaxed">
          {faq.answer}
        </div>
      </div>
    </div>
  );
}

export default function FaqsPage() {
  useDocumentTitle("FAQs");
  const toast = useToast();

  const [searchInput, setSearchInput] = useState("");
  const debouncedQuery = useDebounce(searchInput, 200);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [openIds, setOpenIds] = useState(["faq-1"]);

  const {
    data: faqs,
    loading: faqsLoading,
    error: faqsError,
    reload: reloadFaqs,
  } = useAsync((signal) => getFaqs({ signal }), []);

  const {
    data: categories,
    loading: categoriesLoading,
    error: categoriesError,
    reload: reloadCategories,
  } = useAsync((signal) => getFaqCategories({ signal }), []);

  const loading = faqsLoading || categoriesLoading;
  const error = faqsError || categoriesError;

  const fuse = useMemo(() => {
    if (!faqs) return null;
    return new Fuse(faqs, {
      keys: ["question", "answer"],
      threshold: 0.35,
    });
  }, [faqs]);

  const filteredFaqs = useMemo(() => {
    if (!faqs) return [];

    let results = faqs;

    if (selectedCategory !== "all") {
      results = results.filter((f) => f.category === selectedCategory);
    }

    if (debouncedQuery.trim() && fuse) {
      const searchHits = new Set(
        fuse.search(debouncedQuery.trim()).map((r) => r.item.id)
      );
      results = results.filter((f) => searchHits.has(f.id));
    }

    return results;
  }, [faqs, selectedCategory, debouncedQuery, fuse]);

  const handleToggle = (id) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleClearFilters = () => {
    setSearchInput("");
    setSelectedCategory("all");
  };

  const handleReload = () => {
    reloadFaqs();
    reloadCategories();
  };

  return (
    <div className="bg-hero-glow min-h-full">
      <PageContainer className="py-8 sm:py-10 space-y-8">
        <SectionHeader
          eyebrow="Customer Support"
          title="Frequently asked questions"
          description="Find quick answers about tickets, payments, membership and visiting our cinemas."
          size="hero"
        />

        {/* Search Bar */}
        <Input
          id="faq-search"
          type="search"
          aria-label="Search for a question"
          placeholder="Search for a question"
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          leftSlot={
            <Search className="w-4 h-4 text-fg-subtle" aria-hidden="true" />
          }
          rightSlot={
            searchInput ? (
              <button
                type="button"
                onClick={() => setSearchInput("")}
                aria-label="Clear search"
                className="inline-flex items-center justify-center rounded-control p-1 text-fg-muted hover:text-fg cursor-pointer"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            ) : null
          }
        />

        {loading ? (
          <FaqsPageSkeleton />
        ) : error ? (
          <ErrorState
            title="Unable to load FAQs"
            message={
              error.message ||
              "We couldn't load frequently asked questions right now. Please try again."
            }
            onRetry={handleReload}
          />
        ) : (
          <div className="space-y-6">
            {/* Horizontal Category Chips */}
            <ChipGroup aria-label="Filter FAQs by category">
              <Chip
                selected={selectedCategory === "all"}
                onClick={() => setSelectedCategory("all")}
              >
                All
              </Chip>
              {(categories || []).map((cat) => (
                <Chip
                  key={cat.id}
                  selected={selectedCategory === cat.id}
                  onClick={() => setSelectedCategory(cat.id)}
                >
                  {cat.name}
                </Chip>
              ))}
            </ChipGroup>

            {/* Two-column Sidebar + Accordion List */}
            <div className="grid lg:grid-cols-[240px_1fr] gap-6 items-start">
              {/* Desktop Category Sidebar */}
              <nav
                aria-label="FAQ categories"
                className="hidden lg:flex flex-col gap-1"
              >
                <button
                  type="button"
                  onClick={() => setSelectedCategory("all")}
                  className={cn(
                    "min-h-[44px] px-4 py-2.5 rounded-control text-left text-sm font-medium transition-colors cursor-pointer border-l-2",
                    selectedCategory === "all"
                      ? "bg-surface-2 text-fg border-primary"
                      : "border-transparent text-fg-muted hover:text-fg hover:bg-surface/60"
                  )}
                >
                  All Categories
                </button>
                {(categories || []).map((cat) => {
                  const isActive = selectedCategory === cat.id;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSelectedCategory(cat.id)}
                      className={cn(
                        "min-h-[44px] px-4 py-2.5 rounded-control text-left text-sm font-medium transition-colors cursor-pointer border-l-2",
                        isActive
                          ? "bg-surface-2 text-fg border-primary"
                          : "border-transparent text-fg-muted hover:text-fg hover:bg-surface/60"
                      )}
                    >
                      {cat.name}
                    </button>
                  );
                })}
              </nav>

              {/* FAQ Accordion Cards */}
              {filteredFaqs.length === 0 ? (
                <EmptyState
                  icon={HelpCircle}
                  title="No matching questions"
                  description="Try a different keyword or switch back to all categories."
                  action={{ label: "Clear filters", onClick: handleClearFilters }}
                />
              ) : (
                <div className="space-y-3">
                  {filteredFaqs.map((faq) => (
                    <FaqAccordionCard
                      key={faq.id}
                      faq={faq}
                      isOpen={openIds.includes(faq.id)}
                      onToggle={() => handleToggle(faq.id)}
                    />
                  ))}
                </div>
              )}
            </div>
          </div>
        )}

        {/* Still need help? Banner */}
        <section
          aria-label="Customer support options"
          className="rounded-panel border border-line bg-surface/60 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-5"
        >
          <div className="space-y-1.5 max-w-xl">
            <h2 className="text-xl font-bold text-fg">Still need help?</h2>
            <p className="text-sm text-fg-muted leading-relaxed">
              If you couldn&apos;t find the answer to your question, our support
              team is available 24/7 to assist you with any concerns.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            <Button
              variant="secondary"
              size="md"
              onClick={() =>
                toast.info(
                  "Demo only — live chat is not connected in this prototype.",
                  "SM Cinema Support"
                )
              }
            >
              Chat with us
            </Button>
            <Button
              variant="primary"
              size="md"
              onClick={() =>
                toast.info(
                  "Demo only — help center portal is not connected in this prototype.",
                  "SM Cinema Support"
                )
              }
            >
              Visit help center
            </Button>
          </div>
        </section>
      </PageContainer>
    </div>
  );
}
