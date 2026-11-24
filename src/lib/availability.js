import { createRng } from "./seeded.js";

/**
 * Default standard hall layout: 7 rows x 12 seats = 84 total seats
 */
export const DEFAULT_LAYOUT = {
  rows: ["A", "B", "C", "D", "E", "F", "G"],
  sections: [3, 6, 3],
};

/**
 * Computes deterministic seat availability and occupancy levels for a given showtime.
 * @param {string} showtimeId
 * @param {typeof DEFAULT_LAYOUT} [layout]
 * @returns {{ statuses: Record<string, "available" | "unavailable">, seatsLeft: number, capacity: number, level: "available" | "few" | "soldout" }}
 */
export function computeSeatStatuses(showtimeId, layout = DEFAULT_LAYOUT) {
  const rng = createRng(showtimeId);
  const totalSeatsPerRow = layout.sections.reduce((sum, s) => sum + s, 0);
  const allSeatIds = [];

  for (const row of layout.rows) {
    for (let num = 1; num <= totalSeatsPerRow; num++) {
      allSeatIds.push(`${row}${num}`);
    }
  }

  const capacity = allSeatIds.length;
  const roll = rng();

  let targetUnavailableCount;
  if (roll < 0.04) {
    // 4%: completely sold out
    targetUnavailableCount = capacity;
  } else if (roll < 0.10) {
    // 6%: nearly full (<= 12% seats left, at least 1 left)
    const maxAvailable = Math.max(1, Math.floor(capacity * 0.12));
    const targetAvailable = 1 + Math.floor(rng() * maxAvailable);
    targetUnavailableCount = capacity - targetAvailable;
  } else {
    // 90%: occupancy between 15% and 85%
    const occupancyRate = 0.15 + rng() * 0.70;
    targetUnavailableCount = Math.round(capacity * occupancyRate);
  }

  // Shuffle all seat IDs deterministically using Fisher-Yates with rng
  const shuffled = [...allSeatIds];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const temp = shuffled[i];
    shuffled[i] = shuffled[j];
    shuffled[j] = temp;
  }

  const unavailableSet = new Set(shuffled.slice(0, targetUnavailableCount));
  const statuses = {};

  for (const seatId of allSeatIds) {
    statuses[seatId] = unavailableSet.has(seatId) ? "unavailable" : "available";
  }

  const seatsLeft = capacity - targetUnavailableCount;
  let level = "available";
  if (seatsLeft === 0) {
    level = "soldout";
  } else if (seatsLeft / capacity <= 0.15) {
    level = "few";
  }

  return { statuses, seatsLeft, capacity, level };
}

/**
 * Summarizes availability counts and level from a statuses map.
 * @param {Record<string, "available" | "unavailable">} statuses
 * @returns {{ seatsLeft: number, capacity: number, level: "available" | "few" | "soldout" }}
 */
export function summarizeAvailability(statuses) {
  const seatIds = Object.keys(statuses);
  const capacity = seatIds.length;
  let seatsLeft = 0;

  for (let i = 0; i < capacity; i++) {
    if (statuses[seatIds[i]] === "available") {
      seatsLeft++;
    }
  }

  let level = "available";
  if (seatsLeft === 0) {
    level = "soldout";
  } else if (capacity > 0 && seatsLeft / capacity <= 0.15) {
    level = "few";
  }

  return { seatsLeft, capacity, level };
}
