import { Link, useLocalSearchParams, useRouter } from "expo-router";
import {
  ActivityIndicator,
  Image,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { moodOptionFor } from "../../../src/features/check-in/moodOptions";
import { useDayDetail } from "../../../src/features/calendar/useDayDetail";
import { colors } from "../../../src/theme/colors";

export default function DayDetailScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ date: string }>();
  const date = Array.isArray(params.date) ? params.date[0] : params.date;
  const { data, error, loading, load } = useDayDetail(date);

  if (loading && !data) {
    return (
      <SafeAreaView style={styles.safe} edges={["bottom"]}>
        <View style={styles.centered}>
          <ActivityIndicator color={colors.ink} />
          <Text style={styles.muted}>Opening that day…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error || !data) {
    return (
      <SafeAreaView style={styles.safe} edges={["bottom"]}>
        <View style={styles.centered}>
          <Text style={styles.error}>{error ?? "That day could not be opened."}</Text>
          <Pressable
            style={styles.button}
            onPress={() => void load()}
            accessibilityRole="button"
          >
            <Text style={styles.buttonText}>Try again</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (data.timing === "today") {
    router.replace("/today");
    return null;
  }

  const mood = moodOptionFor(data.assignment?.mood);
  const practiced = data.assignment?.status === "completed";

  return (
    <SafeAreaView style={styles.safe} edges={["bottom"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.kicker}>{data.date}</Text>
        <Text style={styles.title}>{headingFor(data.timing, practiced)}</Text>
        <Text style={styles.taskTitle}>{data.task.title}</Text>
        <Text style={styles.body}>{data.task.description}</Text>

        {data.timing === "future" ? (
          <Text style={styles.helper}>This day is still ahead.</Text>
        ) : (
          <View style={styles.card}>
            <Text style={styles.cardLabel}>
              {practiced ? "Practice done" : "A quiet day"}
            </Text>
            <Text style={styles.body}>
              {practiced
                ? "You showed up for this practice."
                : "Nothing noted. That is okay."}
            </Text>
            {mood ? (
              <View style={styles.moodRow}>
                <Image source={mood.image} style={styles.moodImage} />
                <Text style={styles.moodLabel}>{mood.label}</Text>
              </View>
            ) : (
              <Text style={styles.helper}>No feeling noted.</Text>
            )}
            {data.assignment?.reflectionNote ? (
              <Text style={styles.body}>{data.assignment.reflectionNote}</Text>
            ) : null}
            {!practiced ? (
              <Text style={styles.helper}>No practice noted.</Text>
            ) : null}
          </View>
        )}

        <Link href="/calendar" asChild>
          <Pressable style={styles.button} accessibilityRole="link">
            <Text style={styles.buttonText}>Back to your days</Text>
          </Pressable>
        </Link>
      </ScrollView>
    </SafeAreaView>
  );
}

function headingFor(timing: "past" | "today" | "future", practiced: boolean) {
  if (timing === "future") {
    return "Coming up";
  }
  return practiced ? "Practice done" : "A quiet day";
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 56,
    gap: 12,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 12,
  },
  kicker: {
    color: colors.muted,
    fontSize: 14,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.ink,
  },
  taskTitle: {
    fontSize: 22,
    fontWeight: "600",
    color: colors.title,
  },
  body: {
    fontSize: 17,
    lineHeight: 26,
    color: colors.body,
  },
  helper: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.muted,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    padding: 16,
    gap: 8,
  },
  cardLabel: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.brand,
  },
  moodRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  moodImage: {
    width: 48,
    height: 48,
    borderRadius: 24,
  },
  moodLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.title,
  },
  button: {
    marginTop: 8,
    backgroundColor: colors.brand,
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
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
