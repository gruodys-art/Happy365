import { expect, test } from "@playwright/test";
import {
  API_URL,
  apiPath,
  guestHeaders,
  openToday,
  prepareGuestPage,
  resetApp,
  utcToday,
} from "./helpers";

test.describe("today-practice spec", () => {
  test.beforeEach(async ({ page, request }) => {
    await resetApp(request);
    await prepareGuestPage(page);
  });

  test("opening Today assigns one practice and shows the support note", async ({
    page,
    request,
  }) => {
    await openToday(page);

    const today = await request.get(`${API_URL}/today`, {
      headers: guestHeaders(),
    });
    const body = await today.json();

    await expect(page.getByText("Happy365", { exact: true })).toBeVisible();
    await expect(page.getByText(utcToday())).toBeVisible();
    await expect(page.getByText(body.task.title)).toBeVisible();
    await expect(page.getByText(body.task.description)).toBeVisible();
    await expect(
      page.getByText(
        `${body.task.estimatedMinutes} min · ${body.task.category} · streak ${body.streak}`,
      ),
    ).toBeVisible();
    await expect(page.getByText("Need more support?")).toBeVisible();
    await expect(
      page.getByText(
        "Happy365 is a wellness companion, not therapy or crisis care. If you need more support, local emergency services or a trusted person can help.",
      ),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Profile", exact: true })).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Continue with Google" }),
    ).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Sign out" })).toHaveCount(0);

    expect(body.assignment.status).toBe("assigned");
    expect(body.assignment.date).toBe(utcToday());
  });

  test("a person can complete today with an optional reflection", async ({
    page,
  }) => {
    await openToday(page);
    await page.getByPlaceholder("How did that feel?").fill("Felt calmer afterward");
    await page.getByRole("button", { name: "Mark complete" }).click();

    await expect(
      page.getByRole("button", { name: "Completed for today" }),
    ).toBeVisible();
    await expect(page.getByPlaceholder("How did that feel?")).not.toBeEditable();
    await expect(page.getByText(/streak 1/)).toBeVisible();
  });

  test("Today shows loading, then recovers from a failed load", async ({
    page,
  }) => {
    await page.route(apiPath("/today"), async (route) => {
      if (route.request().method() === "GET") {
        await new Promise((resolve) => setTimeout(resolve, 800));
        await route.fulfill({
          status: 500,
          contentType: "application/json",
          body: JSON.stringify({ message: "Could not load today’s task" }),
        });
        return;
      }
      await route.continue();
    });

    const loading = page.goto("/today");
    await expect(page.getByText("Loading today’s practice…")).toBeVisible();
    await loading;
    await expect(page.getByText("Could not load today’s task").first()).toBeVisible();

    await page.unroute(apiPath("/today"));
    const retries = page.getByRole("button", { name: "Try again" });
    const retryCount = await retries.count();
    for (let index = 0; index < retryCount; index += 1) {
      await retries.nth(0).click();
    }
    await expect(page.getByText("Optional reflection")).toBeVisible();
  });

  test("Today shows an empty state when no task is returned", async ({
    page,
  }) => {
    await page.route(apiPath("/today"), async (route) => {
      if (route.request().method() === "GET") {
        await route.fulfill({
          status: 200,
          contentType: "application/json",
          body: "null",
        });
        return;
      }
      await route.continue();
    });

    await page.goto("/today");
    await expect(page.getByText("No task for today yet.")).toBeVisible();
  });

  test("complete shows Saving, and a failed complete can be retried", async ({
    page,
  }) => {
    await openToday(page);

    await page.route(apiPath("/today/complete"), async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 800));
      await route.fulfill({
        status: 500,
        body: JSON.stringify({ message: "Could not complete task" }),
      });
    });

    await page.getByRole("button", { name: "Mark complete" }).click();
    await expect(page.getByRole("button", { name: "Saving…" })).toBeVisible();
    await expect(page.getByText("Could not complete task")).toBeVisible();
    await expect(page.getByRole("button", { name: "Mark complete" })).toBeVisible();
  });

  test("completing twice does not raise the streak, and invalid complete is rejected", async ({
    request,
  }) => {
    const missing = await request.post(`${API_URL}/today/complete`, {
      data: {},
      headers: guestHeaders(),
    });
    expect(missing.status()).toBe(404);
    expect((await missing.json()).message).toBe(
      "No assignment for today. Call GET /today first.",
    );

    await request.get(`${API_URL}/today`, { headers: guestHeaders() });
    const oversized = await request.post(`${API_URL}/today/complete`, {
      data: { reflectionNote: "x".repeat(2001) },
      headers: guestHeaders(),
    });
    expect(oversized.status()).toBe(400);

    const invalidMood = await request.post(`${API_URL}/today/complete`, {
      data: { mood: 9 },
      headers: guestHeaders(),
    });
    expect(invalidMood.status()).toBe(400);

    const first = await request.post(`${API_URL}/today/complete`, {
      data: {},
      headers: guestHeaders(),
    });
    const second = await request.post(`${API_URL}/today/complete`, {
      data: { reflectionNote: "ignored" },
      headers: guestHeaders(),
    });
    expect((await first.json()).streak).toBe(1);
    expect((await second.json()).streak).toBe(1);
  });

  test("Your days opens the calendar from Today", async ({ page }) => {
    await openToday(page);
    await page.getByRole("link", { name: "Your days" }).click();
    await expect(page).toHaveURL(/\/calendar$/);
  });
});
