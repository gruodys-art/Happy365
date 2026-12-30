import { useCallback, useEffect, useState } from "react";
import { fetchDay } from "../../api/tasks.api";
import type { DayDetailResponse } from "../../types/api";
import { useAuth } from "../auth/AuthProvider";

export function useDayDetail(date: string | undefined) {
  const { identityKey } = useAuth();
  const [data, setData] = useState<DayDetailResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    if (!date) {
      setError("That day could not be opened.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const detail = await fetchDay(date);
      setData(detail);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load that day");
    } finally {
      setLoading(false);
    }
  }, [date]);

  useEffect(() => {
    void load();
  }, [load, identityKey]);

  return { data, error, loading, load };
}
