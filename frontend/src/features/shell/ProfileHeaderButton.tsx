import { Link } from "expo-router";
import { Pressable, StyleSheet, Text } from "react-native";
import { colors } from "../../theme/colors";

export function ProfileHeaderButton() {
  return (
    <Link href="/profile" asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel="Profile"
        style={styles.button}
      >
        <Text style={styles.label}>Profile</Text>
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  label: {
    color: colors.brand,
    fontSize: 16,
    fontWeight: "600",
  },
});
