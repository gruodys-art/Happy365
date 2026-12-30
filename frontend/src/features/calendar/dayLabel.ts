import { moodOptionFor } from "../check-in/moodOptions";
import type { CalendarDay } from "../../types/api";

export function dayLabel(date: string, day?: CalendarDay): string {
  if (!day) {
    return date;
  }
  if (day.timing === "future") {
    return `${date}, coming up, ${day.task.title}`;
  }
  const parts = [date];
  if (day.timing === "today") {
    parts.push("today");
  }
  if (day.status === "completed") {
    parts.push("practice done");
  } else if (day.timing !== "today") {
    parts.push("a quiet day");
  }
  const mood = moodOptionFor(day.mood);
  if (mood) {
    parts.push(mood.label);
  }
  return parts.join(", ");
}

export function dayMark(day?: CalendarDay): string {
  if (day?.status === "completed") {
    return "Done";
  }
  if (day?.timing === "today") {
    return "Today";
  }
  return " ";
}
