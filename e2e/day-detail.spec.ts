import { expect, test } from "@playwright/test";
import {
  API_URL,
  guestHeaders,
  prepareGuestPage,
  resetApp,
  seedAssignment,
  shiftDate,
  utcToday,
} from "./helpers";

test.describe("day-detail spec", () => {
  test.beforeEach(async ({ page, request }) => {
    await resetApp(request);
    await prepareGuestPage(page);
  });

  test("a quiet past day uses gentle copy and can return to the calendar", async ({
    page,
  }) => {
    const past = shiftDate(utcToday(), -1);
    await page.goto(`/days/${past}`);

    await expect(page.getByText("A quiet day").first()).toBeVisible();
    await expect(page.getByText("Nothing noted. That is okay.")).toBeVisible();
    await expect(page.getByRole("link", { name: "Profile", exact: true })).toBeVisible();
    await expect(page.getByText("No feeling noted.")).toBeVisible();
    await expect(page.getByText("No practice noted.")).toBeVisible();

    await page.getByRole("link", { name: "Back to your days" }).click();
    await expect(page).toHaveURL(/\/calendar$/);
  });

  test("a completed past day shows practice, mood, and reflection", async ({
    page,
    request,
  }) => {
    const past = shiftDate(utcToday(), -2);
    await seedAssignment(request, {
      date: past,
      taskId: "mindful-breath",
      status: "completed",
      mood: 4,
      reflectionNote: "Felt calmer afterward",
      completedAt: `${past}T18:04:00.000Z`,
    });

    await page.goto(`/days/${past}`);
    await expect(page.getByText("Practice done").first()).toBeVisible();
    await expect(page.getByText("You showed up for this practice.")).toBeVisible();
    await expect(page.getByText("Take ten slow breaths")).toBeVisible();
    await expect(page.getByText("Good")).toBeVisible();
    await expect(page.getByText("Felt calmer afterward")).toBeVisible();
  });

  test("a future day is a preview only", async ({ page, request }) => {
    const future = shiftDate(utcToday(), 1);
    await page.goto(`/days/${future}`);

    await expect(page.getByText("Coming up")).toBeVisible();
    await expect(page.getByText("This day is still ahead.")).toBeVisible();
    await expect(page.getByText("A quiet day")).toHaveCount(0);

    const detail = await request.get(`${API_URL}/days/${future}`, {
      headers: guestHeaders(),
    });
    expect((await detail.json()).assignment).toBeNull();
  });

  test("opening today through a day URL lands on Today", async ({ page }) => {
    await page.goto(`/days/${utcToday()}`);
    await expect(page).toHaveURL(/\/today$/);
    await expect(page.getByText("Optional reflection")).toBeVisible();
  });

  test("day detail recovers from a failed load, and invalid dates are rejected", async ({
    page,
    request,
  }) => {
    const past = shiftDate(utcToday(), -1);
    await page.route(`http://localhost:8787/days/${past}`, async (route) => {
      await route.fulfill({
        status: 500,
        body: JSON.stringify({ message: "Could not load that day" }),
      });
    });

    await page.goto(`/days/${past}`);
    await expect(page.getByText("Could not load that day")).toBeVisible();
    await page.unroute(`http://localhost:8787/days/${past}`);
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(page.getByText("Nothing noted. That is okay.")).toBeVisible();

    const invalid = await request.get(`${API_URL}/days/30-12-2026`, {
      headers: guestHeaders(),
    });
    expect(invalid.status()).toBe(400);
    expect((await invalid.json()).message).toBe("Date must be YYYY-MM-DD.");
  });
});
