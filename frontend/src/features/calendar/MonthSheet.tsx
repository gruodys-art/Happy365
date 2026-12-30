import { useEffect } from "react";
import {
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { colors } from "../../theme/colors";
import { MonthCalendar } from "./MonthCalendar";

type MonthSheetProps = {
  visible: boolean;
  onClose: () => void;
};

export function MonthSheet({ visible, onClose }: MonthSheetProps) {
  useEffect(() => {
    if (!visible || Platform.OS !== "web") {
      return;
    }

    window.history.pushState({ happy365MonthSheet: true }, "");

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    function onPopState() {
      onClose();
    }

    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("popstate", onPopState);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("popstate", onPopState);
    };
  }, [visible, onClose]);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      transparent
      onRequestClose={onClose}
    >
      <View style={styles.backdrop}>
        <View
          style={styles.sheet}
          accessibilityViewIsModal
          accessibilityLabel="Your days"
          role="dialog"
        >
          <View style={styles.header}>
            <Text style={styles.title} accessibilityRole="header">
              Your days
            </Text>
            <Pressable
              onPress={onClose}
              accessibilityRole="button"
              accessibilityLabel="Close"
              style={styles.close}
            >
              <Text style={styles.closeText}>Close</Text>
            </Pressable>
          </View>
          <MonthCalendar showTitle={false} showHelper compact />
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: colors.overlay,
    justifyContent: "flex-end",
  },
  sheet: {
    maxHeight: "92%",
    backgroundColor: colors.background,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
    paddingBottom: 12,
    overflow: "hidden",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: "700",
    color: colors.ink,
  },
  close: {
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  closeText: {
    color: colors.brand,
    fontSize: 16,
    fontWeight: "600",
  },
});
