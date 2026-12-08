import React, { useState } from "react";
import { Link, useParams } from "react-router";
import {
  AlertCircle,
  ArrowLeft,
  CheckCircle2,
  Gift,
  Minus,
  Plus,
} from "lucide-react";
import useDocumentTitle from "@/hooks/useDocumentTitle.js";
import { useAsync } from "@/hooks/useAsync.js";
import { getGiftCard, purchaseGiftCard } from "@/api/content.js";
import { useAuthStore } from "@/store/authStore.js";
import { usePurchasesStore } from "@/store/purchasesStore.js";
import { formatPeso } from "@/lib/formatters.js";
import { paths } from "@/routes/paths.js";
import {
  validateEmail,
  normalizeMobilePH,
  validateCardNumber,
  validateExpiry,
  validateCvc,
  validateName,
} from "@/lib/validators.js";
import { PageContainer } from "@/components/shared/PageContainer.jsx";
import { BookingGrid } from "@/components/layout/BookingGrid.jsx";
import { PaymentMethodForm } from "@/features/booking/components/PaymentMethodForm.jsx";
import { Input } from "@/components/ui/Input.jsx";
import { Button } from "@/components/ui/Button.jsx";
import { Skeleton, SummarySkeleton } from "@/components/ui/Skeleton.jsx";
import { ErrorState } from "@/components/ui/ErrorState.jsx";
import { useToast } from "@/components/ui/Toast.jsx";

function GiftCardCheckoutSkeleton() {
  return (
    <PageContainer className="py-6 space-y-6" aria-label="Loading gift card checkout">
      <Skeleton className="h-5 w-32" />
      <BookingGrid aside={<SummarySkeleton />}>
        <div className="space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-9 w-64" />
          <Skeleton className="h-4 w-80 max-w-full" />
        </div>
        <Skeleton className="h-36 w-full rounded-panel" />
        <Skeleton className="h-36 w-full rounded-panel" />
        <Skeleton className="h-72 w-full rounded-panel" />
      </BookingGrid>
    </PageContainer>
  );
}

