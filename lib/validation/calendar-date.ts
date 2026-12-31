const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

/** True for a real YYYY-MM-DD day: 2026-02-30 and year 0000 fail, as they do in the API. */
export function isCalendarDate(value: string): boolean {
  if (!ISO_DATE.test(value) || value.startsWith("0000")) return false;
  const date = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value);
}
