import React, { useState, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router";
import { AlertCircle } from "lucide-react";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";
import { BookingGrid } from "@/components/layout/BookingGrid.jsx";
import { BookingSummary } from "@/components/shared/BookingSummary.jsx";
import { Input } from "@/components/ui/Input.jsx";
import { Button } from "@/components/ui/Button.jsx";
import { useToast } from "@/components/ui/Toast.jsx";
import { createBooking } from "@/api/bookings.js";
import { useBookingStore } from "@/store/bookingStore.js";
import { useTicketsStore } from "@/store/ticketsStore.js";
import { useAuthStore } from "@/store/authStore.js";
import { calcTotals } from "@/lib/pricing.js";
import { formatPeso } from "@/lib/formatters.js";
import {
  validateEmail,
  normalizeMobilePH,
  validateCardNumber,
  validateExpiry,
  validateCvc,
  validateName,
} from "@/lib/validators.js";
import { PaymentMethodForm } from "@/features/booking/components/PaymentMethodForm.jsx";
import { PromoCodeBox } from "@/features/booking/components/PromoCodeBox.jsx";
import { paths } from "@/routes/paths.js";

export default function PaymentPage() {
  const { movieId } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const movie = useBookingStore((s) => s.movie);
  const cinema = useBookingStore((s) => s.cinema);
  const date = useBookingStore((s) => s.date);
  const showtime = useBookingStore((s) => s.showtime);
  const seatIds = useBookingStore((s) => s.seatIds);
  const addBooking = useTicketsStore((s) => s.addBooking);
  const user = useAuthStore((s) => s.user);

  useDocumentTitle(
    movie ? `Payment · ${movie.title} | SM Cinema` : "Payment | SM Cinema"
  );

  const [email, setEmail] = useState(user?.email || "");
  const [mobile, setMobile] = useState("");
  const [method, setMethod] = useState("card");
  const [cardValues, setCardValues] = useState({
    cardNumber: "",
    expiry: "",
    cvc: "",
    name: "",
    saveCard: true,
  });
  const [promo, setPromo] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const totals = useMemo(
    () =>
      calcTotals({
        unitPrice: showtime?.price || 0,
        seatCount: seatIds.length,
        promo,
      }),
    [showtime?.price, seatIds.length, promo]
  );

  function handleCardChange(field, value) {
    setCardValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
    if (submitError) setSubmitError(null);
  }

  function validateForm() {
    const nextErrors = {};

    const emailCheck = validateEmail(email);
    if (!emailCheck.valid) nextErrors.email = emailCheck.message;

    const mobileCheck = normalizeMobilePH(mobile);
    if (!mobileCheck.valid) nextErrors.mobile = mobileCheck.message;

    if (method === "card") {
      const rawDigits = cardValues.cardNumber.replace(/\D/g, "");
      // Allow the simulated declined test card to pass to createBooking()
      if (rawDigits !== "4000000000000002") {
        const cardCheck = validateCardNumber(rawDigits);
        if (!cardCheck.valid) nextErrors.cardNumber = cardCheck.message;
      }

      const expiryCheck = validateExpiry(cardValues.expiry);
      if (!expiryCheck.valid) nextErrors.expiry = expiryCheck.message;

      const cvcCheck = validateCvc(cardValues.cvc);
      if (!cvcCheck.valid) nextErrors.cvc = cvcCheck.message;

      const nameCheck = validateName(cardValues.name);
      if (!nameCheck.valid) nextErrors.name = nameCheck.message;
    }

    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  }

  async function handlePay() {
    setSubmitError(null);
    if (!validateForm()) {
      toast.error("Please check the highlighted fields and try again.");
      return;
    }

    setSubmitting(true);
    try {
      const booking = await createBooking({
        movie,
        cinema,
        showtime,
        seatIds,
        contact: { email, mobile },
        payment:
          method === "card"
            ? {
                method: "card",
                cardNumber: cardValues.cardNumber,
                expiry: cardValues.expiry,
                cvc: cardValues.cvc,
                name: cardValues.name,
              }
            : { method },
        promo,
      });

      addBooking(booking);
      toast.success("Your tickets are confirmed!", "Booking successful");
      navigate(paths.confirmation(booking.reference), { replace: true });
    } catch (err) {
      setSubmitError({
        code: err.code || "payment_error",
        message:
          err.message || "We couldn't complete your payment. Please try again.",
      });
      toast.error(err.message || "Payment failed.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <BookingGrid
      aside={
        <BookingSummary
          step="payment"
          movie={movie}
          cinema={cinema}
          date={date}
          showtime={showtime}
          seatIds={seatIds}
          totals={totals}
          promo={promo}
          showSynopsis
          ctaLabel={`Pay ${formatPeso(totals.total)}`}
          ctaLoading={submitting}
          ctaDisabled={submitting}
          ctaHelper="By paying, you agree to our terms and cancellation policy."
          onCtaClick={handlePay}
        />
      }
    >
      {/* Heading */}
      <div className="space-y-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-accent block">
          Secure checkout
        </span>
        <h1 className="text-3xl sm:text-4xl font-bold text-fg tracking-tight">
          Payment
        </h1>
        <p className="text-sm sm:text-base text-fg-muted">
          Review your details and choose how you&apos;d like to pay.
        </p>
      </div>

      {/* Submission error alert */}
      {submitError && (
        <div
          role="alert"
          className="rounded-panel border border-danger/40 bg-danger/10 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <AlertCircle
              className="w-5 h-5 text-danger shrink-0 mt-0.5"
              aria-hidden="true"
            />
            <div className="space-y-0.5 text-sm">
              <p className="font-semibold text-fg">Payment couldn&apos;t go through</p>
              <p className="text-xs text-fg-muted">{submitError.message}</p>
            </div>
          </div>

          {submitError.code === "seat_unavailable" && (
            <Button
              as={Link}
              to={paths.bookingSeats(movieId)}
              variant="secondary"
              size="sm"
              className="shrink-0"
            >
              Change seats
            </Button>
          )}
        </div>
      )}

      {/* Card 1: Contact details */}
      <section className="bg-surface border border-line rounded-panel p-6 space-y-4">
        <h2 className="text-base font-bold text-fg">Contact details</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            id="contact-email"
            type="email"
            label="EMAIL ADDRESS"
            autoComplete="email"
            placeholder="e.g. name@example.com"
            value={email}
            error={errors.email}
            onChange={(e) => {
              setEmail(e.target.value);
              if (errors.email) {
                setErrors((prev) => ({ ...prev, email: undefined }));
              }
            }}
          />

          <Input
            id="contact-mobile"
            type="tel"
            label="MOBILE NUMBER"
            autoComplete="tel"
            placeholder="912 345 6789"
            value={mobile}
            error={errors.mobile}
            onChange={(e) => {
              setMobile(e.target.value);
              if (errors.mobile) {
                setErrors((prev) => ({ ...prev, mobile: undefined }));
              }
            }}
            leftSlot={
              <span className="text-xs font-semibold text-fg-muted pr-2.5 border-r border-line select-none">
                +63
              </span>
            }
          />
        </div>
      </section>

      {/* Card 2: Payment method */}
      <PaymentMethodForm
        method={method}
        onMethodChange={(next) => {
          setMethod(next);
          setSubmitError(null);
        }}
        cardValues={cardValues}
        onCardChange={handleCardChange}
        errors={errors}
        totalAmount={totals.total}
      />

      {/* Card 3: Promo code */}
      <PromoCodeBox
        appliedPromo={promo}
        onApply={(matched) => {
          setPromo(matched);
          toast.success(
            `${matched.code} applied: ${matched.description}`,
            "Promo applied"
          );
        }}
        onRemove={() => {
          setPromo(null);
          toast.info("Promo code removed.");
        }}
      />
    </BookingGrid>
  );
}
