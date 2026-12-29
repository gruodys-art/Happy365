import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useToday } from "../src/features/today/useToday";
import { colors } from "../src/theme/colors";

export default function TodayScreen() {
  const {
    data,
    error,
    loading,
    completing,
    note,
    setNote,
    load,
    onComplete,
  } = useToday();

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={colors.ink} />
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
        placeholderTextColor={colors.placeholder}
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
    color: colors.ink,
    letterSpacing: -0.5,
  },
  kicker: {
    color: colors.muted,
    fontSize: 14,
  },
  title: {
    marginTop: 12,
    fontSize: 26,
    fontWeight: "600",
    color: colors.title,
  },
  body: {
    fontSize: 17,
    lineHeight: 26,
    color: colors.body,
  },
  meta: {
    fontSize: 14,
    color: colors.muted,
    textTransform: "capitalize",
  },
  label: {
    marginTop: 16,
    fontSize: 14,
    fontWeight: "600",
    color: colors.ink,
  },
  input: {
    minHeight: 96,
    borderWidth: 1,
    borderColor: colors.inputBorder,
    borderRadius: 12,
    padding: 14,
    backgroundColor: colors.card,
    color: colors.title,
    textAlignVertical: "top",
  },
  button: {
    marginTop: 8,
    backgroundColor: colors.brand,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
  },
  buttonDisabled: {
    opacity: 0.65,
  },
  buttonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "600",
  },
  muted: {
    color: colors.muted,
  },
  error: {
    color: colors.error,
  },
});
