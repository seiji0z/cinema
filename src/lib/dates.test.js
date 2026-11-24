import { test } from "node:test";
import assert from "node:assert/strict";
import { toISODate, getNextDays, isPast } from "./dates.js";

test("toISODate converts Date to local YYYY-MM-DD", () => {
  const d = new Date(2026, 5, 19); // 19 Jun 2026
  assert.equal(toISODate(d), "2026-06-19");
});

test("getNextDays returns consecutive days from start date", () => {
  const base = new Date(2026, 5, 19, 10, 0, 0); // Friday, 19 Jun 2026
  const days = getNextDays(7, base);

  assert.equal(days.length, 7);
  assert.equal(days[0].iso, "2026-06-19");
  assert.equal(days[0].weekday, "Fri");
  assert.equal(days[0].day, 19);
  assert.equal(days[0].month, "Jun");
  assert.equal(days[0].isToday, true);

  assert.equal(days[1].iso, "2026-06-20");
  assert.equal(days[1].weekday, "Sat");
  assert.equal(days[1].day, 20);
  assert.equal(days[1].isToday, false);

  assert.equal(days[6].iso, "2026-06-25");
});

test("isPast checks showtime against current time", () => {
  const now = new Date(2026, 5, 19, 14, 0, 0); // 19 Jun 2026, 2:00 PM
  assert.equal(isPast("2026-06-19", "13:30", now), true);
  assert.equal(isPast("2026-06-19", "14:30", now), false);
  assert.equal(isPast("2026-06-18", "21:00", now), true);
  assert.equal(isPast("2026-06-20", "10:00", now), false);
});
