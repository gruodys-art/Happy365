import { Stack } from "expo-router";
import { CalendarProvider } from "../../src/features/calendar/CalendarProvider";
import { AppShell } from "../../src/features/shell/AppShell";
import { ProfileHeaderButton } from "../../src/features/shell/ProfileHeaderButton";
import { colors } from "../../src/theme/colors";

export default function AppGroupLayout() {
  return (
    <CalendarProvider>
      <AppShell>
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: colors.background },
            headerTintColor: colors.ink,
            headerTitleStyle: { fontWeight: "600" },
            contentStyle: { backgroundColor: colors.background },
            headerRight: () => <ProfileHeaderButton />,
          }}
        >
          <Stack.Screen name="today" options={{ title: "Today" }} />
          <Stack.Screen name="calendar" options={{ title: "Your days" }} />
          <Stack.Screen name="days/[date]" options={{ title: "Day" }} />
          <Stack.Screen name="profile" options={{ title: "Profile" }} />
        </Stack>
      </AppShell>
    </CalendarProvider>
  );
}
