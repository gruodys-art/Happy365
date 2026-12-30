import type { CalendarResponse } from "../types/api";
import { request } from "./client";

export function fetchCalendar(
  from: string,
  to: string,
): Promise<CalendarResponse> {
  const params = new URLSearchParams({ from, to });
  return request<CalendarResponse>(`/calendar?${params.toString()}`);
}
