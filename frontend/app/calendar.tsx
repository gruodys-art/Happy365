import { Link, useRouter } from "expo-router";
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
import { AccountControls } from "../src/features/auth/AccountControls";
import { moodOptionFor } from "../src/features/check-in/moodOptions";
import { dayNumber, monthTitle, weekdayLabels } from "../src/features/calendar/monthGrid";
import { useCalendar } from "../src/features/calendar/useCalendar";
import { colors } from "../src/theme/colors";
import type { CalendarDay } from "../src/types/api";

export default function CalendarScreen() {
  const router = useRouter();
  const {
    cursor,
    grid,
    daysByDate,
    error,
    loading,
    load,
    goToPreviousMonth,
    goToNextMonth,
  } = useCalendar();

  if (loading && !grid) {
    return (
      <SafeAreaView style={styles.safe} edges={["bottom"]}>
        <View style={styles.centered}>
          <ActivityIndicator color={colors.ink} />
          <Text style={styles.muted}>Gathering your days…</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (error && !grid) {
    return (
      <SafeAreaView style={styles.safe} edges={["bottom"]}>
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
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} edges={["bottom"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Your days</Text>
        <Text style={styles.helper}>
          Days will appear here as you go. Quiet days belong here too.
        </Text>
        <AccountControls />

        <View style={styles.monthBar}>
          <Pressable
            onPress={goToPreviousMonth}
            accessibilityRole="button"
            accessibilityLabel="Previous month"
            style={styles.monthButton}
          >
            <Text style={styles.monthButtonText}>Prev</Text>
          </Pressable>
          <Text style={styles.monthTitle}>
            {cursor ? monthTitle(cursor) : ""}
          </Text>
          <Pressable
            onPress={goToNextMonth}
            accessibilityRole="button"
            accessibilityLabel="Next month"
            style={styles.monthButton}
          >
            <Text style={styles.monthButtonText}>Next</Text>
          </Pressable>
        </View>

        <View style={styles.legend}>
          <Text style={styles.legendItem}>Practice</Text>
          <Text style={styles.legendItem}>Check-in</Text>
          <Text style={styles.legendItem}>Quiet day</Text>
        </View>

        <View style={styles.weekRow}>
          {weekdayLabels().map((label) => (
            <Text key={label} style={styles.weekday}>
              {label}
            </Text>
          ))}
        </View>

        {loading ? (
          <ActivityIndicator color={colors.ink} />
        ) : (
          <View style={styles.grid}>
            {chunkWeeks(grid?.cells ?? []).map((week) => (
              <View key={week[0]?.date} style={styles.weekCells}>
                {week.map((cell) => {
                  const day = daysByDate.get(cell.date);
                  return (
                    <DayCell
                      key={cell.date}
                      date={cell.date}
                      inMonth={cell.inMonth}
                      day={day}
                      onPress={() => {
                        if (day?.timing === "today") {
                          router.push("/today");
                          return;
                        }
                        router.push(`/days/${cell.date}`);
                      }}
                    />
                  );
                })}
              </View>
            ))}
          </View>
        )}

        {error ? <Text style={styles.error}>{error}</Text> : null}

        <Link href="/today" asChild>
          <Pressable style={styles.button} accessibilityRole="link">
            <Text style={styles.buttonText}>Back to today’s practice</Text>
          </Pressable>
        </Link>
      </ScrollView>
    </SafeAreaView>
  );
}

function DayCell({
  date,
  inMonth,
  day,
  onPress,
}: {
  date: string;
  inMonth: boolean;
  day?: CalendarDay;
  onPress: () => void;
}) {
  const mood = moodOptionFor(day?.mood);
  const practiced = day?.status === "completed";
  const future = day?.timing === "future";
  const today = day?.timing === "today";

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={dayLabel(date, day)}
      style={[
        styles.cell,
        !inMonth && styles.cellOutside,
        today && styles.cellToday,
        future && styles.cellFuture,
      ]}
    >
      <Text style={[styles.cellDay, !inMonth && styles.cellDayOutside]}>
        {dayNumber(date)}
      </Text>
      {mood ? (
        <Image source={mood.image} style={styles.moodImage} />
      ) : (
        <View style={styles.moodPlaceholder} />
      )}
      <Text style={styles.cellMark}>
        {practiced ? "Done" : today ? "Today" : " "}
      </Text>
    </Pressable>
  );
}

function chunkWeeks<T>(cells: T[]): T[][] {
  const weeks: T[][] = [];
  for (let index = 0; index < cells.length; index += 7) {
    weeks.push(cells.slice(index, index + 7));
  }
  return weeks;
}

function dayLabel(date: string, day?: CalendarDay): string {
  if (!day) {
    return date;
  }
  if (day.timing === "future") {
    return `${date}, coming up, ${day.task.title}`;
  }
  const parts = [date];
  if (day.timing === "today") {
    parts.push("today");
  }
  if (day.status === "completed") {
    parts.push("practice done");
  } else if (day.timing !== "today") {
    parts.push("a quiet day");
  }
  const mood = moodOptionFor(day.mood);
  if (mood) {
    parts.push(mood.label);
  }
  return parts.join(", ");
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
    paddingHorizontal: 16,
    paddingTop: 20,
    paddingBottom: 40,
    gap: 12,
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
  helper: {
    fontSize: 15,
    lineHeight: 22,
    color: colors.muted,
  },
  monthBar: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 8,
  },
  monthButton: {
    paddingVertical: 8,
    paddingHorizontal: 10,
  },
  monthButtonText: {
    color: colors.brand,
    fontWeight: "600",
    fontSize: 15,
  },
  monthTitle: {
    flex: 1,
    textAlign: "center",
    fontSize: 16,
    fontWeight: "600",
    color: colors.title,
  },
  legend: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 12,
  },
  legendItem: {
    fontSize: 13,
    color: colors.muted,
  },
  weekRow: {
    flexDirection: "row",
  },
  weekday: {
    flex: 1,
    textAlign: "center",
    fontSize: 12,
    fontWeight: "600",
    color: colors.muted,
  },
  grid: {
    gap: 4,
  },
  weekCells: {
    flexDirection: "row",
    gap: 4,
  },
  cell: {
    flex: 1,
    minWidth: 0,
    minHeight: 72,
    alignItems: "center",
    paddingVertical: 6,
    paddingHorizontal: 2,
    borderRadius: 10,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.cardBorder,
  },
  cellOutside: {
    backgroundColor: colors.quiet,
  },
  cellToday: {
    borderColor: colors.brand,
    borderWidth: 2,
  },
  cellFuture: {
    backgroundColor: colors.future,
  },
  cellDay: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.title,
  },
  cellDayOutside: {
    color: colors.muted,
  },
  moodImage: {
    width: 22,
    height: 22,
    borderRadius: 11,
    marginTop: 4,
  },
  moodPlaceholder: {
    width: 22,
    height: 22,
    marginTop: 4,
  },
  cellMark: {
    marginTop: 2,
    fontSize: 9,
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
  muted: {
    color: colors.muted,
  },
  error: {
    color: colors.error,
  },
});
