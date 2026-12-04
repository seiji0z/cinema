import { test } from "node:test";
import assert from "node:assert/strict";
import { generateBookingIcs } from "./ics.js";

test("generateBookingIcs generates valid VCALENDAR with Asia/Manila UTC conversion", () => {
  const ics = generateBookingIcs({
    reference: "SMC-7K2P9X",
    createdAt: "2026-06-18T10:00:00.000Z",
    movie: {
      id: "2-valid-ids",
      title: "2 Valid IDs",
      runtimeMinutes: 90,
    },
    cinema: {
      name: "SM Aura Premier",
      address: "BGC, Taguig",
    },
    showtime: {
      date: "2026-06-19",
      time: "18:00",
      formatLabel: "Standard 2D",
      hallName: "Cinema 3",
    },
    seatIds: ["E7", "E6"],
  });

  assert.match(ics, /BEGIN:VCALENDAR/);
  assert.match(ics, /BEGIN:VEVENT/);
  // 18:00 Manila (UTC+8) = 10:00 UTC
  assert.match(ics, /DTSTART:20260619T100000Z/);
  // +90 mins = 11:30 UTC
  assert.match(ics, /DTEND:20260619T113000Z/);
  assert.match(ics, /SUMMARY:SM Cinema: 2 Valid IDs/);
  assert.match(ics, /Seats: E6\\, E7/);
  assert.match(ics, /END:VCALENDAR/);
});
