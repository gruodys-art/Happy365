export type MonthCursor = {
  year: number;
  month: number;
};

export type MonthCell = {
  date: string;
  inMonth: boolean;
};

const WEEKDAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

export function weekdayLabels(): string[] {
  return WEEKDAY_LABELS;
}

export function currentMonthCursor(today: string): MonthCursor {
  const [year, month] = today.split("-").map(Number);
  return { year, month };
}

export function shiftMonth(cursor: MonthCursor, delta: number): MonthCursor {
  const date = new Date(Date.UTC(cursor.year, cursor.month - 1 + delta, 1));
  return { year: date.getUTCFullYear(), month: date.getUTCMonth() + 1 };
}

export function monthTitle(cursor: MonthCursor): string {
  return new Date(Date.UTC(cursor.year, cursor.month - 1, 1)).toLocaleString(
    "en-US",
    { month: "long", year: "numeric", timeZone: "UTC" },
  );
}

export function buildMonthGrid(cursor: MonthCursor): {
  from: string;
  to: string;
  cells: MonthCell[];
} {
  const first = new Date(Date.UTC(cursor.year, cursor.month - 1, 1));
  const mondayOffset = (first.getUTCDay() + 6) % 7;
  const gridStart = new Date(first);
  gridStart.setUTCDate(first.getUTCDate() - mondayOffset);

  const cells: MonthCell[] = [];
  for (let index = 0; index < 42; index += 1) {
    const day = new Date(gridStart);
    day.setUTCDate(gridStart.getUTCDate() + index);
    const date = day.toISOString().slice(0, 10);
    cells.push({
      date,
      inMonth: day.getUTCMonth() + 1 === cursor.month,
    });
  }

  return {
    from: cells[0]!.date,
    to: cells[cells.length - 1]!.date,
    cells,
  };
}

export function dayNumber(date: string): string {
  return String(Number(date.slice(8, 10)));
}

export function addUtcDays(date: string, days: number): string {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + days))
    .toISOString()
    .slice(0, 10);
}

export function mondaySundayWeek(date: string): {
  from: string;
  to: string;
  dates: string[];
} {
  const [year, month, day] = date.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day));
  const mondayOffset = (utc.getUTCDay() + 6) % 7;
  const from = addUtcDays(date, -mondayOffset);
  const dates = Array.from({ length: 7 }, (_, index) => addUtcDays(from, index));
  return { from, to: dates[6]!, dates };
}
