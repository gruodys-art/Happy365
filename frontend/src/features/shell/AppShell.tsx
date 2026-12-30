import { usePathname } from "expo-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { MonthCalendar } from "../calendar/MonthCalendar";
import { MonthSheet } from "../calendar/MonthSheet";
import { useCalendar } from "../calendar/useCalendar";
import { WeekDock } from "../calendar/WeekDock";
import { colors } from "../../theme/colors";
import { useWideShell } from "./useWideShell";

export function AppShell({ children }: { children: ReactNode }) {
  const wide = useWideShell();
  const pathname = usePathname();
  const { setDockAnchorDate } = useCalendar();
  const [sheetOpen, setSheetOpen] = useState(false);
  const monthButtonRef = useRef<View>(null);
  const showDock = !wide && pathname !== "/calendar";

  useEffect(() => {
    const match = pathname.match(/^\/days\/(\d{4}-\d{2}-\d{2})$/);
    setDockAnchorDate(match?.[1] ?? null);
  }, [pathname, setDockAnchorDate]);

  useEffect(() => {
    if (wide) {
      setSheetOpen(false);
    }
  }, [wide]);

  function closeSheet() {
    setSheetOpen(false);
    requestAnimationFrame(() => {
      monthButtonRef.current?.focus?.();
    });
  }

  if (wide) {
    return (
      <View style={styles.wide}>
        <View style={styles.panel}>
          <MonthCalendar showBack={false} />
        </View>
        <View style={styles.pane}>{children}</View>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.compact} edges={["bottom"]}>
      <View style={[styles.pane, showDock && styles.paneWithDock]}>{children}</View>
      {showDock ? (
        <View style={styles.dockSlot}>
          <WeekDock
            monthButtonRef={monthButtonRef}
            onOpenMonth={() => setSheetOpen(true)}
          />
        </View>
      ) : null}
      <MonthSheet visible={sheetOpen} onClose={closeSheet} />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  wide: {
    flex: 1,
    flexDirection: "row",
    backgroundColor: colors.background,
  },
  panel: {
    width: 360,
    minWidth: 320,
    maxWidth: 360,
    borderRightWidth: 1,
    borderRightColor: colors.cardBorder,
    backgroundColor: colors.background,
  },
  pane: {
    flex: 1,
    minWidth: 0,
    backgroundColor: colors.background,
  },
  paneWithDock: {
    paddingBottom: 88,
  },
  dockSlot: {
    position: "absolute",
    left: 0,
    right: 0,
    bottom: 0,
  },
  compact: {
    flex: 1,
    backgroundColor: colors.background,
  },
});
