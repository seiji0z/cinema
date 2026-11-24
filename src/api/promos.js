import promosData from "../data/promos.json" with { type: "json" };
import { respond, ApiError } from "./client.js";

/**
 * Validates a promo discount code.
 * @param {string} code
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<import("./types.js").Promo>}
 */
export function validatePromo(code, { signal } = {}) {
  return respond(
    () => {
      const clean = String(code || "").trim().toUpperCase();
      const match = promosData.find((p) => p.code.toUpperCase() === clean);
      if (!match) {
        throw new ApiError("invalid_promo", "That promo code isn't valid.", false);
      }
      return match;
    },
    { signal }
  );
}
