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
