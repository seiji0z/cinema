import React, { useState } from "react";
import { Film, Ticket, Calendar, Search } from "lucide-react";
import { Button } from "@/components/ui/Button.jsx";
import { Input, Textarea } from "@/components/ui/Input.jsx";
import { PasswordInput } from "@/components/ui/PasswordInput.jsx";
import { Checkbox } from "@/components/ui/Checkbox.jsx";
import { Chip, ChipGroup } from "@/components/ui/Chip.jsx";
import { Badge } from "@/components/ui/Badge.jsx";
import { Accordion } from "@/components/ui/Accordion.jsx";
import {
  Skeleton,
  SkeletonText,
  PosterGridSkeleton,
  CardListSkeleton,
  ShowtimeGroupSkeleton,
  SeatMapSkeleton,
  SummarySkeleton,
  MapSkeleton,
} from "@/components/ui/Skeleton.jsx";
import { useToast } from "@/components/ui/Toast.jsx";
import { EmptyState } from "@/components/ui/EmptyState.jsx";
import { ErrorState } from "@/components/ui/ErrorState.jsx";
import { TurnstileMock } from "@/components/ui/TurnstileMock.jsx";
import { Stepper } from "@/components/layout/Stepper.jsx";
import { SectionHeader } from "@/components/shared/SectionHeader.jsx";
import { PageContainer } from "@/components/shared/PageContainer.jsx";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";

