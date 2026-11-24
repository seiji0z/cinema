import experiencesData from "../data/experiences.json" with { type: "json" };
import faqsData from "../data/faqs.json" with { type: "json" };
import shopData from "../data/shop.json" with { type: "json" };
import cinemasData from "../data/cinemas.json" with { type: "json" };
import { respond } from "./client.js";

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
