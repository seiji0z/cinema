import cinemasData from "../data/cinemas.json" with { type: "json" };
import moviesData from "../data/movies.json" with { type: "json" };
import { respond, ApiError } from "./client.js";

/**
 * Fetches all cinemas, optionally filtered by region.
 * @param {{ region?: string, signal?: AbortSignal }} [options]
 * @returns {Promise<import("./types.js").Cinema[]>}
 */
export function getCinemas({ region, signal } = {}) {
  return respond(
    () => {
      if (region) {
        return cinemasData.filter((c) => c.region.toLowerCase() === region.toLowerCase());
      }
      return cinemasData;
    },
    { signal }
  );
}

/**
 * Fetches a single cinema by ID.
 * @param {string} id
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<import("./types.js").Cinema>}
 */
export function getCinema(id, { signal } = {}) {
  return respond(
    () => {
      const cinema = cinemasData.find((c) => c.id === id);
      if (!cinema) {
        throw new ApiError("not_found", `Cinema with ID "${id}" was not found.`, false);
      }
      return cinema;
    },
    { signal }
  );
}

/**
 * Fetches all cinemas currently screening a specific movie.
 * @param {string} movieId
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<import("./types.js").Cinema[]>}
 */
export function getCinemasForMovie(movieId, { signal } = {}) {
  return respond(
    () => {
      const movie = moviesData.find((item) => item.id === movieId);
      if (movie?.status === "soon") {
        return cinemasData.filter((cinema) =>
          cinema.halls.some((hall) => movie.hallTypes.includes(hall.type))
        );
      }

      return cinemasData.filter((cinema) => cinema.movieIds.includes(movieId));
    },
    { signal }
  );
}
