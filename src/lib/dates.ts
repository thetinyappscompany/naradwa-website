// Dates as the site prints them. Read in UTC, so a build in any time zone prints the same day.
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

/** "6 December 2026": no leading zero, the month in full. */
export function longDate(d: Date): string {
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

/** "2026-12-06", for a <time datetime>. */
export function isoDate(d: Date): string {
  return d.toISOString().slice(0, 10);
}
