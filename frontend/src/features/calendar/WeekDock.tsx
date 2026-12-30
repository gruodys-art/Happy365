import { useRouter } from "expo-router";
import type { RefObject } from "react";
import {
  ActivityIndicator,
  Image,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { moodOptionFor } from "../check-in/moodOptions";
import { colors } from "../../theme/colors";
import type { CalendarDay } from "../../types/api";
import { dayLabel, dayMark } from "./dayLabel";
import { dayNumber } from "./monthGrid";
import { useCalendar } from "./useCalendar";

type WeekDockProps = {
  monthButtonRef: RefObject<View>;
  onOpenMonth: () => void;
};

export function WeekDock({ monthButtonRef, onOpenMonth }: WeekDockProps) {
  const router = useRouter();
  const {
    dockDates,
    dockDaysByDate,
    dockError,
    dockLoading,
    loadDock,
  } = useCalendar();

  if (dockLoading && dockDates.length === 0) {
    return (
      <View style={styles.dock}>
        <ActivityIndicator color={colors.ink} />
        <Text style={styles.muted}>Gathering your days…</Text>
      </View>
    );
  }

  if (dockError && dockDates.length === 0) {
    return (
      <View style={styles.dock}>
        <Text style={styles.error}>{dockError}</Text>
        <Pressable
          onPress={() => void loadDock()}
          accessibilityRole="button"
          style={styles.retry}
        >
          <Text style={styles.retryText}>Try again</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.dock}>
      {dockLoading && dockDates.length > 0 ? (
        <ActivityIndicator color={colors.ink} />
      ) : null}
      {dockError && dockDates.length > 0 ? (
        <View style={styles.inlineError}>
          <Text style={styles.error}>{dockError}</Text>
          <Pressable
            onPress={() => void loadDock()}
            accessibilityRole="button"
          >
            <Text style={styles.retryText}>Try again</Text>
          </Pressable>
        </View>
      ) : null}
      <View style={styles.row}>
        {dockDates.map((date) => {
          const day = dockDaysByDate.get(date);
          return (
            <DockDay
              key={date}
              date={date}
              day={day}
              onPress={() => {
                if (day?.timing === "today") {
                  router.push("/today");
                  return;
                }
                router.push(`/days/${date}`);
              }}
            />
          );
        })}
        <Pressable
          ref={monthButtonRef}
          onPress={onOpenMonth}
          accessibilityRole="button"
          accessibilityLabel="Month"
          style={styles.monthButton}
        >
          <Text style={styles.monthButtonText}>Month</Text>
        </Pressable>
      </View>
    </View>
  );
}

function DockDay({
  date,
  day,
  onPress,
}: {
  date: string;
  day?: CalendarDay;
  onPress: () => void;
}) {
  const mood = moodOptionFor(day?.mood);
  const today = day?.timing === "today";

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={dayLabel(date, day)}
      style={[styles.day, today && styles.dayToday]}
    >
      <Text style={styles.dayNumber}>{dayNumber(date)}</Text>
      {mood ? (
        <Image source={mood.image} style={styles.moodImage} />
      ) : (
        <View style={styles.moodPlaceholder} />
      )}
      <Text style={styles.mark}>{dayMark(day)}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  dock: {
    borderTopWidth: 1,
    borderTopColor: colors.cardBorder,
    backgroundColor: colors.background,
    paddingHorizontal: 8,
    paddingTop: 8,
    paddingBottom: 8,
    gap: 6,
  },
  row: {
    flexDirection: "row",
    alignItems: "stretch",
    gap: 4,
  },
  day: {
    flex: 1,
    minWidth: 0,
    alignItems: "center",
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  dayToday: {
    borderColor: colors.brand,
    borderWidth: 2,
  },
  dayNumber: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.title,
  },
  moodImage: {
    width: 16,
    height: 16,
    borderRadius: 8,
    marginTop: 2,
  },
  moodPlaceholder: {
    width: 16,
    height: 16,
    marginTop: 2,
  },
  mark: {
    fontSize: 8,
    color: colors.muted,
  },
  monthButton: {
    justifyContent: "center",
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.brand,
  },
  monthButtonText: {
    color: colors.brand,
    fontSize: 12,
    fontWeight: "600",
  },
  muted: {
    color: colors.muted,
    textAlign: "center",
  },
  error: {
    color: colors.error,
    textAlign: "center",
  },
  retry: {
    alignSelf: "center",
    paddingVertical: 4,
  },
  retryText: {
    color: colors.brand,
    fontWeight: "600",
  },
  inlineError: {
    gap: 4,
    alignItems: "center",
  },
});
