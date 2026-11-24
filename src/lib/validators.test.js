import { test } from "node:test";
import assert from "node:assert/strict";
import {
  validateEmail,
  validatePassword,
  getPasswordRules,
  validateName,
  validateBirthDate,
  formatBirthDateInput,
  normalizeMobilePH,
  formatMobilePH,
  formatCardNumber,
  detectCardBrand,
  validateCardNumber,
  validateExpiry,
  formatExpiryInput,
  validateCvc,
} from "./validators.js";

test("validateEmail accepts valid and trims/lowercases", () => {
  assert.equal(validateEmail("  USER@Example.COM ").value, "user@example.com");
  assert.equal(validateEmail("user@example.com").valid, true);
  assert.equal(validateEmail("invalid-email").valid, false);
  assert.equal(validateEmail("").valid, false);
});

test("validatePassword and getPasswordRules evaluate 4 criteria", () => {
  const rules = getPasswordRules("Demo1234");
  assert.equal(rules.length, 4);
  assert.ok(rules.every((r) => r.passed));

  assert.equal(validatePassword("Demo1234").valid, true);
  assert.equal(validatePassword("short1").valid, false);
  assert.equal(validatePassword("alllowercase123").valid, false);
});

test("validateName requires non-empty name", () => {
  assert.equal(validateName("  Maria Santos ").valid, true);
  assert.equal(validateName("M").valid, false);
  assert.equal(validateName("   ").valid, false);
});

test("validateBirthDate checks age and real calendar dates", () => {
  const now = new Date(2026, 5, 19); // 19 Jun 2026
  // 20 years old
  assert.equal(validateBirthDate("06/19/2006", now).valid, true);
  // Under 13 years old (born in 2016 -> 10 years old)
  assert.equal(validateBirthDate("06/19/2016", now).valid, false);
  // Future date
  assert.equal(validateBirthDate("06/19/2028", now).valid, false);
  // Invalid leap day
  assert.equal(validateBirthDate("02/29/2025", now).valid, false);

  assert.equal(formatBirthDateInput("12311995"), "12/31/1995");
});

test("normalizeMobilePH accepts all forgiving Philippine mobile formats", () => {
  const validInputs = [
    "9123456789",
    "09123456789",
    "+639123456789",
    "63 912 345 6789",
    "0912-345-6789",
    "+63 (912) 345 6789",
  ];

  for (const input of validInputs) {
    const res = normalizeMobilePH(input);
    assert.equal(res.valid, true, `Failed for input: ${input}`);
    assert.equal(res.value, "9123456789");
  }

  assert.equal(normalizeMobilePH("12345").valid, false);
  assert.equal(formatMobilePH("9123456789"), "912 345 6789");
});

test("Card validation: Luhn, brand detection, format", () => {
  assert.equal(formatCardNumber("4242424242424242"), "4242 4242 4242 4242");
  assert.equal(detectCardBrand("4242424242424242"), "visa");
  assert.equal(detectCardBrand("5555444433332222"), "mastercard");

  // Valid Luhn test card
  const validCard = validateCardNumber("4242 4242 4242 4242");
  assert.equal(validCard.valid, true);
  assert.equal(validCard.brand, "visa");

  // Invalid Luhn test card
  const invalidCard = validateCardNumber("4242 4242 4242 4243");
  assert.equal(invalidCard.valid, false);
});

test("Card expiry and CVC validation", () => {
  const now = new Date(2026, 5, 19); // Jun 2026
  assert.equal(formatExpiryInput("1228"), "12/28");
  assert.equal(validateExpiry("12/28", now).valid, true);
  assert.equal(validateExpiry("05/26", now).valid, false); // Past
  assert.equal(validateExpiry("13/28", now).valid, false); // Month 13

  assert.equal(validateCvc("123").valid, true);
  assert.equal(validateCvc("1234").valid, true);
  assert.equal(validateCvc("12").valid, false);
});
