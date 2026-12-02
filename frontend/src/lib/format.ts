// Formatting is done by hand so output is identical on every server and browser
// (Intl month abbreviations differ between ICU versions, e.g. "Sep" vs "Sept").

const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const TIME_ZONE_OFFSET_MINUTES = 5 * 60; // Pakistan Standard Time (UTC+5), no daylight saving

function inPakistan(iso: string): Date {
  const date = new Date(iso);
  return new Date(date.getTime() + TIME_ZONE_OFFSET_MINUTES * 60_000);
}

/** "Nov 2026" */
export function formatMonthYear(iso: string): string {
  const d = inPakistan(iso);
  return `${MONTHS[d.getUTCMonth()].slice(0, 3)} ${d.getUTCFullYear()}`;
}

/** "14 November 2026" */
export function formatFullDate(iso: string): string {
  const d = inPakistan(iso);
  return `${d.getUTCDate()} ${MONTHS[d.getUTCMonth()]} ${d.getUTCFullYear()}`;
}

export function pluralise(count: number, word: string): string {
  return `${count} ${word}${count === 1 ? "" : "s"}`;
}
