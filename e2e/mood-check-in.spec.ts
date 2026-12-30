import { expect, test } from "@playwright/test";
import {
  API_URL,
  guestHeaders,
  openToday,
  prepareGuestPage,
  resetApp,
} from "./helpers";

test.describe("mood-check-in spec", () => {
  test.beforeEach(async ({ page, request }) => {
    await resetApp(request);
    await prepareGuestPage(page);
  });

  test("check-in is optional and can be skipped", async ({ page }) => {
    await openToday(page);

    await expect(page.getByText("Want to note how today feels?")).toBeVisible();
    await expect(
      page.getByText("Optional. Skip anytime. There is no right answer."),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Sad, 1 of 5" })).toBeVisible();
    await expect(
      page.getByRole("button", { name: "A bit down, 2 of 5" }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Okay, 3 of 5" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Good, 4 of 5" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Happy, 5 of 5" })).toBeVisible();

    await page.getByRole("button", { name: "Skip for today" }).click();
    await expect(
      page.getByText("You can still add a note later today."),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Mark complete" })).toBeEnabled();
  });

  test("a person can save and change today's feeling without completing", async ({
    page,
    request,
  }) => {
    await openToday(page);
    await page.getByRole("button", { name: "Good, 4 of 5" }).click();
    await expect(
      page.getByText(
        "Thanks for noticing. You can change this later today if you like.",
      ),
    ).toBeVisible();

    await page.getByRole("button", { name: "Happy, 5 of 5" }).click();
    const today = await request.get(`${API_URL}/today`, {
      headers: guestHeaders(),
    });
    const body = await today.json();
    expect(body.assignment.mood).toBe(5);
    expect(body.assignment.status).toBe("assigned");
    expect(body.streak).toBe(0);
  });

  test("a heavy day shows gentle copy and the practice stays optional", async ({
    page,
  }) => {
    await openToday(page);
    await page.getByRole("button", { name: "Sad, 1 of 5" }).click();
    await expect(
      page.getByText("Thanks for being honest. Heavy days are allowed here."),
    ).toBeVisible();
    await expect(
      page.getByText("Today’s practice is still optional. Rest counts too."),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Mark complete" })).toBeEnabled();
  });

  test("a failed check-in keeps the previous feeling", async ({ page }) => {
    await openToday(page);
    await page.getByRole("button", { name: "Okay, 3 of 5" }).click();
    await expect(
      page.getByText(
        "Thanks for noticing. You can change this later today if you like.",
      ),
    ).toBeVisible();

    await page.route("http://localhost:8787/today/mood", async (route) => {
      await route.fulfill({
        status: 500,
        body: JSON.stringify({ message: "Could not save today’s check-in" }),
      });
    });

    await page.getByRole("button", { name: "Happy, 5 of 5" }).click();
    await expect(page.getByText("Could not save today’s check-in")).toBeVisible();
    await expect(page.getByRole("button", { name: "Okay, 3 of 5" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  test("invalid mood is rejected and a first check-in creates today's assignment", async ({
    request,
  }) => {
    expect(
      (
        await request.put(`${API_URL}/today/mood`, {
          data: {},
          headers: guestHeaders(),
        })
      ).status(),
    ).toBe(400);
    expect(
      (
        await request.put(`${API_URL}/today/mood`, {
          data: { mood: 0 },
          headers: guestHeaders(),
        })
      ).status(),
    ).toBe(400);

    const saved = await request.put(`${API_URL}/today/mood`, {
      data: { mood: 4 },
      headers: guestHeaders(),
    });
    expect(saved.ok()).toBeTruthy();
    const body = await saved.json();
    expect(body.assignment.mood).toBe(4);
    expect(body.assignment.status).toBe("assigned");
    expect(body.streak).toBe(0);
  });
});
