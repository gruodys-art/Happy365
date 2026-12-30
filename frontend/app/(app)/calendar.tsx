import { Link } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MonthCalendar } from "../../src/features/calendar/MonthCalendar";
import { useWideShell } from "../../src/features/shell/useWideShell";
import { colors } from "../../src/theme/colors";

export default function CalendarScreen() {
  const wide = useWideShell();

  if (wide) {
    return (
      <SafeAreaView style={styles.safe} edges={["bottom"]}>
        <ScrollView contentContainerStyle={styles.overview}>
          <Text style={styles.helper}>
            Days will appear here as you go. Quiet days belong here too.
          </Text>
          <Link href="/today" asChild>
            <Pressable style={styles.button} accessibilityRole="link">
              <Text style={styles.buttonText}>Back to today’s practice</Text>
            </Pressable>
          </Link>
        </ScrollView>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["bottom"]}>
      <View style={styles.flex}>
        <MonthCalendar showBack />
      </View>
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
  overview: {
    width: "100%",
    maxWidth: 640,
    alignSelf: "center",
    paddingHorizontal: 24,
    paddingTop: 28,
    paddingBottom: 40,
    gap: 16,
  },
  helper: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.muted,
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
});
