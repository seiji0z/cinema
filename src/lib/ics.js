/**
 * Formats a UTC epoch timestamp in milliseconds to RFC 5545 UTC datetime (YYYYMMDDTHHMMSSZ).
 * @param {number} ms
 * @returns {string}
 */
function formatIcsUtc(ms) {
  return new Date(ms).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
}

/**
 * Escapes special ICS text characters (backslash, semicolon, comma, newline).
 * @param {string} value
 * @returns {string}
 */
function escapeIcsText(value) {
  return String(value || "")
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

/**
 * Builds an RFC 5545 .ics calendar payload for a confirmed booking.
 * Assumes showtime date/time are in Asia/Manila (UTC+8).
 *
 * @param {import("../api/types.js").Booking} booking
 * @returns {string}
 */
export function generateBookingIcs(booking) {
  const dateStr = booking?.showtime?.date || "";
  const timeStr = booking?.showtime?.time || "12:00";
  const [y, m, d] = dateStr.split("-").map(Number);
  const [hh, mm] = timeStr.split(":").map(Number);

  const validDate = ![y, m, d, hh, mm].some(isNaN);
  // Asia/Manila is UTC+8
  const startMs = validDate ? Date.UTC(y, m - 1, d, hh - 8, mm, 0) : Date.now();
  const durationMinutes = Number(booking?.movie?.runtimeMinutes) || 120;
  const endMs = startMs + durationMinutes * 60_000;
  const stampMs = booking?.createdAt ? Date.parse(booking.createdAt) || Date.now() : Date.now();

  const seats = Array.isArray(booking?.seatIds) ? [...booking.seatIds].sort().join(", ") : "";
  const summary = `SM Cinema: ${booking?.movie?.title || "Movie Screening"}`;
  const location = [booking?.cinema?.name, booking?.cinema?.address].filter(Boolean).join(", ");
  const description = [
    `Booking Reference: ${booking?.reference || ""}`,
    seats ? `Seats: ${seats}` : "",
    booking?.showtime?.formatLabel && booking?.showtime?.hallName
      ? `${booking.showtime.formatLabel} - ${booking.showtime.hallName}`
      : "",
  ]
    .filter(Boolean)
    .join("\n");

  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//SM Cinema Redesign//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${escapeIcsText(booking?.reference || "booking")}@smcinema.demo`,
    `DTSTAMP:${formatIcsUtc(stampMs)}`,
    `DTSTART:${formatIcsUtc(startMs)}`,
    `DTEND:${formatIcsUtc(endMs)}`,
    `SUMMARY:${escapeIcsText(summary)}`,
    `LOCATION:${escapeIcsText(location)}`,
    `DESCRIPTION:${escapeIcsText(description)}`,
    "STATUS:CONFIRMED",
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return lines.join("\r\n");
}

/**
 * Triggers a browser file download for a booking's .ics calendar invite.
 * @param {import("../api/types.js").Booking} booking
 */
export function downloadBookingIcs(booking) {
  if (typeof window === "undefined") return;
  const content = generateBookingIcs(booking);
  const blob = new Blob([content], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `${booking?.reference || "sm-cinema-ticket"}.ics`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
