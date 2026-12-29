/** Universal Time helpers. Nothing here reads the visitor's or the server's time zone. */

/** Julian Day (UT) for a UTC instant in milliseconds. */
export function julianDay(utcMs: number): number {
  return utcMs / 86_400_000 + 2_440_587.5;
}

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

const pad = (n: number) => String(n).padStart(2, "0");

export const MIN_TRANSIT_YEAR = 1800;
export const MAX_TRANSIT_YEAR = 2400;

/** Noon UT for a YYYY-MM-DD date within the ephemeris data files. */
export function utcMsForTransitDate(date: string): number {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(date);
  if (!match) throw new Error("Invalid transit date.");

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < MIN_TRANSIT_YEAR || year > MAX_TRANSIT_YEAR) {
    throw new Error("Transit date is outside the ephemeris data range.");
  }

  const utcMs = Date.UTC(year, month - 1, day, 12);
  const d = new Date(utcMs);
  if (
    d.getUTCFullYear() !== year ||
    d.getUTCMonth() !== month - 1 ||
    d.getUTCDate() !== day
  ) {
    throw new Error("Invalid transit date.");
  }
  return utcMs;
}

/** "Tuesday, 29 December 2026" for an ISO instant, always in UT. */
export function formatUtDate(iso: string): string {
  const d = new Date(iso);
  return `${WEEKDAYS[d.getUTCDay()] ?? ""}, ${d.getUTCDate()} ${MONTHS[d.getUTCMonth()] ?? ""} ${d.getUTCFullYear()}`;
}

/** "21:19:05 UT" for an ISO instant, always in UT. */
export function formatUtTime(iso: string): string {
  const d = new Date(iso);
  return `${pad(d.getUTCHours())}:${pad(d.getUTCMinutes())}:${pad(d.getUTCSeconds())} UT`;
}

/** "29 Dec 2026, 21:19:05 UT" for an ISO instant, always in UT. */
export function formatUtStamp(iso: string): string {
  const d = new Date(iso);
  const month = (MONTHS[d.getUTCMonth()] ?? "").slice(0, 3);
  return `${d.getUTCDate()} ${month} ${d.getUTCFullYear()}, ${formatUtTime(iso)}`;
}

/** "29 Dec 2026" for an ISO instant, always in UT. */
export function formatUtDateShort(iso: string): string {
  const d = new Date(iso);
  const month = (MONTHS[d.getUTCMonth()] ?? "").slice(0, 3);
  return `${d.getUTCDate()} ${month} ${d.getUTCFullYear()}`;
}
