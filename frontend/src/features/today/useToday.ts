import { useCallback, useEffect, useState } from "react";
import { completeToday, fetchToday, saveTodayMood } from "../../api/tasks.api";
import type { MoodScore, TodayResponse } from "../../types/api";
import { useAuth } from "../auth/AuthProvider";
import { useCalendar } from "../calendar/useCalendar";

export function useToday() {
  const { identityKey } = useAuth();
  const { refresh } = useCalendar();
  const [data, setData] = useState<TodayResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [completing, setCompleting] = useState(false);
  const [savingMood, setSavingMood] = useState(false);
  const [skippedCheckIn, setSkippedCheckIn] = useState(false);
  const [note, setNote] = useState("");

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const today = await fetchToday();
      if (!today?.assignment || !today.task) {
        setData(null);
        setNote("");
        setSkippedCheckIn(false);
        return;
      }
      setData(today);
      setNote(today.assignment.reflectionNote ?? "");
      setSkippedCheckIn(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not load today’s task");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load, identityKey]);

  async function onComplete() {
    setCompleting(true);
    setError(null);
    try {
      const result = await completeToday({
        reflectionNote: note.trim() || undefined,
        mood: data?.assignment.mood,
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
      try {
        await refresh();
      } catch {
        // Calendar surfaces keep their own error and retry path.
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not complete task");
    } finally {
      setCompleting(false);
    }
  }

  async function onSelectMood(mood: MoodScore) {
    setSavingMood(true);
    setError(null);
    try {
      const result = await saveTodayMood({ mood });
      setSkippedCheckIn(false);
      setData((prev) =>
        prev
          ? {
              ...prev,
              assignment: result.assignment,
              streak: result.streak,
            }
          : prev,
      );
      try {
        await refresh();
      } catch {
        // Calendar surfaces keep their own error and retry path.
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not save today’s check-in");
    } finally {
      setSavingMood(false);
    }
  }

  function onSkipCheckIn() {
    setSkippedCheckIn(true);
  }

  return {
    data,
    error,
    loading,
    completing,
    savingMood,
    skippedCheckIn,
    note,
    setNote,
    load,
    onComplete,
    onSelectMood,
    onSkipCheckIn,
  };
}
