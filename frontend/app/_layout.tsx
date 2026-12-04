import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: "#F7F3EC" },
          headerTintColor: "#1F3A2E",
          headerTitleStyle: { fontWeight: "600" },
          contentStyle: { backgroundColor: "#F7F3EC" },
        }}
      >
        <Stack.Screen name="index" options={{ title: "Happy365" }} />
      </Stack>
    </>
  );
}
