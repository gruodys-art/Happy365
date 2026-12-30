import { defineConfig, devices } from "@playwright/test";

const reuseExistingServer = !process.env.CI;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: "list",
  use: {
    baseURL: "http://localhost:8081",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: [
    {
      command: "npm run dev",
      cwd: "backend",
      url: "http://localhost:8787/health",
      reuseExistingServer,
      timeout: 120_000,
      env: {
        ...process.env,
        HAPPY365_E2E: "1",
      },
    },
    {
      command: "npx expo start --web --port 8081",
      cwd: "frontend",
      url: "http://localhost:8081",
      reuseExistingServer,
      timeout: 180_000,
      env: {
        ...process.env,
        EXPO_PUBLIC_HAPPY365_E2E: "1",
      },
    },
  ],
});
