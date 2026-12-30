import { Link } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors } from "../src/theme/colors";

const STEPS = [
  {
    label: "Today",
    text: "One small practice. A few quiet minutes is a real start.",
  },
  {
    label: "Most days",
    text: "Show up when you can. A missed day changes nothing about you.",
  },
  {
    label: "Over time",
    text: "Those small updates add up, and your overall feeling can shift with them.",
  },
];

export default function LandingScreen() {
  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.brand}>Happy365</Text>
        <Text style={styles.kicker}>One gentle practice, every day</Text>
        <Text style={styles.title}>Small daily updates improve how you feel</Text>
        <Text style={styles.body}>
          A single day rarely feels like progress. That is how it begins. One
          doable practice will not remake your life by tonight. Kept gently —
          the way a tiny improvement compounds — those ordinary updates can
          change your overall feeling across a year.
        </Text>
        <Text style={styles.body}>
          You do not need a bigger plan. You need a small one you can actually
          do today, and the patience to let it accumulate.
        </Text>

        <View style={styles.steps}>
          {STEPS.map((step) => (
            <View key={step.label} style={styles.step}>
              <Text style={styles.stepLabel}>{step.label}</Text>
              <Text style={styles.stepText}>{step.text}</Text>
            </View>
          ))}
        </View>

        <Link href="/today" asChild>
          <Pressable style={styles.button} accessibilityRole="link">
            <Text style={styles.buttonText}>Begin today’s practice</Text>
          </Pressable>
        </Link>

        <Link href="/calendar" asChild>
          <Pressable style={styles.secondaryButton} accessibilityRole="link">
            <Text style={styles.secondaryButtonText}>Your days</Text>
          </Pressable>
        </Link>

        <Link href="/profile" asChild>
          <Pressable
            style={styles.profileLink}
            accessibilityRole="link"
            accessibilityLabel="Profile"
          >
            <Text style={styles.profileLinkText}>Profile</Text>
          </Pressable>
        </Link>

        <Text style={styles.guestNote}>
          You can begin without signing in. Your days stay on this browser.
        </Text>

        <Text style={styles.note}>
          A wellness companion for daily habits. Not therapy or medical care.
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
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
    paddingTop: 36,
    paddingBottom: 48,
    gap: 14,
  },
  brand: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.brand,
    letterSpacing: 0.2,
  },
  kicker: {
    marginTop: 28,
    fontSize: 14,
    fontWeight: "600",
    color: colors.muted,
    letterSpacing: 0.3,
  },
  title: {
    fontSize: 36,
    lineHeight: 42,
    fontWeight: "700",
    color: colors.ink,
    letterSpacing: -0.6,
  },
  body: {
    fontSize: 17,
    lineHeight: 27,
    color: colors.body,
  },
  steps: {
    marginTop: 8,
    gap: 10,
  },
  step: {
    backgroundColor: colors.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    paddingHorizontal: 16,
    paddingVertical: 14,
    gap: 4,
  },
  stepLabel: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.brand,
    letterSpacing: 0.2,
  },
  stepText: {
    fontSize: 16,
    lineHeight: 23,
    color: colors.title,
  },
  button: {
    marginTop: 10,
    backgroundColor: colors.brand,
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: "center",
  },
  buttonText: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "600",
  },
  secondaryButton: {
    borderRadius: 12,
    paddingVertical: 14,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.brand,
  },
  secondaryButtonText: {
    color: colors.brand,
    fontSize: 16,
    fontWeight: "600",
  },
  profileLink: {
    alignSelf: "center",
    paddingVertical: 8,
  },
  profileLinkText: {
    color: colors.muted,
    fontSize: 15,
    fontWeight: "500",
  },
  guestNote: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.body,
    textAlign: "center",
  },
  note: {
    marginTop: 4,
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
  },
});
