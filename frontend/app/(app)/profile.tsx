import { Link } from "expo-router";
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { AccountControls } from "../../src/features/auth/AccountControls";
import { useAuth } from "../../src/features/auth/AuthProvider";
import { colors } from "../../src/theme/colors";

export default function ProfileScreen() {
  const { me, meLoading, meError, refreshMe } = useAuth();

  if (meLoading) {
    return (
      <SafeAreaView style={styles.safe} edges={["bottom"]}>
        <View style={styles.centered}>
          <ActivityIndicator color={colors.ink} />
          <Text style={styles.muted}>Opening your profile…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (meError || !me) {
    return (
      <SafeAreaView style={styles.safe} edges={["bottom"]}>
        <View style={styles.centered}>
          <Text style={styles.error}>
            {meError ?? "Your profile could not be opened just now."}
          </Text>
          <Pressable
            style={styles.button}
            onPress={() => void refreshMe()}
            accessibilityRole="button"
          >
            <Text style={styles.buttonText}>Try again</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["bottom"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title} accessibilityRole="header">
          Profile
        </Text>
        <AccountControls />
        <Link href="/today" asChild>
          <Pressable style={styles.button} accessibilityRole="link">
            <Text style={styles.buttonText}>Back to today’s practice</Text>
          </Pressable>
        </Link>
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
    paddingTop: 28,
    paddingBottom: 56,
    gap: 16,
  },
  centered: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
    gap: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: "700",
    color: colors.ink,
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
    textAlign: "center",
  },
});
