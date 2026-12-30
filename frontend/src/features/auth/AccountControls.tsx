import { Pressable, StyleSheet, Text, View } from "react-native";
import { colors } from "../../theme/colors";
import { useAuth } from "./AuthProvider";

const HELPER =
  "You can keep going on this browser, or sign in with Google to use the same days on another device.";

export function AccountControls() {
  const {
    me,
    signingIn,
    signingOut,
    googleAvailable,
    error,
    confirmation,
    signInWithGoogle,
    signOut,
  } = useAuth();

  if (!me) {
    return null;
  }

  const signedIn = me.kind === "google";

  return (
    <View style={styles.wrap}>
      {signedIn ? (
        <>
          <Text style={styles.hint}>Signed in with Google</Text>
          {me.user.displayName ? (
            <Text style={styles.identity}>{me.user.displayName}</Text>
          ) : null}
          {me.user.email ? (
            <Text style={styles.identity}>{me.user.email}</Text>
          ) : null}
          <Pressable
            style={[styles.secondaryButton, signingOut && styles.disabled]}
            disabled={signingOut}
            onPress={() => void signOut()}
            accessibilityRole="button"
          >
            <Text style={styles.secondaryButtonText}>
              {signingOut ? "Signing out…" : "Sign out"}
            </Text>
          </Pressable>
        </>
      ) : (
        <>
          <Text style={styles.hint}>Saved on this browser</Text>
          <Text style={styles.helper}>{HELPER}</Text>
          {googleAvailable ? (
            <Pressable
              style={[styles.secondaryButton, signingIn && styles.disabled]}
              disabled={signingIn}
              onPress={() => void signInWithGoogle()}
              accessibilityRole="button"
            >
              <Text style={styles.secondaryButtonText}>
                {signingIn ? "Signing in…" : "Continue with Google"}
              </Text>
            </Pressable>
          ) : (
            <Text style={styles.unavailable}>
              Google sign-in is unavailable right now. You can keep going on this
              browser.
            </Text>
          )}
        </>
      )}
      {confirmation ? <Text style={styles.confirmation}>{confirmation}</Text> : null}
      {error ? <Text style={styles.error}>{error}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    width: "100%",
    gap: 8,
    marginTop: 4,
  },
  helper: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.body,
  },
  hint: {
    fontSize: 13,
    color: colors.muted,
  },
  identity: {
    fontSize: 16,
    color: colors.title,
  },
  confirmation: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.body,
  },
  unavailable: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
  },
  error: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.error,
  },
  secondaryButton: {
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: "center",
    borderWidth: 1,
    borderColor: colors.brand,
  },
  secondaryButtonText: {
    color: colors.brand,
    fontSize: 16,
    fontWeight: "600",
  },
  disabled: {
    opacity: 0.65,
  },
});
