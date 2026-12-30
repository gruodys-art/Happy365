import { useCallback, useEffect, useMemo, useState } from "react";
import { fetchCalendar } from "../../api/calendar.api";
import { fetchToday } from "../../api/tasks.api";
import type { CalendarDay, CalendarResponse } from "../../types/api";
import { useAuth } from "../auth/AuthProvider";
import {
  buildMonthGrid,
  currentMonthCursor,
  MonthCursor,
  shiftMonth,
} from "./monthGrid";

export function useCalendar() {
  const { identityKey } = useAuth();
  const [today, setToday] = useState<string | null>(null);
  const [cursor, setCursor] = useState<MonthCursor | null>(null);
  const [data, setData] = useState<CalendarResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const grid = useMemo(
    () => (cursor ? buildMonthGrid(cursor) : null),
    [cursor],
  );

  const bootstrap = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const current = await fetchToday();
      setToday(current.date);
      setCursor(currentMonthCursor(current.date));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load your days");
      setLoading(false);
    }
  }, []);

  const load = useCallback(async () => {
    if (!grid) {
      await bootstrap();
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const calendar = await fetchCalendar(grid.from, grid.to);
      setData(calendar);
      setToday(calendar.today);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load your days");
    } finally {
      setLoading(false);
    }
  }, [bootstrap, grid]);

  useEffect(() => {
    void bootstrap();
  }, [bootstrap, identityKey]);

  useEffect(() => {
    if (cursor) {
      void load();
    }
  }, [cursor, load]);

  const daysByDate = useMemo(() => {
    const map = new Map<string, CalendarDay>();
    for (const day of data?.days ?? []) {
      map.set(day.date, day);
    }
    return map;
  }, [data]);

  function goToPreviousMonth() {
    setCursor((prev) => (prev ? shiftMonth(prev, -1) : prev));
  }

  function goToNextMonth() {
    setCursor((prev) => (prev ? shiftMonth(prev, 1) : prev));
  }

  return {
    today,
    cursor,
    grid,
    data,
    daysByDate,
    error,
    loading,
    load,
    goToPreviousMonth,
    goToNextMonth,
  };
}
