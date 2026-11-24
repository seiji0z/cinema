/**
 * Validates an email address and returns canonical lowercase form.
 * @param {string} raw
 * @returns {{ valid: boolean, value: string, message?: string }}
 */
export function validateEmail(raw) {
  const value = String(raw || "").trim().toLowerCase();
  if (!value) {
    return { valid: false, value: "", message: "Email is required." };
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(value)) {
    return { valid: false, value, message: "Please enter a valid email address." };
  }
  return { valid: true, value };
}

/**
 * Returns evaluation of the 4 standard password rules for display.
 * @param {string} pw
 * @returns {{ id: "upper" | "lower" | "number" | "length", label: string, passed: boolean }[]}
 */
export function getPasswordRules(pw) {
  const str = String(pw || "");
  return [
    { id: "length", label: "At least 8 characters", passed: str.length >= 8 },
    { id: "upper", label: "At least one uppercase letter", passed: /[A-Z]/.test(str) },
    { id: "lower", label: "At least one lowercase letter", passed: /[a-z]/.test(str) },
    { id: "number", label: "At least one number", passed: /[0-9]/.test(str) },
  ];
}

/**
 * Validates password against all rules.
 * @param {string} raw
 * @returns {{ valid: boolean, value: string, message?: string }}
 */
export function validatePassword(raw) {
  const value = String(raw || "");
  const rules = getPasswordRules(value);
  const failed = rules.find((r) => !r.passed);
  if (failed) {
    return { valid: false, value, message: failed.label };
  }
  return { valid: true, value };
}

/**
 * Validates a non-empty name string.
 * @param {string} raw
 * @returns {{ valid: boolean, value: string, message?: string }}
 */
export function validateName(raw) {
  const value = String(raw || "").trim();
  if (!value) {
    return { valid: false, value: "", message: "Name is required." };
  }
  if (value.length < 2) {
    return { valid: false, value, message: "Name must be at least 2 characters." };
  }
  return { valid: true, value };
}

/**
 * Auto-inserts slashes into raw birthdate input (MM/DD/YYYY).
 * @param {string} raw
 * @returns {string}
 */
export function formatBirthDateInput(raw) {
  const digits = String(raw || "").replace(/\D/g, "").slice(0, 8);
  if (digits.length <= 2) return digits;
  if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
  return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
}

/**
 * Validates birthdate string (MM/DD/YYYY), ensuring valid calendar date, not in future, at least 13 yrs old.
 * @param {string} raw
 * @param {Date} [now=new Date()]
 * @returns {{ valid: boolean, value: string, message?: string }}
 */
export function validateBirthDate(raw, now = new Date()) {
  const value = String(raw || "").trim();
  const match = value.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (!match) {
    return { valid: false, value, message: "Enter date as MM/DD/YYYY." };
  }

  const month = parseInt(match[1], 10);
  const day = parseInt(match[2], 10);
  const year = parseInt(match[3], 10);

  if (month < 1 || month > 12) {
    return { valid: false, value, message: "Invalid month." };
  }

  const daysInMonth = new Date(year, month, 0).getDate();
  if (day < 1 || day > daysInMonth) {
    return { valid: false, value, message: "Invalid day for this month." };
  }

  const birthDate = new Date(year, month - 1, day);
  if (birthDate.getTime() > now.getTime()) {
    return { valid: false, value, message: "Birthdate cannot be in the future." };
  }

  // Calculate age
  let age = now.getFullYear() - birthDate.getFullYear();
  const monthDiff = now.getMonth() - birthDate.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && now.getDate() < birthDate.getDate())) {
    age--;
  }

  if (age < 13) {
    return { valid: false, value, message: "You must be at least 13 years old to register." };
  }

  return { valid: true, value };
}

/**
 * Normalizes any forgiving Philippine mobile input to canonical 10-digit format starting with 9.
 * Accepts "9123456789", "09123456789", "+639123456789", "63 912 345 6789", etc.
 * @param {string} raw
 * @returns {{ valid: boolean, value: string, message?: string }}
 */
