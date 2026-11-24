import { test } from "node:test";
import assert from "node:assert/strict";
import { calcTotals } from "./pricing.js";

test("calcTotals calculates subtotal, discounts, and zero fees", () => {
  // Standard 2 seats at 350
  const base = calcTotals({ unitPrice: 350, seatCount: 2 });
  assert.deepEqual(base, {
    subtotal: 700,
    discount: 0,
    bookingFee: 0,
    total: 700,
  });

  // Percent promo (10% off 700 = 70 off)
  const withPercent = calcTotals({
    unitPrice: 350,
    seatCount: 2,
    promo: { code: "MOVIENIGHT", type: "percent", value: 10 },
  });
  assert.deepEqual(withPercent, {
    subtotal: 700,
    discount: 70,
    bookingFee: 0,
    total: 630,
  });

  // Flat promo (50 off)
  const withFlat = calcTotals({
    unitPrice: 350,
    seatCount: 2,
    promo: { code: "STUDENT", type: "flat", value: 50 },
  });
  assert.deepEqual(withFlat, {
    subtotal: 700,
    discount: 50,
    bookingFee: 0,
    total: 650,
  });

  // Flat promo exceeding subtotal caps discount to subtotal (never negative)
  const excess = calcTotals({
    unitPrice: 350,
    seatCount: 1,
    promo: { code: "BIGDISCOUNT", type: "flat", value: 500 },
  });
  assert.equal(excess.subtotal, 350);
  assert.equal(excess.discount, 350);
  assert.equal(excess.total, 0);
});
