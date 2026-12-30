const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export function todayIsoDate(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}

export function isIsoDate(value: string): boolean {
  if (!ISO_DATE_PATTERN.test(value)) {
    return false;
  }

  const [year, month, day] = value.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day));
  return utc.toISOString().slice(0, 10) === value;
}

export function compareIsoDates(left: string, right: string): number {
  return left.localeCompare(right);
}

export function addIsoDays(date: string, days: number): string {
  const [year, month, day] = date.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day + days));
  return utc.toISOString().slice(0, 10);
}

export function inclusiveDayCount(from: string, to: string): number {
  const start = Date.parse(`${from}T00:00:00.000Z`);
  const end = Date.parse(`${to}T00:00:00.000Z`);
  return Math.round((end - start) / 86_400_000) + 1;
}

export function listIsoDatesInclusive(from: string, to: string): string[] {
  const dates: string[] = [];
  let cursor = from;

  while (compareIsoDates(cursor, to) <= 0) {
    dates.push(cursor);
    cursor = addIsoDays(cursor, 1);
  }

  return dates;
}

export type DayTiming = "past" | "today" | "future";

export function timingForDate(date: string, today: string): DayTiming {
  const comparison = compareIsoDates(date, today);
  if (comparison < 0) {
    return "past";
  }
  if (comparison > 0) {
    return "future";
  }
  return "today";
}
