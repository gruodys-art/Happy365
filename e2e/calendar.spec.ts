import { expect, test } from "@playwright/test";
import {
  API_URL,
  guestHeaders,
  prepareGuestPage,
  resetApp,
  shiftDate,
  utcToday,
} from "./helpers";

test.describe("calendar spec", () => {
  test.beforeEach(async ({ page, request }) => {
    await resetApp(request);
    await prepareGuestPage(page);
  });

  test("Your days shows a quiet month and opens today or another day", async ({
    page,
  }) => {
    const today = utcToday();
    const yesterday = shiftDate(today, -1);

    await page.goto("/calendar");
    await expect(page.getByRole("heading", { name: "Your days" }).first()).toBeVisible();
    await expect(
      page.getByText("Days will appear here as you go. Quiet days belong here too.").first(),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Continue with Google" }),
    ).toHaveCount(0);
    await expect(page.getByRole("link", { name: "Profile", exact: true })).toBeVisible();
    await expect(page.getByText("Mon", { exact: true })).toBeVisible();
    await expect(page.getByText("Sun")).toBeVisible();
    await expect(page.getByText("Practice", { exact: true })).toBeVisible();
    await expect(page.getByRole("button", { name: new RegExp(`^${today}, today`) })).toBeVisible();
    await expect(
      page.getByRole("button", { name: `${yesterday}, a quiet day` }),
    ).toBeVisible();

    await page.getByRole("button", { name: new RegExp(`^${today}, today`) }).click();
    await expect(page).toHaveURL(/\/today/);

    await page.goto("/calendar");
    await page.getByRole("button", { name: `${yesterday}, a quiet day` }).click();
    await expect(page).toHaveURL(new RegExp(`/days/${yesterday}`));
  });

  test("completing today marks Done on the calendar", async ({ page }) => {
    await page.goto("/today");
    await expect(page.getByText("Optional reflection")).toBeVisible();
    await page.getByRole("button", { name: "Good, 4 of 5" }).click();
    await page.getByRole("button", { name: "Mark complete" }).click();
    await expect(
      page.getByRole("button", { name: "Completed for today" }),
    ).toBeVisible();

    await page.getByRole("link", { name: "Your days" }).click();
    await expect(page.getByText("Done", { exact: true }).first()).toBeVisible();
    await expect(
      page.getByRole("button", { name: new RegExp(`^${utcToday()}, today`) }),
    ).toBeVisible();
  });

  test("month navigation reloads the grid, and Back returns to today", async ({
    page,
  }) => {
    await page.goto("/calendar");
    await expect(page.getByRole("heading", { name: "Your days" }).first()).toBeVisible();
    await page.getByRole("button", { name: "Next month" }).click();
    await expect(page.getByRole("button", { name: "Previous month" })).toBeVisible();
    await page.getByRole("link", { name: "Back to today’s practice" }).click();
    await expect(page).toHaveURL(/\/today/);
  });

  test("calendar recovers from a failed first load", async ({ page }) => {
    await page.route("http://localhost:8787/today", async (route) => {
      await route.fulfill({
        status: 500,
        body: JSON.stringify({ message: "Could not load your days" }),
      });
    });

    await page.goto("/calendar");
    await expect(page.getByText("Could not load your days")).toBeVisible();
    await page.unroute("http://localhost:8787/today");
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(page.getByRole("heading", { name: "Your days" }).first()).toBeVisible();
  });

  test("compact calendar shows the full month without the week dock", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    await page.goto("/calendar");
    await expect(page.getByRole("heading", { name: "Your days" }).first()).toBeVisible();
    await expect(
      page.getByText("Days will appear here as you go. Quiet days belong here too."),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Month", exact: true })).toHaveCount(0);
    await expect(page.getByText("Mon", { exact: true })).toBeVisible();
  });

  test("future previews do not create assignments, and invalid ranges are rejected", async ({
    request,
  }) => {
    const today = utcToday();
    const future = shiftDate(today, 1);
    const calendar = await request.get(
      `${API_URL}/calendar?from=${today}&to=${future}`,
      { headers: guestHeaders() },
    );
    const body = await calendar.json();
    const futureDay = body.days.find((day: { date: string }) => day.date === future);
    expect(futureDay.status).toBeNull();

    const day = await request.get(`${API_URL}/days/${future}`, {
      headers: guestHeaders(),
    });
    expect((await day.json()).assignment).toBeNull();

    expect(
      (
        await request.get(`${API_URL}/calendar?from=2026-13-40&to=2026-12-30`, {
          headers: guestHeaders(),
        })
      ).status(),
    ).toBe(400);
    expect(
      (
        await request.get(`${API_URL}/calendar?from=2026-12-30&to=2026-12-01`, {
          headers: guestHeaders(),
        })
      ).status(),
    ).toBe(400);
    expect(
      (
        await request.get(`${API_URL}/calendar?from=2026-12-01&to=2027-01-12`, {
          headers: guestHeaders(),
        })
      ).status(),
    ).toBe(400);
  });
});
