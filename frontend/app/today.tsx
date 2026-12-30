import type { ReactNode } from "react";
import { Link } from "expo-router";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AccountControls } from "../src/features/auth/AccountControls";
import { MoodCheckIn } from "../src/features/check-in/MoodCheckIn";
import { SupportNote } from "../src/features/check-in/SupportNote";
import { useToday } from "../src/features/today/useToday";
import { colors } from "../src/theme/colors";

export default function TodayScreen() {
  const {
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
  } = useToday();

  if (loading) {
    return (
      <ScreenShell>
        <View style={styles.centered}>
          <ActivityIndicator color={colors.ink} />
          <Text style={styles.muted}>Loading today’s practice…</Text>
        </View>
      </ScreenShell>
    );
  }

  if (error && !data) {
    return (
      <ScreenShell>
        <View style={styles.centered}>
          <Text style={styles.error}>{error}</Text>
          <Pressable
            style={styles.button}
            onPress={() => void load()}
            accessibilityRole="button"
          >
            <Text style={styles.buttonText}>Try again</Text>
          </Pressable>
        </View>
      </ScreenShell>
    );
  }

  if (!data) {
    return (
      <ScreenShell>
        <View style={styles.centered}>
          <Text style={styles.muted}>No task for today yet.</Text>
        </View>
      </ScreenShell>
    );
  }

  const done = data.assignment.status === "completed";

  return (
    <ScreenShell>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          style={styles.flex}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Text style={styles.brand}>Happy365</Text>
          <AccountControls />
          <Text style={styles.kicker}>{data.date}</Text>
          <Text style={styles.title}>{data.task.title}</Text>
          <Text style={styles.body}>{data.task.description}</Text>
          <Text style={styles.meta}>
            {data.task.estimatedMinutes} min · {data.task.category} · streak{" "}
            {data.streak}
          </Text>

          <Link href="/calendar" asChild>
            <Pressable accessibilityRole="link" style={styles.calendarLink}>
              <Text style={styles.calendarLinkText}>Your days</Text>
            </Pressable>
          </Link>

          <MoodCheckIn
            value={data.assignment.mood}
            saving={savingMood}
            skipped={skippedCheckIn}
            onSelect={(mood) => void onSelectMood(mood)}
            onSkip={onSkipCheckIn}
          />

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
            accessibilityRole="button"
          >
            <Text style={styles.buttonText}>
              {done ? "Completed for today" : completing ? "Saving…" : "Mark complete"}
            </Text>
          </Pressable>

          <SupportNote />
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenShell>
  );
}

function ScreenShell({ children }: { children: ReactNode }) {
  return (
    <SafeAreaView style={styles.safe} edges={["bottom"]}>
      {children}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 40,
    gap: 12,
  },
  centered: {
    flex: 1,
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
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
  calendarLink: {
    alignSelf: "flex-start",
    paddingVertical: 4,
  },
  calendarLinkText: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.brand,
  },
  label: {
    marginTop: 16,
    fontSize: 14,
    fontWeight: "600",
    color: colors.ink,
  },
  input: {
    width: "100%",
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
