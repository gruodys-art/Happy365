import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { fetchCalendar } from "../../api/calendar.api";
import { fetchToday } from "../../api/tasks.api";
import type { CalendarDay, CalendarResponse } from "../../types/api";
import { useAuth } from "../auth/AuthProvider";
import {
  buildMonthGrid,
  currentMonthCursor,
  mondaySundayWeek,
  type MonthCursor,
  shiftMonth,
} from "./monthGrid";

type CalendarContextValue = {
  today: string | null;
  cursor: MonthCursor | null;
  grid: ReturnType<typeof buildMonthGrid> | null;
  data: CalendarResponse | null;
  daysByDate: Map<string, CalendarDay>;
  error: string | null;
  loading: boolean;
  dockDates: string[];
  dockDaysByDate: Map<string, CalendarDay>;
  dockError: string | null;
  dockLoading: boolean;
  load: () => Promise<void>;
  loadDock: () => Promise<void>;
  refresh: () => Promise<void>;
  goToPreviousMonth: () => void;
  goToNextMonth: () => void;
  setDockAnchorDate: (date: string | null) => void;
};

const CalendarContext = createContext<CalendarContextValue | null>(null);

function daysMap(days: CalendarDay[] | undefined): Map<string, CalendarDay> {
  const map = new Map<string, CalendarDay>();
  for (const day of days ?? []) {
    map.set(day.date, day);
  }
  return map;
}

export function CalendarProvider({ children }: { children: ReactNode }) {
  const { identityKey } = useAuth();
  const [today, setToday] = useState<string | null>(null);
  const [cursor, setCursor] = useState<MonthCursor | null>(null);
  const [data, setData] = useState<CalendarResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [dockAnchorDate, setDockAnchorDate] = useState<string | null>(null);
  const [dockData, setDockData] = useState<CalendarResponse | null>(null);
  const [dockError, setDockError] = useState<string | null>(null);
  const [dockLoading, setDockLoading] = useState(true);

  const grid = useMemo(
    () => (cursor ? buildMonthGrid(cursor) : null),
    [cursor],
  );

  const dockWeek = useMemo(() => {
    const anchor = dockAnchorDate ?? today;
    return anchor ? mondaySundayWeek(anchor) : null;
  }, [dockAnchorDate, today]);

  const bootstrap = useCallback(async () => {
    setLoading(true);
    setDockLoading(true);
    setError(null);
    setDockError(null);
    try {
      const current = await fetchToday();
      if (!current?.date) {
        throw new Error("Could not load your days");
      }
      setToday(current.date);
      setCursor(currentMonthCursor(current.date));
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Could not load your days";
      setError(message);
      setDockError(message);
      setLoading(false);
      setDockLoading(false);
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

  const loadDock = useCallback(async () => {
    if (!dockWeek) {
      if (!today) {
        await bootstrap();
      }
      return;
    }

    setDockLoading(true);
    setDockError(null);
    try {
      const calendar = await fetchCalendar(dockWeek.from, dockWeek.to);
      setDockData(calendar);
      setToday(calendar.today);
    } catch (err) {
      setDockError(
        err instanceof Error ? err.message : "Could not load your days",
      );
    } finally {
      setDockLoading(false);
    }
  }, [bootstrap, dockWeek, today]);

  const refresh = useCallback(async () => {
    await Promise.all([load(), loadDock()]);
  }, [load, loadDock]);

  useEffect(() => {
    setData(null);
    setDockData(null);
    setCursor(null);
    setToday(null);
    void bootstrap();
  }, [bootstrap, identityKey]);

  useEffect(() => {
    if (cursor) {
      void load();
    }
  }, [cursor, load]);

  useEffect(() => {
    if (dockWeek) {
      void loadDock();
    }
  }, [dockWeek, loadDock]);

  const daysByDate = useMemo(() => daysMap(data?.days), [data]);
  const dockDaysByDate = useMemo(() => daysMap(dockData?.days), [dockData]);

  const value = useMemo<CalendarContextValue>(
    () => ({
      today,
      cursor,
      grid,
      data,
      daysByDate,
      error,
      loading,
      dockDates: dockWeek?.dates ?? [],
      dockDaysByDate,
      dockError,
      dockLoading,
      load,
      loadDock,
      refresh,
      goToPreviousMonth: () => {
        setCursor((prev) => (prev ? shiftMonth(prev, -1) : prev));
      },
      goToNextMonth: () => {
        setCursor((prev) => (prev ? shiftMonth(prev, 1) : prev));
      },
      setDockAnchorDate,
    }),
    [
      today,
      cursor,
      grid,
      data,
      daysByDate,
      error,
      loading,
      dockWeek,
      dockDaysByDate,
      dockError,
      dockLoading,
      load,
      loadDock,
      refresh,
    ],
  );

  return (
    <CalendarContext.Provider value={value}>{children}</CalendarContext.Provider>
  );
}

export function useCalendar(): CalendarContextValue {
  const value = useContext(CalendarContext);
  if (!value) {
    throw new Error("useCalendar must be used within CalendarProvider.");
  }
  return value;
}
