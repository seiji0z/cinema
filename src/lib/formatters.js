/**
 * Formats a number in Philippine Peso without decimal places.
 * e.g. 350 -> "₱350", 1000 -> "₱1,000"
 * @param {number} amount
 * @returns {string}
 */
export function formatPeso(amount) {
  const rounded = Math.round(Number(amount) || 0);
  return `₱${rounded.toLocaleString("en-US")}`;
}

/**
 * Formats 24-hour time "HH:mm" into 12-hour format "h:mm A".
 * e.g. "18:00" -> "6:00 PM", "09:30" -> "9:30 AM"
 * @param {string} timeStr
 * @returns {string}
 */
export function formatTime(timeStr) {
  if (!timeStr || typeof timeStr !== "string") return "";
  const [hStr, mStr] = timeStr.split(":");
  let hour = parseInt(hStr, 10);
  const minutes = mStr ? mStr.padStart(2, "0") : "00";
  if (isNaN(hour)) return timeStr;

  const ampm = hour >= 12 ? "PM" : "AM";
  hour = hour % 12;
  if (hour === 0) hour = 12;

  return `${hour}:${minutes} ${ampm}`;
}

/**
 * Formats movie runtime minutes into human readable text.
 * e.g. 90 -> "1 hr 30 min", 120 -> "2 hrs", 60 -> "1 hr", 45 -> "45 min"
 * @param {number} minutes
 * @returns {string}
 */
export function formatRuntime(minutes) {
  const m = Number(minutes) || 0;
  const hours = Math.floor(m / 60);
  const remMinutes = m % 60;

  if (hours > 0 && remMinutes > 0) {
    return `${hours} hr${hours > 1 ? "s" : ""} ${remMinutes} min`;
  }
  if (hours > 0) {
    return `${hours} hr${hours > 1 ? "s" : ""}`;
  }
  return `${remMinutes} min`;
}

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];
const FULL_MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const WEEKDAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const FULL_WEEKDAY_NAMES = [
  "Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday",
];

function parseLocalISODate(isoDate) {
  if (!isoDate || typeof isoDate !== "string") return null;
  const parts = isoDate.split("-").map((p) => parseInt(p, 10));
  if (parts.length !== 3 || parts.some(isNaN)) return null;
  const [year, month, day] = parts;
  return new Date(year, month - 1, day);
}

/**
 * Formats an ISO date string "YYYY-MM-DD" as local date "Fri, 19 Jun 2026".
 * Never parses as UTC to avoid timezone shift.
 * @param {string} isoDate
 * @returns {string}
 */
export function formatLongDate(isoDate) {
  const date = parseLocalISODate(isoDate);
  if (!date) return isoDate || "";
  const weekday = WEEKDAY_NAMES[date.getDay()];
  const monthName = MONTH_NAMES[date.getMonth()];
  return `${weekday}, ${date.getDate()} ${monthName} ${date.getFullYear()}`;
}

/**
 * Formats an ISO date string "YYYY-MM-DD" as "June 2026".
 * @param {string} isoDate
 * @returns {string}
 */
export function formatMonthYear(isoDate) {
  const date = parseLocalISODate(isoDate);
  if (!date) return "";
  return `${FULL_MONTH_NAMES[date.getMonth()]} ${date.getFullYear()}`;
}

/**
 * Formats an ISO date string "YYYY-MM-DD" as "Friday, 19 June".
 * @param {string} isoDate
 * @returns {string}
 */
export function formatWeekdayDayMonth(isoDate) {
  const date = parseLocalISODate(isoDate);
  if (!date) return "";
  return `${FULL_WEEKDAY_NAMES[date.getDay()]}, ${date.getDate()} ${FULL_MONTH_NAMES[date.getMonth()]}`;
}

/**
 * Formats distance in km to meters (< 1km) or km (>= 1km).
 * e.g. 0.85 -> "850 m", 3.24 -> "3.2 km"
 * @param {number} km
 * @returns {string}
 */
export function formatDistance(km) {
  const d = Number(km) || 0;
  if (d < 1) {
    return `${Math.round(d * 1000)} m`;
  }
  return `${d.toFixed(1)} km`;
}
