import { useCallback, useEffect, useState } from "react";
import { completeToday, fetchToday } from "../../api/tasks.api";
import type { TodayResponse } from "../../types/api";

export function useToday() {
  const [data, setData] = useState<TodayResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);
  const [note, setNote] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const today = await fetchToday();
      setData(today);
      setNote(today.assignment.reflectionNote ?? "");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load today’s task");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  async function onComplete() {
    setCompleting(true);
    setError(null);
    try {
      const result = await completeToday({
        reflectionNote: note.trim() || undefined,
      });
      setData((prev) =>
        prev
          ? {
              ...prev,
              assignment: result.assignment,
              streak: result.streak,
            }
          : prev,
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not complete task");
    } finally {
      setCompleting(false);
    }
  }

  return {
    data,
    error,
    loading,
    completing,
    note,
    setNote,
    load,
    onComplete,
  };
}
