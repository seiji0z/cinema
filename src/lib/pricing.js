/**
 * Calculates subtotal, discount, fee, and total for a booking.
 * Never returns a negative total.
 * @param {{
 *   unitPrice: number,
 *   seatCount: number,
 *   promo?: { code: string, type: "percent" | "flat", value: number } | null
 * }} params
 * @returns {{ subtotal: number, discount: number, bookingFee: number, total: number }}
 */
export function calcTotals({ unitPrice = 0, seatCount = 0, promo = null }) {
  const price = Math.max(0, Number(unitPrice) || 0);
  const count = Math.max(0, Number(seatCount) || 0);
  const subtotal = price * count;

  let discount = 0;
  if (promo && typeof promo === "object" && typeof promo.value === "number") {
    if (promo.type === "percent") {
      discount = Math.round(subtotal * (Math.max(0, promo.value) / 100));
    } else if (promo.type === "flat") {
      discount = Math.max(0, promo.value);
    }
  }

  // Cap discount at subtotal
  discount = Math.min(discount, subtotal);
  const bookingFee = 0;
  const total = Math.max(0, subtotal - discount + bookingFee);

  return {
    subtotal,
    discount,
    bookingFee,
    total,
  };
}
