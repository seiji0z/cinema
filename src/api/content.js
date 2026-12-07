import experiencesData from "../data/experiences.json" with { type: "json" };
import faqsData from "../data/faqs.json" with { type: "json" };
import shopData from "../data/shop.json" with { type: "json" };
import cinemasData from "../data/cinemas.json" with { type: "json" };
import { respond, ApiError } from "./client.js";
import {
  validateEmail,
  normalizeMobilePH,
  validateCardNumber,
  validateExpiry,
  validateCvc,
} from "../lib/validators.js";

/**
 * Fetches cinema experience formats, dynamically computing cinemaIds from cinemasData.
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<any[]>}
 */
export function getExperiences({ signal } = {}) {
  return respond(
    () => {
      return experiencesData.map((exp) => {
        // Compute which cinemas feature this experience hall type
        const matchingCinemas = cinemasData.filter((cinema) => {
          if (exp.id === "regular") {
            return cinema.halls.some((h) => h.type === "standard-2d");
          }
          return cinema.halls.some((h) => h.type === exp.id);
        });

        return {
          ...exp,
          cinemaIds: matchingCinemas.map((c) => c.id),
          cinemaNames: matchingCinemas.map((c) => c.name),
        };
      });
    },
    { signal }
  );
}

/**
 * Fetches FAQs, optionally filtered by category id.
 * @param {{ category?: string, signal?: AbortSignal }} [options]
 * @returns {Promise<any[]>}
 */
export function getFaqs({ category, signal } = {}) {
  return respond(
    () => {
      if (category) {
        return faqsData.faqs.filter((f) => f.category === category);
      }
      return faqsData.faqs;
    },
    { signal }
  );
}

/**
 * Fetches FAQ category taxonomy.
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<{ id: string, name: string }[]>}
 */
export function getFaqCategories({ signal } = {}) {
  return respond(() => faqsData.categories, { signal });
}

/**
 * Fetches shop catalog items (gift cards and memberships).
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<{ giftCards: any[], memberships: any[] }>}
 */
export function getShopItems({ signal } = {}) {
  return respond(() => shopData, { signal });
}

/**
 * Fetches a single gift card by ID.
 * @param {string} id
 * @param {{ signal?: AbortSignal }} [options]
 */
export function getGiftCard(id, { signal } = {}) {
  return respond(
    () => {
      const card = shopData.giftCards.find((g) => g.id === id);
      if (!card) {
        throw new ApiError("not_found", `Gift card "${id}" was not found.`, false);
      }
      return card;
    },
    { signal }
  );
}

const GIFT_REF_CHARS = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ";

/**
 * Simulates purchasing an SM Gift Card using the same payment validation as bookings.
 */
export function purchaseGiftCard({
  giftCard,
  quantity = 1,
  recipientEmail = "",
  contact,
  payment,
  signal,
} = {}) {
  const latency = 1000 + Math.random() * 600;

  return respond(
    () => {
      const emailCheck = validateEmail(contact?.email);
      if (!emailCheck.valid) {
        throw new ApiError("invalid_contact", emailCheck.message || "Invalid email", false);
      }

      const mobileCheck = normalizeMobilePH(contact?.mobile);
      if (!mobileCheck.valid) {
        throw new ApiError("invalid_contact", mobileCheck.message || "Invalid mobile number", false);
      }

      if (recipientEmail.trim()) {
        const recCheck = validateEmail(recipientEmail);
        if (!recCheck.valid) {
          throw new ApiError("invalid_recipient", recCheck.message || "Invalid recipient email", false);
        }
      }

      if (payment?.method === "card") {
        const raw = (payment.cardNumber || "").replace(/\D/g, "");
        if (raw === "4000000000000002") {
          throw new ApiError(
            "card_declined",
            "Your card was declined. Please try another payment method.",
            true
          );
        }
        const cardCheck = validateCardNumber(raw);
        if (!cardCheck.valid) {
          throw new ApiError("invalid_payment", cardCheck.message, false);
        }
        const expCheck = validateExpiry(payment.expiry);
        if (!expCheck.valid) {
          throw new ApiError("invalid_payment", expCheck.message, false);
        }
        const cvcCheck = validateCvc(payment.cvc);
        if (!cvcCheck.valid) {
          throw new ApiError("invalid_payment", cvcCheck.message, false);
        }
      }

      let code = "";
      for (let i = 0; i < 6; i++) {
        code += GIFT_REF_CHARS.charAt(Math.floor(Math.random() * GIFT_REF_CHARS.length));
      }

      const qty = Math.max(1, Math.min(10, Number(quantity) || 1));

      return {
        reference: `SMG-${code}`,
        giftCard,
        quantity: qty,
        total: giftCard.price * qty,
        recipientEmail: recipientEmail.trim() || contact.email.trim(),
        contact: {
          email: contact.email.trim(),
          mobile: mobileCheck.normalized,
        },
        paymentMethod: payment?.method || "card",
        purchasedAt: new Date().toISOString(),
      };
    },
    { signal, latency }
  );
}
