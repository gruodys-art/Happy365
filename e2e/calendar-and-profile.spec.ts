import { expect, test } from "@playwright/test";
import {
  mondaySundayWeek,
  prepareGuestPage,
  resetApp,
  shiftDate,
  utcToday,
} from "./helpers";

test.describe("calendar-and-profile spec", () => {
  test.beforeEach(async ({ page, request }) => {
    await resetApp(request);
    await prepareGuestPage(page);
  });

  test("landing stays a welcome without the persistent calendar", async ({
    page,
  }) => {
    await page.goto("/");
    await expect(page.getByRole("link", { name: "Begin today’s practice" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Your days" })).toBeVisible();
    await expect(page.getByRole("link", { name: "Profile", exact: true })).toBeVisible();
    await expect(
      page.getByText(
        "You can begin without signing in. Your days stay on this browser.",
      ),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Month", exact: true })).toHaveCount(0);
    await expect(page.getByText("Gathering your days…")).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Continue with Google" }),
    ).toHaveCount(0);
  });

  test("wide Today keeps the month calendar in view", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/today");
    await expect(page.getByText("Optional reflection")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Your days" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Month", exact: true })).toHaveCount(0);
    await page.getByRole("button", { name: "Next month" }).click();
    await expect(page.getByRole("button", { name: "Previous month" })).toBeVisible();
    await page.getByRole("button", { name: new RegExp(`^${utcToday()}, today`) }).click();
    await expect(page).toHaveURL(/\/today/);
  });

  test("wide calendar uses one grid and a quiet overview pane", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 720 });
    await page.goto("/calendar");
    await expect(page.getByRole("heading", { name: "Your days" }).first()).toBeVisible();
    await expect(page.getByText("Mon", { exact: true })).toBeVisible();
    await expect(
      page.getByText("Days will appear here as you go. Quiet days belong here too."),
    ).toHaveCount(2);
    await expect(
      page.getByRole("link", { name: "Back to today’s practice" }),
    ).toBeVisible();
    await expect(page.getByRole("button", { name: "Month", exact: true })).toHaveCount(0);
  });

  test("1024x600 uses the wide shell and a size just under it stays compact", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1024, height: 600 });
    await page.goto("/today");
    await expect(page.getByText("Optional reflection")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Your days" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Month", exact: true })).toHaveCount(0);

    await page.setViewportSize({ width: 1023, height: 600 });
    await expect(page.getByRole("button", { name: "Month", exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { name: "Your days" })).toHaveCount(0);
  });

  test("compact Today shows a week dock and month sheet", async ({ page }) => {
    await page.setViewportSize({ width: 375, height: 667 });
    const today = utcToday();
    const week = mondaySundayWeek(today);
    const calendarRequest = page.waitForRequest((request) => {
      const url = new URL(request.url());
      return (
        url.pathname === "/calendar" &&
        url.searchParams.get("from") === week.from &&
        url.searchParams.get("to") === week.to
      );
    });

    await page.goto("/today");
    await calendarRequest;
    await expect(page.getByText("Optional reflection")).toBeVisible();
    await expect(page.getByRole("button", { name: "Month", exact: true })).toBeVisible();
    await expect(
      page.getByRole("button", { name: new RegExp(`^${today}, today`) }),
    ).toBeVisible();

    const yesterday = shiftDate(today, -1);
    await page.getByRole("button", { name: `${yesterday}, a quiet day` }).click();
    await expect(page).toHaveURL(new RegExp(`/days/${yesterday}`));

    await page.goto("/today");
    await page.getByRole("button", { name: new RegExp(`^${today}, today`) }).click();
    await expect(page).toHaveURL(/\/today/);

    await page.getByRole("button", { name: "Month", exact: true }).click();
    await expect(page.getByRole("dialog", { name: "Your days" })).toBeVisible();
    await expect(page.getByText("Mon", { exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Close" }).click();
    await expect(page.getByRole("dialog", { name: "Your days" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Month", exact: true })).toBeVisible();

    await page.getByRole("button", { name: "Month", exact: true }).click();
    await expect(page.getByRole("dialog", { name: "Your days" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("dialog", { name: "Your days" })).toHaveCount(0);

    await page.getByRole("button", { name: "Month", exact: true }).click();
    await expect(page.getByRole("dialog", { name: "Your days" })).toBeVisible();
    await page.goBack();
    await expect(page.getByRole("dialog", { name: "Your days" })).toHaveCount(0);
    await expect(page).toHaveURL(/\/today/);
  });

  test("compact calendar hides the week dock and still opens a day", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 447, height: 442 });
    await page.goto("/calendar");
    await expect(page.getByRole("heading", { name: "Your days" }).first()).toBeVisible();
    await expect(page.getByRole("button", { name: "Month", exact: true })).toHaveCount(0);
    const yesterday = shiftDate(utcToday(), -1);
    await page.getByRole("button", { name: `${yesterday}, a quiet day` }).click();
    await expect(page).toHaveURL(new RegExp(`/days/${yesterday}`));
    await page.goto("/calendar");
    await page.getByRole("link", { name: "Back to today’s practice" }).click();
    await expect(page).toHaveURL(/\/today/);
    await expect(page.getByRole("button", { name: "Month", exact: true })).toBeVisible();
  });

  test("compact Today keeps practice actions reachable above the dock", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 320, height: 568 });
    let releaseMe = () => {};
    const meGate = new Promise<void>((resolve) => {
      releaseMe = resolve;
    });
    await page.route("http://localhost:8787/auth/me", async (route) => {
      await meGate;
      await route.continue();
    });
    try {
      await page.goto("/today");
      await expect(page.getByText("Optional reflection")).toBeVisible();
      releaseMe();
      await page.getByPlaceholder("How did that feel?").scrollIntoViewIfNeeded();
      await expect(page.getByRole("button", { name: "Mark complete" })).toBeVisible();
      await page.getByPlaceholder("How did that feel?").focus();
      await expect(page.getByPlaceholder("How did that feel?")).toBeFocused();
      await expect(page.getByRole("button", { name: "Mark complete" })).toBeVisible();
    } finally {
      releaseMe();
    }
  });

  test("short Today keeps reflection and complete reachable when the field is focused", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 447, height: 442 });
    await page.goto("/today");
    await expect(page.getByText("Optional reflection")).toBeVisible();
    await page.getByPlaceholder("How did that feel?").focus();
    await expect(page.getByPlaceholder("How did that feel?")).toBeFocused();
    await page.getByPlaceholder("How did that feel?").scrollIntoViewIfNeeded();
    await expect(page.getByPlaceholder("How did that feel?")).toBeVisible();
    await page.getByRole("button", { name: "Mark complete" }).scrollIntoViewIfNeeded();
    await expect(page.getByRole("button", { name: "Mark complete" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Month", exact: true })).toBeVisible();
  });

  test("completing today refreshes the visible Done marker", async ({ page }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/today");
    await page.getByRole("button", { name: "Good, 4 of 5" }).click();
    await page.getByRole("button", { name: "Mark complete" }).click();
    await expect(
      page.getByRole("button", { name: "Completed for today" }),
    ).toBeVisible();
    await expect(page.getByText("Done", { exact: true })).toBeVisible();
    await expect(
      page.getByRole("button", { name: new RegExp(`^${utcToday()}, today`) }),
    ).toBeVisible();
  });

  test("calendar first load shows gathering copy", async ({ page }) => {
    await page.route("http://localhost:8787/today", async (route) => {
      if (route.request().method() === "GET") {
        await new Promise((resolve) => setTimeout(resolve, 800));
      }
      await route.continue();
    });
    const loading = page.goto("/today");
    await expect(page.getByText("Gathering your days…")).toBeVisible();
    await loading;
    await expect(page.getByRole("heading", { name: "Your days" })).toBeVisible();
  });

  test("a later calendar load failure keeps the existing grid", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/today");
    await expect(page.getByRole("heading", { name: "Your days" })).toBeVisible();
    await page.route("http://localhost:8787/calendar**", async (route) => {
      await route.fulfill({
        status: 500,
        body: JSON.stringify({ message: "Could not load your days" }),
      });
    });
    await page.getByRole("button", { name: "Next month" }).click();
    await expect(page.getByText("Could not load your days")).toBeVisible();
    await expect(page.getByRole("button", { name: "Previous month" })).toBeVisible();
    await expect(page.getByText("Optional reflection")).toBeVisible();
  });

  test("calendar load failure does not block Today", async ({ page }) => {
    await page.route("http://localhost:8787/calendar**", async (route) => {
      await route.fulfill({
        status: 500,
        body: JSON.stringify({ message: "Could not load your days" }),
      });
    });
    await page.goto("/today");
    await expect(page.getByText("Optional reflection")).toBeVisible();
    await expect(page.getByText("Could not load your days")).toBeVisible();
    await expect(page.getByRole("button", { name: "Try again" })).toBeVisible();
  });

  test("Profile shows guest identity, Google sign-in, and a failed load retry", async ({
    page,
  }) => {
    await page.goto("/profile");
    await expect(page.getByRole("heading", { name: "Profile" }).first()).toBeVisible();
    await expect(
      page.getByText("Saved on this browser", { exact: true }),
    ).toBeVisible();
    await expect(
      page.getByText(
        "You can keep going on this browser, or sign in with Google to use the same days on another device.",
      ),
    ).toBeVisible();
    await expect(
      page.getByRole("button", { name: "Continue with Google" }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Continue with Google" }).click();
    await expect(page.getByText("Signed in with Google")).toBeVisible();
    await expect(page.getByText("E2E User")).toBeVisible();
    await expect(page.getByText("e2e@example.com")).toBeVisible();
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(
      page.getByText("Saved on this browser", { exact: true }),
    ).toBeVisible();
  });

  test("Profile loading and failed identity stay distinct from guest mode", async ({
    page,
  }) => {
    await page.route("http://localhost:8787/auth/me", async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 800));
      await route.fulfill({
        status: 500,
        body: JSON.stringify({ message: "Could not open profile" }),
      });
    });

    const loading = page.goto("/profile");
    await expect(page.getByText("Opening your profile…")).toBeVisible();
    await loading;
    await expect(
      page.getByText("Your profile could not be opened just now."),
    ).toBeVisible();
    await expect(
      page.getByText("Saved on this browser", { exact: true }),
    ).toHaveCount(0);
    await expect(
      page.getByRole("button", { name: "Continue with Google" }),
    ).toHaveCount(0);

    await page.unroute("http://localhost:8787/auth/me");
    await page.getByRole("button", { name: "Try again" }).click();
    await expect(
      page.getByText("Saved on this browser", { exact: true }),
    ).toBeVisible();
  });

  test("shell Profile control opens Profile from day detail", async ({
    page,
  }) => {
    const past = shiftDate(utcToday(), -1);
    await page.goto(`/days/${past}`);
    await expect(page.getByRole("link", { name: "Profile", exact: true })).toBeVisible();
    await page.getByRole("link", { name: "Profile", exact: true }).click();
    await expect(page).toHaveURL(/\/profile$/);
    await page.getByRole("link", { name: "Back to today’s practice" }).click();
    await expect(page).toHaveURL(/\/today$/);
  });

  test("Profile shows a calm error when Google sign-in fails", async ({
    page,
  }) => {
    await page.route("http://localhost:8787/auth/google", async (route) => {
      await route.fulfill({
        status: 401,
        body: JSON.stringify({ message: "Invalid Google token" }),
      });
    });
    await page.goto("/profile");
    await page.getByRole("button", { name: "Continue with Google" }).click();
    await expect(
      page.getByText(
        "Google sign-in did not finish. You can keep going on this browser, or try again.",
      ),
    ).toBeVisible();
    await page.getByRole("link", { name: "Back to today’s practice" }).click();
    await expect(page.getByText("Optional reflection")).toBeVisible();
  });

  test("signing in and out refreshes identity-scoped calendar markers", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1280, height: 800 });
    await page.goto("/today");
    await page.getByRole("button", { name: "Mark complete" }).click();
    await expect(
      page.getByRole("button", { name: "Completed for today" }),
    ).toBeVisible();
    await expect(page.getByText("Done", { exact: true })).toBeVisible();

    await page.getByRole("link", { name: "Profile", exact: true }).click();
    await page.getByRole("button", { name: "Continue with Google" }).click();
    await expect(page.getByText("Signed in with Google")).toBeVisible();
    await expect(
      page.getByRole("button", { name: new RegExp(`^${utcToday()}, today`) }),
    ).toBeVisible();

    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(
      page.getByText("Saved on this browser", { exact: true }),
    ).toBeVisible();
    await expect(page.getByText("Done", { exact: true })).toBeVisible();
  });
});
