import cinemasData from "../data/cinemas.json" with { type: "json" };
import moviesData from "../data/movies.json" with { type: "json" };
import { HALL_TYPES } from "../lib/constants.js";
import { computeSeatStatuses } from "../lib/availability.js";
import { getHallConfig } from "../features/immersive/halls/index.js";
import { isPast } from "../lib/dates.js";
import { respond, ApiError } from "./client.js";

/**
 * Generates showtime instances for a specific hall, movie, cinema, and date.
 * Slots are dynamically computed, never stored.
 */
function generateHallShowtimes(cinema, movie, hall, date) {
  const isDirectorsClub = hall.type === "directors-club";
  const intervalMinutes = isDirectorsClub ? 180 : 165; // 3h vs 2h45

  // Deterministic starting offset based on hall ID
  let startMinute = 630; // 10:30 AM default
  if (hall.id.includes("2")) startMinute = 675; // 11:15 AM
  if (hall.id.includes("imax")) startMinute = 660; // 11:00 AM
  if (hall.id.includes("dc") || isDirectorsClub) startMinute = 720; // 12:00 PM

  const showtimes = [];
  const maxMinute = 1305; // 21:45 (9:45 PM)

  for (let m = startMinute; m <= maxMinute; m += intervalMinutes) {
    const hours = Math.floor(m / 60);
    const minutes = m % 60;
    const timeHHmm = `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
    const timeCompact = `${String(hours).padStart(2, "0")}${String(minutes).padStart(2, "0")}`;

    const showtimeId = [cinema.id, movie.id, date, timeCompact, hall.id].join("_");
    const hallConfig = getHallConfig(hall.type);
    const { seatsLeft, capacity, level } = computeSeatStatuses(
      showtimeId,
      hallConfig.layout
    );

    const past = isPast(date, timeHHmm);
    const status = past ? "past" : level;

    const hallTypeInfo = HALL_TYPES[hall.type] || {
      label: hall.type,
      price: 350,
    };

    showtimes.push({
      id: showtimeId,
      cinemaId: cinema.id,
      movieId: movie.id,
      date,
      time: timeHHmm,
      hallId: hall.id,
      hallName: hall.name,
      hallType: hall.type,
      formatLabel: hallTypeInfo.label,
      price: hallTypeInfo.price,
      seatsLeft,
      capacity,
      status,
    });
  }

  return showtimes;
}

/**
 * Gets showtimes grouped by hall for a given cinema, movie, and date.
 * @param {{ cinemaId: string, movieId: string, date: string, signal?: AbortSignal }} options
 * @returns {Promise<import("./types.js").ShowtimeGroup[]>}
 */
export function getShowtimes({ cinemaId, movieId, date, signal } = {}) {
  return respond(
    () => {
      const cinema = cinemasData.find((c) => c.id === cinemaId);
      if (!cinema) {
        throw new ApiError("not_found", `Cinema "${cinemaId}" not found.`, false);
      }
      const movie = moviesData.find((m) => m.id === movieId);
      if (!movie) {
        throw new ApiError("not_found", `Movie "${movieId}" not found.`, false);
      }
      if (movie.status === "soon" && date < movie.releaseDate) {
        return [];
      }

      // Filter cinema halls whose type is compatible with this movie's formats
      const matchingHalls = cinema.halls.filter((hall) =>
        movie.hallTypes.includes(hall.type)
      );

      const groups = matchingHalls.map((hall) => {
        const hallTypeInfo = HALL_TYPES[hall.type] || {
          label: hall.type,
          price: 350,
        };
        const showtimes = generateHallShowtimes(cinema, movie, hall, date);

        return {
          hallId: hall.id,
          hallName: hall.name,
          hallType: hall.type,
          formatLabel: hallTypeInfo.label,
          price: hallTypeInfo.price,
          showtimes,
        };
      });

      return groups;
    },
    { signal }
  );
}

/**
 * Gets all movie showtime groups for a specific cinema and date (used by Cinema Detail).
 * @param {{ cinemaId: string, date: string, signal?: AbortSignal }} options
 * @returns {Promise<{ movie: import("./types.js").Movie, groups: import("./types.js").ShowtimeGroup[] }[]>}
 */
export function getCinemaShowtimes({ cinemaId, date, signal } = {}) {
  return respond(
    () => {
      const cinema = cinemasData.find((c) => c.id === cinemaId);
      if (!cinema) {
        throw new ApiError("not_found", `Cinema "${cinemaId}" not found.`, false);
      }

      const results = [];
      for (const movieId of cinema.movieIds) {
        const movie = moviesData.find((m) => m.id === movieId);
        if (!movie) continue;

        const matchingHalls = cinema.halls.filter((hall) =>
          movie.hallTypes.includes(hall.type)
        );

        const groups = matchingHalls.map((hall) => {
          const hallTypeInfo = HALL_TYPES[hall.type] || {
            label: hall.type,
            price: 350,
          };
          const showtimes = generateHallShowtimes(cinema, movie, hall, date);

          return {
            hallId: hall.id,
            hallName: hall.name,
            hallType: hall.type,
            formatLabel: hallTypeInfo.label,
            price: hallTypeInfo.price,
            showtimes,
          };
        });

        results.push({ movie, groups });
      }

      return results;
    },
    { signal }
  );
}
