import { useCallback, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import type { TodayResponse } from "../src/types";
import { completeToday, fetchToday } from "../src/api";

export default function TodayScreen() {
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

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color="#1F3A2E" />
        <Text style={styles.muted}>Loading today’s practice…</Text>
      </View>
    );
  }

  if (error && !data) {
    return (
      <View style={styles.centered}>
        <Text style={styles.error}>{error}</Text>
        <Pressable style={styles.button} onPress={() => void load()}>
          <Text style={styles.buttonText}>Try again</Text>
        </Pressable>
      </View>
    );
  }

  if (!data) {
    return (
      <View style={styles.centered}>
        <Text style={styles.muted}>No task for today yet.</Text>
      </View>
    );
  }

  const done = data.assignment.status === "completed";

  return (
    <View style={styles.screen}>
      <Text style={styles.brand}>Happy365</Text>
      <Text style={styles.kicker}>{data.date}</Text>
      <Text style={styles.title}>{data.task.title}</Text>
      <Text style={styles.body}>{data.task.description}</Text>
      <Text style={styles.meta}>
        {data.task.estimatedMinutes} min · {data.task.category} · streak {data.streak}
      </Text>

      <Text style={styles.label}>Optional reflection</Text>
      <TextInput
        style={styles.input}
        value={note}
        onChangeText={setNote}
        editable={!done}
        multiline
        placeholder="How did that feel?"
        placeholderTextColor="#7A857C"
      />

      {error ? <Text style={styles.error}>{error}</Text> : null}

      <Pressable
        style={[styles.button, (done || completing) && styles.buttonDisabled]}
        disabled={done || completing}
        onPress={() => void onComplete()}
      >
        <Text style={styles.buttonText}>
          {done ? "Completed for today" : completing ? "Saving…" : "Mark complete"}
        </Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 40,
    gap: 12,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 12,
  },
  brand: {
    fontSize: 34,
    fontWeight: "700",
    color: "#1F3A2E",
    letterSpacing: -0.5,
  },
  kicker: {
    color: "#5C6B60",
    fontSize: 14,
  },
  title: {
    marginTop: 12,
    fontSize: 26,
    fontWeight: "600",
    color: "#243528",
  },
  body: {
    fontSize: 17,
    lineHeight: 26,
    color: "#334338",
  },
  meta: {
    fontSize: 14,
    color: "#5C6B60",
    textTransform: "capitalize",
  },
  label: {
    marginTop: 16,
    fontSize: 14,
    fontWeight: "600",
    color: "#1F3A2E",
  },
  input: {
    minHeight: 96,
    borderWidth: 1,
    borderColor: "#D7DDD4",
    borderRadius: 12,
    padding: 14,
    backgroundColor: "#FFFdf8",
    color: "#243528",
    textAlignVertical: "top",
  },
  button: {
    marginTop: 8,
    backgroundColor: "#2F6B4F",
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 16,
    fontWeight: "600",
  },
  muted: {
    color: "#5C6B60",
  },
  error: {
    color: "#8B3A3A",
  },
});
