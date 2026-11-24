const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];
const WEEKDAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

/**
 * Converts a Date object to local "YYYY-MM-DD" string.
 * @param {Date} date
 * @returns {string}
 */
export function toISODate(date) {
  const d = date instanceof Date ? date : new Date(date);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/**
 * Returns an array of the next `count` days starting from `from`.
 * @param {number} [count=7]
 * @param {Date} [from=new Date()]
 * @returns {{ iso: string, weekday: string, day: number, month: string, isToday: boolean }[]}
 */
export function getNextDays(count = 7, from = new Date()) {
  const days = [];
  const base = new Date(from.getFullYear(), from.getMonth(), from.getDate());
  const todayIso = toISODate(from);

  for (let i = 0; i < count; i++) {
    const current = new Date(base);
    current.setDate(base.getDate() + i);

    const iso = toISODate(current);
    days.push({
      iso,
      weekday: WEEKDAY_NAMES[current.getDay()],
      day: current.getDate(),
      month: MONTH_NAMES[current.getMonth()],
      isToday: iso === todayIso,
    });
  }

  return days;
}

/**
 * Checks if a given showtime (isoDate + timeHHmm) is in the past relative to `now`.
 * @param {string} isoDate - "YYYY-MM-DD"
 * @param {string} timeHHmm - "HH:mm"
 * @param {Date} [now=new Date()]
 * @returns {boolean}
 */
export function isPast(isoDate, timeHHmm, now = new Date()) {
  if (!isoDate || !timeHHmm) return false;
  const [year, month, day] = isoDate.split("-").map(Number);
  const [hour, minute] = timeHHmm.split(":").map(Number);
  if ([year, month, day, hour, minute].some(isNaN)) return false;

  const showtimeDate = new Date(year, month - 1, day, hour, minute, 0, 0);
  return showtimeDate.getTime() < now.getTime();
}
