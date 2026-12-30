import {
  inclusiveDayCount,
  isIsoDate,
  listIsoDatesInclusive,
  timingForDate,
} from "../../tasks/domain/iso-date";
import { pickTaskForDate } from "../../tasks/domain/task-picker";
import {
  CalendarDay,
  DailyAssignment,
  HappinessTask,
} from "../../tasks/domain/task.types";

export const MAX_CALENDAR_RANGE_DAYS = 42;

export function assertCalendarRange(from: string, to: string): void {
  if (!isIsoDate(from) || !isIsoDate(to)) {
    throw new Error("INVALID_DATE");
  }

  if (from > to) {
    throw new Error("INVALID_RANGE");
  }

  if (inclusiveDayCount(from, to) > MAX_CALENDAR_RANGE_DAYS) {
    throw new Error("RANGE_TOO_LONG");
  }
}

export function buildCalendarDays(
  from: string,
  to: string,
  today: string,
  catalog: HappinessTask[],
  assignments: DailyAssignment[],
): CalendarDay[] {
  const byDate = new Map(assignments.map((assignment) => [assignment.date, assignment]));

  return listIsoDatesInclusive(from, to).map((date) => {
    const stored = byDate.get(date);
    const timing = timingForDate(date, today);
    const task = resolveCalendarTask(date, catalog, stored);

    if (timing === "future") {
      return {
        date,
        timing,
        task: summarizeTask(task),
        status: null,
      };
    }

    return {
      date,
      timing,
      task: summarizeTask(task),
      status: stored?.status ?? null,
      mood: stored?.mood,
      completedAt: stored?.completedAt,
    };
  });
}

function resolveCalendarTask(
  date: string,
  catalog: HappinessTask[],
  stored?: DailyAssignment,
): HappinessTask {
  if (stored) {
    const matched = catalog.find((task) => task.id === stored.taskId);
    if (matched) {
      return matched;
    }
  }

  return pickTaskForDate(date, catalog);
}

function summarizeTask(task: HappinessTask) {
  return {
    id: task.id,
    title: task.title,
    category: task.category,
  };
}