export function normalizeMobilePH(raw) {
  let cleaned = String(raw || "").replace(/\D/g, "");

  if (cleaned.startsWith("63") && cleaned.length === 12) {
    cleaned = cleaned.slice(2);
  } else if (cleaned.startsWith("09") && cleaned.length === 11) {
    cleaned = cleaned.slice(1);
  }

  if (cleaned.length === 10 && cleaned.startsWith("9")) {
    return { valid: true, value: cleaned };
  }

  return {
    valid: false,
    value: cleaned,
    message: "Enter a valid 10-digit mobile number starting with 9.",
  };
}

/**
 * Formats canonical 10-digit mobile number for display: "912 345 6789".
 * @param {string} canonical10Digits
 * @returns {string}
 */
export function formatMobilePH(canonical10Digits) {
  const digits = String(canonical10Digits || "").replace(/\D/g, "");
  if (digits.length !== 10) return canonical10Digits;
  return `${digits.slice(0, 3)} ${digits.slice(3, 6)} ${digits.slice(6)}`;
}

/**
 * Formats card number input into groups of 4 digits.
 * @param {string} raw
 * @returns {string}
 */
export function formatCardNumber(raw) {
  const digits = String(raw || "").replace(/\D/g, "").slice(0, 19);
  return digits.replace(/(\d{4})(?=\d)/g, "$1 ").trim();
}

/**
 * Detects card brand from number prefix.
 * @param {string} raw
 * @returns {"visa" | "mastercard" | "amex" | "unknown"}
 */
export function detectCardBrand(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (/^4/.test(digits)) return "visa";
  if (/^(5[1-5]|2[2-7])/.test(digits)) return "mastercard";
  if (/^3[47]/.test(digits)) return "amex";
  return "unknown";
}

/**
 * Validates card number using the Luhn checksum algorithm.
 * @param {string} raw
 * @returns {{ valid: boolean, value: string, brand: string, message?: string }}
 */
export function validateCardNumber(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  const brand = detectCardBrand(digits);

  if (digits.length < 13 || digits.length > 19) {
    return { valid: false, value: digits, brand, message: "Invalid card length." };
  }

  let sum = 0;
  let alternate = false;
  for (let i = digits.length - 1; i >= 0; i--) {
    let n = parseInt(digits.charAt(i), 10);
    if (alternate) {
      n *= 2;
      if (n > 9) n -= 9;
    }
    sum += n;
    alternate = !alternate;
  }

  if (sum % 10 !== 0) {
    return { valid: false, value: digits, brand, message: "Invalid card number." };
  }

  return { valid: true, value: digits, brand };
}

/**
 * Auto-inserts slash for card expiry input (MM/YY).
 * @param {string} raw
 * @returns {string}
 */
export function formatExpiryInput(raw) {
  const digits = String(raw || "").replace(/\D/g, "").slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

/**
 * Validates card expiry MM/YY and ensures it is not in the past.
 * @param {string} raw
 * @param {Date} [now=new Date()]
 * @returns {{ valid: boolean, value: string, message?: string }}
 */
export function validateExpiry(raw, now = new Date()) {
  const value = String(raw || "").trim();
  const match = value.match(/^(\d{2})\/(\d{2})$/);
  if (!match) {
    return { valid: false, value, message: "Enter expiry as MM/YY." };
  }

  const month = parseInt(match[1], 10);
  const year2Digit = parseInt(match[2], 10);

  if (month < 1 || month > 12) {
    return { valid: false, value, message: "Invalid month." };
  }

  const fullYear = 2000 + year2Digit;
  const currentYear = now.getFullYear();
  const currentMonth = now.getMonth() + 1;

  if (fullYear < currentYear || (fullYear === currentYear && month < currentMonth)) {
    return { valid: false, value, message: "Card has expired." };
  }

  return { valid: true, value };
}

/**
 * Validates card CVC (3 digits for Visa/Mastercard, 3-4 for Amex).
 * @param {string} raw
 * @returns {{ valid: boolean, value: string, message?: string }}
 */
export function validateCvc(raw) {
  const digits = String(raw || "").replace(/\D/g, "");
  if (digits.length < 3 || digits.length > 4) {
    return { valid: false, value: digits, message: "Enter 3 or 4-digit CVC." };
  }
  return { valid: true, value: digits };
}
