import { test } from "node:test";
import assert from "node:assert/strict";
import {
  computeSeatStatuses,
  summarizeAvailability,
  DEFAULT_LAYOUT,
} from "./availability.js";

test("computeSeatStatuses produces deterministic layout and consistent seatsLeft", () => {
  const showtimeId = "sm-megamall_godzilla_2026-06-20_1430_cinema-1";
  const result1 = computeSeatStatuses(showtimeId, DEFAULT_LAYOUT);
  const result2 = computeSeatStatuses(showtimeId, DEFAULT_LAYOUT);

  assert.deepEqual(result1, result2);
  assert.equal(result1.capacity, 84); // 7 rows x 12 seats

  // Count available seats in statuses map
  const actualAvailable = Object.values(result1.statuses).filter(
    (s) => s === "available"
  ).length;
  assert.equal(actualAvailable, result1.seatsLeft);

  // Level thresholds
  if (result1.seatsLeft === 0) {
    assert.equal(result1.level, "soldout");
  } else if (result1.seatsLeft / result1.capacity <= 0.15) {
    assert.equal(result1.level, "few");
  } else {
    assert.equal(result1.level, "available");
  }
});

test("summarizeAvailability accurately calculates capacity, seatsLeft and level", () => {
  const mockStatuses = {
    A1: "available",
    A2: "unavailable",
    A3: "available",
    A4: "unavailable",
  };
  const summary = summarizeAvailability(mockStatuses);
  assert.equal(summary.capacity, 4);
  assert.equal(summary.seatsLeft, 2);
  assert.equal(summary.level, "available");

  // All unavailable -> soldout
  const soldoutSummary = summarizeAvailability({ A1: "unavailable", A2: "unavailable" });
  assert.equal(soldoutSummary.seatsLeft, 0);
  assert.equal(soldoutSummary.level, "soldout");

  // 1 out of 10 available -> 10% <= 15% -> few
  const fewStatuses = {};
  for (let i = 1; i <= 10; i++) {
    fewStatuses[`A${i}`] = i === 1 ? "available" : "unavailable";
  }
  const fewSummary = summarizeAvailability(fewStatuses);
  assert.equal(fewSummary.seatsLeft, 1);
  assert.equal(fewSummary.level, "few");
});