export default function DevUiGalleryPage() {
  useDocumentTitle("UI Kit Gallery (Dev)");
  const { success, error: toastError, info } = useToast();

  // Interactive chip selection demo
  const [selectedFormat, setSelectedFormat] = useState("2D");
  const [selectedAmenities, setSelectedAmenities] = useState(["Dolby Atmos"]);
  const toggleAmenity = (item) => {
    setSelectedAmenities((prev) =>
      prev.includes(item) ? prev.filter((a) => a !== item) : [...prev, item]
    );
  };

  // Turnstile state
  const [turnstileVerified, setTurnstileVerified] = useState(false);
  const [turnstileError, setTurnstileError] = useState("");

  const accordionItems = [
    {
      id: "faq-1",
      title: "How do I claim my booked tickets?",
      content:
        "Upon arriving at the cinema, present your digital QR code confirmation from your phone to our usher or scan it at any self-service ticket kiosk.",
    },
    {
      id: "faq-2",
      title: "Can I cancel or refund my ticket?",
      content:
        "All online bookings are final and non-refundable. However, tickets can be rebooked at the cinema ticket booth up to 2 hours before showtime.",
    },
    {
      id: "faq-3",
      title: "What is the difference between IMAX and Director's Club?",
      content:
        "IMAX features a curved floor-to-ceiling screen with dual-laser projection and uncompressed audio. Director's Club offers plush leather recliners, in-seat butler service, and complimentary popcorn.",
    },
  ];

  return (
    <PageContainer className="py-12 space-y-16">
      <SectionHeader
        eyebrow="Development Only"
        title="Design System & UI Kit Gallery"
        description="Comprehensive verification workbench for all UI primitives, states, skeletons, responsive layouts, and accessibility."
        size="hero"
      />

      {/* 1. Buttons */}
      <section className="space-y-6">
        <h3 className="text-xl font-bold text-fg border-b border-line pb-2">1. Buttons</h3>
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-4">
            <Button variant="primary" size="sm">Primary SM</Button>
            <Button variant="primary" size="md">Primary MD (44px)</Button>
            <Button variant="primary" size="lg">Primary LG (52px)</Button>
            <Button variant="primary" loading>Loading</Button>
            <Button variant="primary" disabled>Disabled</Button>
            <Button variant="primary" leftIcon={<Film className="w-4 h-4" />}>
              With Left Icon
            </Button>
            <Button variant="primary" rightIcon={<Ticket className="w-4 h-4" />}>
              With Right Icon
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Button variant="secondary" size="sm">Secondary SM</Button>
            <Button variant="secondary" size="md">Secondary MD</Button>
            <Button variant="secondary" size="lg">Secondary LG</Button>
            <Button variant="secondary" loading>Loading</Button>
            <Button variant="secondary" disabled>Disabled</Button>
          </div>

          <div className="flex flex-wrap items-center gap-4">
            <Button variant="ghost" size="sm">Ghost SM</Button>
            <Button variant="ghost" size="md">Ghost MD</Button>
            <Button variant="ghost" disabled>Ghost Disabled</Button>
            <Button variant="link">Link Variant Action</Button>
          </div>
        </div>
      </section>

      {/* 2. Inputs & Forms */}
      <section className="space-y-6">
        <h3 className="text-xl font-bold text-fg border-b border-line pb-2">2. Form Controls</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Input label="Email address" placeholder="name@example.com" hint="We will send your e-ticket here." />
          <Input
            label="Mobile number"
            placeholder="917 123 4567"
            leftSlot={<span className="text-xs font-semibold text-fg-subtle">+63</span>}
          />
          <Input label="Promo Code" placeholder="SUMMER2026" error="Invalid or expired promo code" />
          <Input label="Disabled Input" placeholder="Cannot edit" disabled />
          <PasswordInput label="Password" placeholder="Enter your password" hint="Must be at least 8 characters." />
          <PasswordInput label="Confirm Password" placeholder="Repeat password" error="Passwords do not match." />
        </div>
        <div className="max-w-lg">
          <Textarea label="Special instructions" placeholder="Add optional note or feedback..." rows={3} />
        </div>
      </section>

      {/* 3. Checkbox */}
      <section className="space-y-6">
        <h3 className="text-xl font-bold text-fg border-b border-line pb-2">3. Checkboxes</h3>
        <div className="flex flex-col gap-3">
          <Checkbox defaultChecked>I agree to the SM Cinema Terms of Service and Privacy Policy.</Checkbox>
          <Checkbox>Remember my email on this computer</Checkbox>
          <Checkbox disabled defaultChecked>Disabled checked option</Checkbox>
          <Checkbox disabled>Disabled unchecked option</Checkbox>
        </div>
      </section>

      {/* 4. Chips & Badges */}
      <section className="space-y-6">
        <h3 className="text-xl font-bold text-fg border-b border-line pb-2">4. Chips & Badges</h3>
        <div className="space-y-4">
          <div className="space-y-2">
            <span className="text-xs text-fg-muted font-medium">Single Select Format:</span>
            <ChipGroup aria-label="Format selection">
              {["2D", "IMAX with Laser", "Director's Club", "ScreenX", "Event Cinema"].map((fmt) => (
                <Chip
                  key={fmt}
                  selected={selectedFormat === fmt}
                  onClick={() => setSelectedFormat(fmt)}
                >
                  {fmt}
                </Chip>
              ))}
            </ChipGroup>
          </div>

          <div className="space-y-2">
            <span className="text-xs text-fg-muted font-medium">Multi-Select Amenities:</span>
            <ChipGroup aria-label="Amenities filter">
              {["Dolby Atmos", "Recliner Seats", "In-seat Dining", "Wheelchair Accessible"].map((amenity) => (
                <Chip
                  key={amenity}
                  selected={selectedAmenities.includes(amenity)}
                  onClick={() => toggleAmenity(amenity)}
                >
                  {amenity}
                </Chip>
              ))}
            </ChipGroup>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Badge variant="rating">G</Badge>
            <Badge variant="rating">PG</Badge>
            <Badge variant="rating">R-13</Badge>
            <Badge variant="rating">R-16</Badge>
            <Badge variant="rating">R-18</Badge>
            <Badge variant="status">Now Showing</Badge>
            <Badge variant="status">Advanced Selling</Badge>
            <Badge variant="available">Available</Badge>
            <Badge variant="seats-left">Few seats left (4 remaining)</Badge>
          </div>
        </div>
      </section>

      {/* 5. Stepper */}
      <section className="space-y-6">
        <h3 className="text-xl font-bold text-fg border-b border-line pb-2">5. Stepper States</h3>
        <div className="space-y-8 bg-surface p-6 rounded-control border border-line">
          <div>
            <span className="text-xs text-fg-subtle mb-2 block">Step 1 (Cinema):</span>
            <Stepper current={1} />
          </div>
          <div>
            <span className="text-xs text-fg-subtle mb-2 block">Step 2 (Showtime) with Step 1 link:</span>
            <Stepper current={2} hrefs={{ 1: "#cinema" }} />
          </div>
          <div>
            <span className="text-xs text-fg-subtle mb-2 block">Step 3 (Seats) with completed links:</span>
            <Stepper current={3} hrefs={{ 1: "#cinema", 2: "#showtime" }} />
          </div>
          <div>
            <span className="text-xs text-fg-subtle mb-2 block">Step 4 (Payment):</span>
            <Stepper current={4} hrefs={{ 1: "#cinema", 2: "#showtime", 3: "#seats" }} />
          </div>
          <div>
            <span className="text-xs text-fg-subtle mb-2 block">All Complete (Confirmation Page):</span>
            <Stepper current={4} allComplete />
          </div>
        </div>
      </section>

      {/* 6. Accordion */}
      <section className="space-y-6">
        <h3 className="text-xl font-bold text-fg border-b border-line pb-2">6. Accessible Accordion</h3>
        <Accordion items={accordionItems} />
      </section>

      {/* 7. Turnstile Mock */}
      <section className="space-y-6">
        <h3 className="text-xl font-bold text-fg border-b border-line pb-2">7. Turnstile Mock (Verification Box)</h3>
        <div className="space-y-3">
          <TurnstileMock
            onVerify={(verified) => {
              setTurnstileVerified(verified);
              setTurnstileError("");
              success("Human verification succeeded!");
            }}
            error={turnstileError}
          />
          <div className="flex gap-2">
            <Button
              variant="secondary"
              size="sm"
              onClick={() => {
                setTurnstileVerified(false);
                setTurnstileError("Please check the box to proceed.");
              }}
            >
              Trigger Error
            </Button>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setTurnstileVerified(false);
                setTurnstileError("");
              }}
            >
              Reset
            </Button>
          </div>
          {turnstileVerified && (
            <p className="text-xs text-success font-medium">Status: Verification token acquired.</p>
          )}
        </div>
      </section>

      {/* 8. Toasts */}
      <section className="space-y-6">
        <h3 className="text-xl font-bold text-fg border-b border-line pb-2">8. Toast Notifications</h3>
        <div className="flex flex-wrap gap-4">
          <Button
            variant="secondary"
            onClick={() => success("Seats C12 and C13 have been reserved for 10 minutes.", "Seats Selected")}
          >
            Trigger Success Toast
          </Button>
          <Button
            variant="secondary"
            onClick={() => toastError("Connection timed out. Please retry payment.", "Payment Error")}
          >
            Trigger Error Toast
          </Button>
          <Button
            variant="secondary"
            onClick={() => info("Calendar invite (.ics) file generated.", "Added to Calendar")}
          >
            Trigger Info Toast
          </Button>
        </div>
      </section>

      {/* 9. Empty & Error States */}
      <section className="space-y-6">
        <h3 className="text-xl font-bold text-fg border-b border-line pb-2">9. Empty & Error States</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <EmptyState
            icon={Search}
            title="No movies matching 'Avatar'"
            description="We couldn't find any current or upcoming movies matching that query. Try browsing our genre filters."
            action={<Button variant="secondary" size="sm">Clear search filters</Button>}
          />
          <ErrorState
            title="Failed to load showtimes"
            message="We were unable to communicate with the scheduling service. Please check your network."
            onRetry={() => success("Retrying data fetch...")}
          />
        </div>
      </section>

      {/* 10. Skeleton Presets */}
      <section className="space-y-6">
        <h3 className="text-xl font-bold text-fg border-b border-line pb-2">10. Skeleton Presets</h3>
        <div className="space-y-8">
          <div>
            <h4 className="text-sm font-semibold text-fg-muted mb-3">Base & Text Skeletons</h4>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <Skeleton className="h-14 w-full" />
              <SkeletonText lines={3} />
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-fg-muted mb-3">PosterGridSkeleton (count: 5)</h4>
            <PosterGridSkeleton count={5} />
          </div>

          <div>
            <h4 className="text-sm font-semibold text-fg-muted mb-3">CardListSkeleton (count: 2)</h4>
            <CardListSkeleton count={2} />
          </div>

          <div>
            <h4 className="text-sm font-semibold text-fg-muted mb-3">ShowtimeGroupSkeleton</h4>
            <ShowtimeGroupSkeleton />
          </div>

          <div>
            <h4 className="text-sm font-semibold text-fg-muted mb-3">SeatMapSkeleton</h4>
            <div className="border border-line rounded-control bg-surface">
              <SeatMapSkeleton />
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-fg-muted mb-3">SummarySkeleton</h4>
            <div className="max-w-sm">
              <SummarySkeleton />
            </div>
          </div>

          <div>
            <h4 className="text-sm font-semibold text-fg-muted mb-3">MapSkeleton</h4>
            <MapSkeleton />
          </div>
        </div>
      </section>
    </PageContainer>
  );
}
