import { expect, test } from "@playwright/test";
import { prepareGuestPage } from "./helpers";

test.describe("landing spec", () => {
  test.beforeEach(async ({ page }) => {
    await prepareGuestPage(page);
  });

  test("a visitor can read the welcome and start today's practice", async ({
    page,
  }) => {
    await page.goto("/");

    await expect(page.getByText("Happy365")).toBeVisible();
    await expect(page.getByText("One gentle practice, every day")).toBeVisible();
    await expect(
      page.getByText("Small daily updates improve how you feel"),
    ).toBeVisible();
    await expect(
      page.getByText(
        "A single day rarely feels like progress. That is how it begins. One doable practice will not remake your life by tonight. Kept gently — the way a tiny improvement compounds — those ordinary updates can change your overall feeling across a year.",
      ),
    ).toBeVisible();
    await expect(
      page.getByText(
        "You do not need a bigger plan. You need a small one you can actually do today, and the patience to let it accumulate.",
      ),
    ).toBeVisible();
    await expect(
      page.getByText("One small practice. A few quiet minutes is a real start."),
    ).toBeVisible();
    await expect(
      page.getByText("Show up when you can. A missed day changes nothing about you."),
    ).toBeVisible();
    await expect(
      page.getByText(
        "Those small updates add up, and your overall feeling can shift with them.",
      ),
    ).toBeVisible();
    await expect(
      page.getByText(
        "A wellness companion for daily habits. Not therapy or medical care.",
      ),
    ).toBeVisible();
    await expect(
      page.getByText(
        "You can begin without signing in. Your days stay on this browser.",
      ),
    ).toBeVisible();
    await expect(page.getByRole("link", { name: "Profile", exact: true })).toBeVisible();
    await expect(
      page.getByText(
        "You can keep going on this browser, or sign in with Google to use the same days on another device.",
      ),
    ).toHaveCount(0);
    await expect(
      page.getByText("Saved on this browser", { exact: true }),
    ).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Continue with Google" }),
    ).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Sign out" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Month", exact: true })).toHaveCount(0);

    await page.getByRole("link", { name: "Begin today’s practice" }).click();
    await expect(page).toHaveURL(/\/today$/);
    await expect(page.getByText("Optional reflection")).toBeVisible();
  });

  test("a visitor can open their days from the welcome screen", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Your days" }).click();
    await expect(page).toHaveURL(/\/calendar$/);
    await expect(page.getByRole("heading", { name: "Your days" }).first()).toBeVisible();
  });

  test("a visitor can open Profile from the welcome screen", async ({
    page,
  }) => {
    await page.goto("/");
    await page.getByRole("link", { name: "Profile", exact: true }).click();
    await expect(page).toHaveURL(/\/profile$/);
    await expect(page.getByRole("heading", { name: "Profile" }).first()).toBeVisible();
  });
});
