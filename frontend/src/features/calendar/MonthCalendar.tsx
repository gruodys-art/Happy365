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
import { moodOptionFor } from "../check-in/moodOptions";
import { colors } from "../../theme/colors";
import type { CalendarDay } from "../../types/api";
import { dayLabel, dayMark } from "./dayLabel";
import { dayNumber, monthTitle, weekdayLabels } from "./monthGrid";
import { useCalendar } from "./useCalendar";

type MonthCalendarProps = {
  showTitle?: boolean;
  showHelper?: boolean;
  showBack?: boolean;
  compact?: boolean;
};

export function MonthCalendar({
  showTitle = true,
  showHelper = true,
  showBack = false,
  compact = false,
}: MonthCalendarProps) {
  const router = useRouter();
  const {
    cursor,
    grid,
    data,
    daysByDate,
    error,
    loading,
    load,
    goToPreviousMonth,
    goToNextMonth,
  } = useCalendar();

  if (loading && !grid) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator color={colors.ink} />
        <Text style={styles.muted}>Gathering your days…</Text>
      </View>
    );
  }

  if (error && !data) {
    return (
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
    );
  }

  return (
    <ScrollView
      style={styles.flex}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      {showTitle ? (
        <Text style={styles.title} accessibilityRole="header">
          Your days
        </Text>
      ) : null}
      {showHelper ? (
        <Text style={styles.helper}>
          Days will appear here as you go. Quiet days belong here too.
        </Text>
      ) : null}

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
                    compact={compact}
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

      {showBack ? (
        <Link href="/today" asChild>
          <Pressable style={styles.button} accessibilityRole="link">
            <Text style={styles.buttonText}>Back to today’s practice</Text>
          </Pressable>
        </Link>
      ) : null}
    </ScrollView>
  );
}

function DayCell({
  date,
  inMonth,
  day,
  compact,
  onPress,
}: {
  date: string;
  inMonth: boolean;
  day?: CalendarDay;
  compact: boolean;
  onPress: () => void;
}) {
  const mood = moodOptionFor(day?.mood);
  const future = day?.timing === "future";
  const today = day?.timing === "today";

  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityLabel={dayLabel(date, day)}
      style={[
        styles.cell,
        compact && styles.cellCompact,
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
      <Text style={styles.cellMark}>{dayMark(day)}</Text>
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

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  content: {
    width: "100%",
    paddingHorizontal: 12,
    paddingTop: 16,
    paddingBottom: 24,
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
  cellCompact: {
    minHeight: 56,
    paddingVertical: 4,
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
