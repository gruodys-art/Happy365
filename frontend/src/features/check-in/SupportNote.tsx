import { StyleSheet, Text, View } from "react-native";
import { colors } from "../../theme/colors";

export function SupportNote() {
  return (
    <View style={styles.wrap}>
      <Text style={styles.link}>Need more support?</Text>
      <Text style={styles.body}>
        Happy365 is a wellness companion, not therapy or crisis care. If you
        need more support, local emergency services or a trusted person can
        help.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 8,
    gap: 4,
  },
  link: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.muted,
  },
  body: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.muted,
  },
});
