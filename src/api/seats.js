import { getHallConfig } from "../features/immersive/halls/index.js";
import { computeSeatStatuses } from "../lib/availability.js";
import { respond, ApiError } from "./client.js";

/**
 * Parses showtime ID into components to determine hall configuration.
 * Format: cinemaId_movieId_date_HHmm_hallId
 * @param {string} showtimeId
 * @returns {string}
 */
function inferHallTypeFromId(showtimeId) {
  const parts = String(showtimeId).split("_");
  const hallId = parts[4] || "";
  if (hallId.startsWith("imax")) return "imax";
  if (hallId.startsWith("screenx")) return "screenx";
  if (hallId.startsWith("dc") || hallId.includes("directors")) return "directors-club";
  return "standard-2d";
}

/**
 * Returns the interactive seat map for a given showtime ID, merging any reserved seat IDs.
 * @param {string} showtimeId
 * @param {{ reservedSeatIds?: string[], signal?: AbortSignal }} [options]
 * @returns {Promise<import("./types.js").SeatMap>}
 */
export function getSeatMap(showtimeId, { reservedSeatIds = [], signal } = {}) {
  return respond(
    () => {
      if (!showtimeId) {
        throw new ApiError("invalid_request", "showtimeId is required", false);
      }

      const hallType = inferHallTypeFromId(showtimeId);
      const hallConfig = getHallConfig(hallType);
      const { statuses } = computeSeatStatuses(showtimeId, hallConfig.layout);

      // Merge user's already reserved seats from ticketsStore
      const reservedSet = new Set(reservedSeatIds);
      const seats = [];

      const totalSeatsPerRow = hallConfig.layout.sections.reduce((sum, s) => sum + s, 0);

      for (const row of hallConfig.layout.rows) {
        for (let num = 1; num <= totalSeatsPerRow; num++) {
          const id = `${row}${num}`;
          let status = statuses[id] || "available";
          if (reservedSet.has(id)) {
            status = "unavailable";
          }
          seats.push({
            id,
            row,
            number: num,
            status,
          });
        }
      }

      return {
        showtimeId,
        hallType,
        layout: hallConfig.layout,
        seats,
      };
    },
    { signal }
  );
}