export default function GiftCardCheckoutPage() {
  const { giftCardId } = useParams();
  const toast = useToast();
  const user = useAuthStore((s) => s.user);
  const addPurchase = usePurchasesStore((s) => s.addPurchase);

  const {
    data: giftCard,
    loading,
    error,
    reload,
  } = useAsync((signal) => getGiftCard(giftCardId, { signal }), [giftCardId]);

  useDocumentTitle(
    giftCard ? `Checkout · ${giftCard.title}` : "Gift Card Checkout"
  );

  const [quantity, setQuantity] = useState(1);
  const [recipientEmail, setRecipientEmail] = useState("");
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
  const [errors, setErrors] = useState({});
  const [submitError, setSubmitError] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [receipt, setReceipt] = useState(null);

  const totalAmount = giftCard ? giftCard.price * quantity : 0;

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

    if (recipientEmail.trim()) {
      const recCheck = validateEmail(recipientEmail);
      if (!recCheck.valid) nextErrors.recipientEmail = recCheck.message;
    }

    if (method === "card") {
      const rawDigits = cardValues.cardNumber.replace(/\D/g, "");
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
    if (!giftCard) return;
    setSubmitError(null);

    if (!validateForm()) {
      toast.error("Please check the highlighted fields and try again.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await purchaseGiftCard({
        giftCard,
        quantity,
        recipientEmail,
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
      });

      addPurchase(result);
      setReceipt(result);
      toast.success("Your SM Gift Card is ready!", "Purchase confirmed");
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

  if (loading) {
    return <GiftCardCheckoutSkeleton />;
  }

  if (error || !giftCard) {
    return (
      <PageContainer className="py-10 space-y-6">
        <Button
          as={Link}
          to={paths.shop()}
          variant="secondary"
          size="sm"
          leftIcon={<ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />}
        >
          Back to Gift Shop
        </Button>
        <ErrorState
          title="Gift card not found"
          message={
            error?.message ||
            "We couldn't find the selected SM Gift Card. Please return to the Gift Shop."
          }
          onRetry={reload}
        />
      </PageContainer>
    );
  }

  if (receipt) {
    return (
      <PageContainer className="py-10 max-w-2xl space-y-6">
        <div className="rounded-panel border border-success/40 bg-surface p-6 sm:p-8 space-y-6 text-center">
          <div className="mx-auto w-14 h-14 rounded-full bg-success/15 border border-success/40 flex items-center justify-center text-success">
            <CheckCircle2 className="w-7 h-7" aria-hidden="true" />
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-semibold uppercase tracking-wider text-accent">
              Gift Card Confirmed
            </span>
            <h1 className="text-2xl sm:text-3xl font-bold text-fg">
              Thank you for your purchase!
            </h1>
            <p className="text-sm text-fg-muted">
              Your digital voucher details have been sent to{" "}
              <span className="text-fg font-medium">
                {receipt.recipientEmail}
              </span>
              .
            </p>
          </div>

          <div className="rounded-control border border-line bg-canvas/50 p-4 flex flex-col sm:flex-row items-center gap-4 text-left">
            <div className="bg-fg rounded-control p-2.5 shrink-0">
              <img
                src={receipt.giftCard.imageUrl}
                alt={receipt.giftCard.title}
                className="w-28 h-auto object-contain"
              />
            </div>
            <div className="flex-1 min-w-0 space-y-1">
              <p className="text-xs text-fg-subtle uppercase tracking-wider font-semibold">
                Reference {receipt.reference}
              </p>
              <p className="text-base font-bold text-fg">
                {formatPeso(receipt.giftCard.price)} Voucher × {receipt.quantity}
              </p>
              <p className="text-sm text-fg-muted">
                Total paid:{" "}
                <span className="text-fg font-semibold">
                  {formatPeso(receipt.total)}
                </span>
              </p>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-3 justify-center pt-2">
            <Button as={Link} to={paths.shop()} variant="secondary" size="md">
              Back to Gift Shop
            </Button>
            <Button as={Link} to={paths.purchases()} variant="primary" size="md">
              View My Purchases
            </Button>
          </div>
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer className="py-6 space-y-6">
      <Link
        to={paths.shop()}
        className="inline-flex items-center gap-2 text-xs font-medium text-fg-muted hover:text-fg transition-colors w-fit py-1.5 rounded-control focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent"
      >
        <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
        <span>Back to Gift Shop</span>
      </Link>

      <BookingGrid
        aside={
          <aside className="bg-surface border border-line rounded-panel p-6 space-y-5 lg:sticky lg:top-24">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-accent">
                Order summary
              </span>
              <Gift className="w-4 h-4 text-accent" aria-hidden="true" />
            </div>

            <div className="bg-fg rounded-control p-4 flex items-center justify-center">
              <img
                src={giftCard.imageUrl}
                alt={giftCard.title}
                className="max-h-32 w-auto object-contain"
              />
            </div>

            <div className="space-y-1">
              <h2 className="text-lg font-bold text-fg">
                {formatPeso(giftCard.price)} Voucher
              </h2>
              <p className="text-xs text-fg-muted leading-relaxed">
                {giftCard.description}
              </p>
            </div>

            <div className="border-t border-line pt-4 space-y-2 text-sm">
              <div className="flex items-center justify-between text-fg-muted">
                <span>
                  {formatPeso(giftCard.price)} × {quantity}
                </span>
                <span className="text-fg font-medium">
                  {formatPeso(totalAmount)}
                </span>
              </div>
              <div className="flex items-center justify-between text-fg-muted">
                <span>Digital delivery</span>
                <span className="text-success font-medium">Free</span>
              </div>
            </div>

            <div className="border-t border-line pt-4 flex items-center justify-between">
              <span className="text-sm font-semibold text-fg">Total</span>
              <span className="text-xl font-bold text-fg">
                {formatPeso(totalAmount)}
              </span>
            </div>

            <Button
              variant="primary"
              size="lg"
              fullWidth
              loading={submitting}
              disabled={submitting}
              onClick={handlePay}
            >
              Pay {formatPeso(totalAmount)}
            </Button>

            <p className="text-xs text-fg-subtle text-center leading-relaxed">
              Redeemable for tickets and Snack Time concessions at SM Cinemas
              nationwide.
            </p>
          </aside>
        }
      >
        {/* Heading */}
        <div className="space-y-2">
          <span className="text-xs font-semibold uppercase tracking-wider text-accent block">
            Gift Shop Checkout
          </span>
          <h1 className="text-3xl sm:text-4xl font-bold text-fg tracking-tight">
            Payment
          </h1>
          <p className="text-sm sm:text-base text-fg-muted">
            Review your gift card details and choose how you&apos;d like to pay.
          </p>
        </div>

      {/* Submission error alert */}
      {submitError && (
        <div
          role="alert"
          className="rounded-panel border border-danger/40 bg-danger/10 p-4 flex items-start gap-3"
        >
          <AlertCircle
            className="w-5 h-5 text-danger shrink-0 mt-0.5"
            aria-hidden="true"
          />
          <div className="space-y-0.5 text-sm">
            <p className="font-semibold text-fg">
              Payment couldn&apos;t go through
            </p>
            <p className="text-xs text-fg-muted">{submitError.message}</p>
          </div>
        </div>
      )}

      {/* Card 1: Contact details */}
      <section className="bg-surface border border-line rounded-panel p-6 space-y-4">
        <h2 className="text-base font-bold text-fg">Contact details</h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Input
            id="gift-contact-email"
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
            id="gift-contact-mobile"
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

      {/* Card 2: Gift card quantity & optional recipient */}
      <section className="bg-surface border border-line rounded-panel p-6 space-y-4">
        <h2 className="text-base font-bold text-fg">Gift card options</h2>

        <div className="grid grid-cols-1 sm:grid-cols-[auto_1fr] gap-4 items-start">
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-medium text-fg-muted">QUANTITY</span>
            <div className="inline-flex items-center rounded-control border border-line bg-canvas/40 h-12">
              <button
                type="button"
                aria-label="Decrease quantity"
                disabled={quantity <= 1}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                className="h-full w-11 flex items-center justify-center text-fg hover:bg-surface-2 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer rounded-l-control transition-colors"
              >
                <Minus className="w-4 h-4" aria-hidden="true" />
              </button>
              <span className="w-10 text-center text-sm font-bold text-fg">
                {quantity}
              </span>
              <button
                type="button"
                aria-label="Increase quantity"
                disabled={quantity >= 10}
                onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                className="h-full w-11 flex items-center justify-center text-fg hover:bg-surface-2 disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer rounded-r-control transition-colors"
              >
                <Plus className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </div>

          <Input
            id="gift-recipient-email"
            type="email"
            label="RECIPIENT EMAIL (OPTIONAL)"
            placeholder="Leave blank to send to your email"
            hint="Send this digital voucher directly to someone else."
            value={recipientEmail}
            error={errors.recipientEmail}
            onChange={(e) => {
              setRecipientEmail(e.target.value);
              if (errors.recipientEmail) {
                setErrors((prev) => ({ ...prev, recipientEmail: undefined }));
              }
            }}
          />
        </div>
      </section>

      {/* Card 3: Payment method (reused from movie booking) */}
      <PaymentMethodForm
        method={method}
        onMethodChange={(next) => {
          setMethod(next);
          setSubmitError(null);
        }}
        cardValues={cardValues}
        onCardChange={handleCardChange}
        errors={errors}
        totalAmount={totalAmount}
      />
      </BookingGrid>
    </PageContainer>
  );
}
