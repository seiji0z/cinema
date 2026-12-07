import {
  validateEmail,
  normalizeMobilePH,
  validateCardNumber,
  validateExpiry,
  validateCvc,
  detectCardBrand,
} from "../lib/validators.js";
import { computeSeatStatuses } from "../lib/availability.js";
import { getHallConfig } from "../features/immersive/halls/index.js";
import { calcTotals } from "../lib/pricing.js";
import { respond, ApiError } from "./client.js";

const REF_CHARS = "23456789ABCDEFGHJKLMNPQRSTUVWXYZ"; // excludes 0, O, 1, I

/**
 * Generates a clean SMC-XXXXXX reference string.
 * @returns {string}
 */
function generateReference() {
  let code = "";
  for (let i = 0; i < 6; i++) {
    code += REF_CHARS.charAt(Math.floor(Math.random() * REF_CHARS.length));
  }
  return `SMC-${code}`;
}

/**
 * Creates a new booking reservation with strict server-side validation.
 * @param {{
 *   movie: import("./types.js").Movie,
 *   cinema: import("./types.js").Cinema,
 *   showtime: import("./types.js").Showtime,
 *   seatIds: string[],
 *   contact: { email: string, mobile: string },
 *   payment: { method: "card" | "gcash" | "maya", cardNumber?: string, expiry?: string, cvc?: string, name?: string },
 *   promo?: import("./types.js").Promo | null,
 *   signal?: AbortSignal
 * }} params
 * @returns {Promise<import("./types.js").Booking>}
 */
export function createBooking({
  movie,
  cinema,
  showtime,
  seatIds,
  contact,
  payment,
  promo = null,
  signal,
} = {}) {
  // Booking creation takes a realistic 1.2s - 2.0s
  const bookingLatency = 1200 + Math.random() * 800;

  return respond(
    () => {
      // 1. Validate contact info
      const emailCheck = validateEmail(contact?.email);
      if (!emailCheck.valid) {
        throw new ApiError("invalid_contact", emailCheck.message || "Invalid email", false);
      }

      const mobileCheck = normalizeMobilePH(contact?.mobile);
      if (!mobileCheck.valid) {
        throw new ApiError("invalid_contact", mobileCheck.message || "Invalid mobile number", false);
      }

      // 2. Validate seat selection
      if (!Array.isArray(seatIds) || seatIds.length === 0 || seatIds.length > 8) {
        throw new ApiError("invalid_seats", "Select between 1 and 8 seats.", false);
      }

      // 3. Re-verify seat availability
      const hallConfig = getHallConfig(showtime.hallType);
      const availability = computeSeatStatuses(showtime.id, hallConfig.layout);
      const unavailable = seatIds.some((id) => availability.statuses[id] === "unavailable");
      if (unavailable) {
        throw new ApiError(
          "seat_unavailable",
          "One or more selected seats are no longer available. Please select different seats.",
          true
        );
      }

      // 4. Validate payment
      if (!payment || !["card", "gcash", "maya"].includes(payment.method)) {
        throw new ApiError("invalid_payment", "Please select a valid payment method.", false);
      }

      let paymentDetails = {
        method: payment.method,
        label: payment.method === "gcash" ? "GCash" : "Maya",
      };

      if (payment.method === "card") {
        const rawCard = String(payment.cardNumber || "").replace(/\D/g, "");
        if (rawCard === "4000000000000002") {
          throw new ApiError(
            "card_declined",
            "Your card was declined. Try another card or payment method.",
            true
          );
        }

        const cardCheck = validateCardNumber(rawCard);
        if (!cardCheck.valid) {
          throw new ApiError("invalid_card", cardCheck.message || "Invalid card number.", false);
        }

        const expiryCheck = validateExpiry(payment.expiry);
        if (!expiryCheck.valid) {
          throw new ApiError("invalid_expiry", expiryCheck.message || "Invalid card expiry.", false);
        }

        const cvcCheck = validateCvc(payment.cvc);
        if (!cvcCheck.valid) {
          throw new ApiError("invalid_cvc", cvcCheck.message || "Invalid CVC code.", false);
        }

        const brand = detectCardBrand(rawCard);
        const last4 = rawCard.slice(-4);
        paymentDetails = {
          method: "card",
          brand,
          last4,
          label: `${brand.charAt(0).toUpperCase() + brand.slice(1)} ending in ${last4}`,
        };
      }

      // 5. Calculate totals
      const totals = calcTotals({
        unitPrice: showtime.price,
        seatCount: seatIds.length,
        promo,
      });

      // 6. Return immutable Booking snapshot
      const booking = {
        reference: generateReference(),
        createdAt: new Date().toISOString(),
        movie: {
          id: movie.id,
          title: movie.title,
          rating: movie.rating,
          runtimeMinutes: movie.runtimeMinutes,
          posterUrl: movie.posterUrl,
          synopsis: movie.synopsis || "",
        },
        cinema: {
          id: cinema.id,
          name: cinema.name,
          area: cinema.area,
          address: cinema.address,
        },
        showtime: {
          id: showtime.id,
          date: showtime.date,
          time: showtime.time,
          hallId: showtime.hallId,
          hallName: showtime.hallName,
          hallType: showtime.hallType,
          formatLabel: showtime.formatLabel,
        },
        seatIds: [...seatIds],
        totals,
        contact: {
          email: emailCheck.value,
          mobile: mobileCheck.value,
        },
        payment: paymentDetails,
      };

      return booking;
    },
    { latency: bookingLatency, signal }
  );
}
