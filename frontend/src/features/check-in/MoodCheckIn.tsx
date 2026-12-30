import {
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { colors } from "../../theme/colors";
import type { MoodScore } from "../../types/api";
import { MOOD_OPTIONS } from "./moodOptions";

type MoodCheckInProps = {
  value?: MoodScore;
  saving: boolean;
  skipped: boolean;
  onSelect: (mood: MoodScore) => void;
  onSkip: () => void;
};

export function MoodCheckIn({
  value,
  saving,
  skipped,
  onSelect,
  onSkip,
}: MoodCheckInProps) {
  const showLowNote = value === 1 || value === 2;

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Want to note how today feels?</Text>
      <Text style={styles.helper}>
        Optional. Skip anytime. There is no right answer.
      </Text>

      {skipped && !value ? (
        <Text style={styles.saved}>You can still add a note later today.</Text>
      ) : (
        <View style={styles.options}>
          {MOOD_OPTIONS.map((option) => {
            const selected = value === option.value;
            return (
              <Pressable
                key={option.value}
                style={[styles.option, selected && styles.optionSelected]}
                onPress={() => onSelect(option.value)}
                disabled={saving}
                accessibilityRole="button"
                accessibilityState={{ selected, disabled: saving }}
                accessibilityLabel={`${option.label}, ${option.value} of 5`}
                aria-pressed={selected}
              >
                <Image
                  source={option.image}
                  style={styles.image}
                  accessibilityIgnoresInvertColors
                />
                <Text style={styles.optionLabel}>{option.label}</Text>
              </Pressable>
            );
          })}
        </View>
      )}

      {value ? (
        <Text style={styles.saved}>
          Thanks for noticing. You can change this later today if you like.
        </Text>
      ) : null}

      {showLowNote ? (
        <View style={styles.lowNote}>
          <Text style={styles.saved}>
            Thanks for being honest. Heavy days are allowed here.
          </Text>
          <Text style={styles.helper}>
            Today’s practice is still optional. Rest counts too.
          </Text>
        </View>
      ) : null}

      {!value && !skipped ? (
        <Pressable
          onPress={onSkip}
          accessibilityRole="button"
          style={styles.skip}
        >
          <Text style={styles.skipText}>Skip for today</Text>
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    marginTop: 8,
    gap: 10,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.ink,
  },
  helper: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.muted,
  },
  options: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },
  option: {
    width: "30%",
    minWidth: 80,
    maxWidth: 140,
    flexGrow: 0,
    alignItems: "center",
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 6,
    gap: 6,
  },
  optionSelected: {
    borderColor: colors.brand,
    borderWidth: 2,
    backgroundColor: colors.selected,
  },
  image: {
    width: 56,
    height: 56,
    borderRadius: 28,
  },
  optionLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.title,
    textAlign: "center",
  },
  saved: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.body,
  },
  lowNote: {
    gap: 4,
  },
  skip: {
    alignSelf: "flex-start",
    paddingVertical: 8,
  },
  skipText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.brand,
  },
});
