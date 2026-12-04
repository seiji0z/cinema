import { test } from "node:test";
import assert from "node:assert/strict";
import {
  formatPeso,
  formatTime,
  formatRuntime,
  formatLongDate,
  formatMonthYear,
  formatWeekdayDayMonth,
  formatDistance,
} from "./formatters.js";

test("formatPeso formats numbers to Philippine Peso string", () => {
  assert.equal(formatPeso(350), "₱350");
  assert.equal(formatPeso(1000), "₱1,000");
  assert.equal(formatPeso(550.5), "₱551");
  assert.equal(formatPeso(0), "₱0");
});

test("formatTime converts 24h to 12h time with AM/PM", () => {
  assert.equal(formatTime("18:00"), "6:00 PM");
  assert.equal(formatTime("09:30"), "9:30 AM");
  assert.equal(formatTime("12:00"), "12:00 PM");
  assert.equal(formatTime("00:00"), "12:00 AM");
});

test("formatRuntime formats runtime minutes to human text", () => {
  assert.equal(formatRuntime(90), "1 hr 30 min");
  assert.equal(formatRuntime(120), "2 hrs");
  assert.equal(formatRuntime(60), "1 hr");
  assert.equal(formatRuntime(45), "45 min");
});

test("formatLongDate parses ISO as local date without UTC offset shift", () => {
  assert.equal(formatLongDate("2026-06-19"), "Fri, 19 Jun 2026");
  assert.equal(formatLongDate("2026-01-01"), "Thu, 1 Jan 2026");
});

test("formatMonthYear and formatWeekdayDayMonth format local dates", () => {
  assert.equal(formatMonthYear("2026-06-19"), "June 2026");
  assert.equal(formatWeekdayDayMonth("2026-06-19"), "Friday, 19 June");
});

test("formatDistance formats meters and kilometers", () => {
  assert.equal(formatDistance(0.85), "850 m");
  assert.equal(formatDistance(3.24), "3.2 km");
  assert.equal(formatDistance(12), "12.0 km");
});
