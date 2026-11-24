import { respond, ApiError } from "./client.js";

const USERS_STORAGE_KEY = "smc-users";

// In-memory fallback if localStorage is absent (e.g. node environment)
const memoryStore = new Map();

function getStorageItem(key) {
  if (typeof localStorage !== "undefined") {
    return localStorage.getItem(key);
  }
  return memoryStore.get(key) || null;
}

function setStorageItem(key, value) {
  if (typeof localStorage !== "undefined") {
    localStorage.setItem(key, value);
  } else {
    memoryStore.set(key, value);
  }
}

/**
 * Hashes passwords with SubtleCrypto SHA-256 before storing.
 * NOTE: Mock security only for frontend prototype.
 * @param {string} password
 * @returns {Promise<string>}
 */
async function hashPassword(password) {
  const encoder = new TextEncoder();
  const data = encoder.encode(password);
  const hashBuffer = await crypto.subtle.digest("SHA-256", data);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

/**
 * Initializes default demo account in localStorage if not already present.
 */
async function ensureDemoAccount() {
  try {
    const raw = getStorageItem(USERS_STORAGE_KEY);
    const users = raw ? JSON.parse(raw) : [];
    const hasDemo = users.some((u) => u.email === "demo@smcinema.test");

    if (!hasDemo) {
      const demoHash = await hashPassword("Demo1234");
      users.push({
        id: "usr_demo",
        email: "demo@smcinema.test",
        passwordHash: demoHash,
        firstName: "Demo",
        lastName: "User",
        birthDate: "01/01/1995",
        createdAt: new Date().toISOString(),
      });
      setStorageItem(USERS_STORAGE_KEY, JSON.stringify(users));
    }
  } catch {
    // Ignore storage errors in demo environment
  }
}

/**
 * Signs up a new customer account.
 * @param {{
 *   email: string,
 *   password: string,
 *   firstName: string,
 *   lastName: string,
 *   birthDate?: string,
 *   marketingOptIn?: boolean,
 *   signal?: AbortSignal
 * }} params
 * @returns {Promise<import("./types.js").User>}
 */
export function signUp({
  email,
  password,
  firstName,
  lastName,
  birthDate,
  marketingOptIn = false,
  signal,
} = {}) {
  return respond(
    async () => {
      await ensureDemoAccount();
      const cleanEmail = String(email || "").trim().toLowerCase();

      const raw = getStorageItem(USERS_STORAGE_KEY);
      const users = raw ? JSON.parse(raw) : [];

      if (users.some((u) => u.email === cleanEmail)) {
        throw new ApiError(
          "email_taken",
          "An account with this email already exists.",
          false
        );
      }

      const passwordHash = await hashPassword(password);
      const id = `usr_${Date.now()}`;
      const newUser = {
        id,
        email: cleanEmail,
        passwordHash,
        firstName: firstName.trim(),
        lastName: lastName.trim(),
        birthDate,
        marketingOptIn,
        createdAt: new Date().toISOString(),
      };

      users.push(newUser);
      setStorageItem(USERS_STORAGE_KEY, JSON.stringify(users));

      return {
        id: newUser.id,
        email: newUser.email,
        firstName: newUser.firstName,
        lastName: newUser.lastName,
      };
    },
    { signal }
  );
}

/**
 * Authenticates user credentials.
 * @param {{ email: string, password: string, signal?: AbortSignal }} params
 * @returns {Promise<import("./types.js").User>}
 */
export function signIn({ email, password, signal } = {}) {
  return respond(
    async () => {
      await ensureDemoAccount();
      const cleanEmail = String(email || "").trim().toLowerCase();
      const passwordHash = await hashPassword(password);

      const raw = getStorageItem(USERS_STORAGE_KEY);
      const users = raw ? JSON.parse(raw) : [];

      const user = users.find(
        (u) => u.email === cleanEmail && u.passwordHash === passwordHash
      );

      if (!user) {
        throw new ApiError("auth_failed", "Email or password is incorrect.", false);
      }

      return {
        id: user.id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
      };
    },
    { signal }
  );
}

/**
 * Signs out current session.
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<{ success: boolean }>}
 */
export function signOut({ signal } = {}) {
  return respond(() => ({ success: true }), { signal });
}
