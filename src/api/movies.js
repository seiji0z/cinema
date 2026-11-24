import moviesData from "../data/movies.json" with { type: "json" };
import { respond, ApiError } from "./client.js";

/**
 * Fetches all movies filtered by status ("now" | "soon").
 * @param {{ status?: "now" | "soon", signal?: AbortSignal }} [options]
 * @returns {Promise<import("./types.js").Movie[]>}
 */
export function getMovies({ status = "now", signal } = {}) {
  return respond(
    () => {
      return moviesData.filter((m) => m.status === status);
    },
    { signal }
  );
}

/**
 * Fetches a single movie by its ID.
 * @param {string} id
 * @param {{ signal?: AbortSignal }} [options]
 * @returns {Promise<import("./types.js").Movie>}
 */
export function getMovie(id, { signal } = {}) {
  return respond(
    () => {
      const movie = moviesData.find((m) => m.id === id);
      if (!movie) {
        throw new ApiError("not_found", `Movie with ID "${id}" was not found.`, false);
      }
      return movie;
    },
    { signal }
  );
}
