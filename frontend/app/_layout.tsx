import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { AuthProvider } from "../src/features/auth/AuthProvider";
import { colors } from "../src/theme/colors";

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.ink,
          headerTitleStyle: { fontWeight: "600" },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen
          name="index"
          options={{ headerShown: false, title: "Happy365" }}
        />
        <Stack.Screen name="today" options={{ title: "Today" }} />
        <Stack.Screen name="calendar" options={{ title: "Your days" }} />
        <Stack.Screen name="days/[date]" options={{ title: "Day" }} />
      </Stack>
    </AuthProvider>
  );
}
