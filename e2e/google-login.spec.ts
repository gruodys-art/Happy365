import { expect, test } from "@playwright/test";
import {
  API_URL,
  E2E_BROWSER_ID,
  E2E_GOOGLE_TOKEN,
  OTHER_BROWSER_ID,
  guestHeaders,
  openToday,
  prepareGuestPage,
  reloadStore,
  resetApp,
  utcToday,
} from "./helpers";

test.describe("google-login spec", () => {
  test.beforeEach(async ({ page, request }) => {
    await resetApp(request);
    await prepareGuestPage(page);
  });

  test("a first visit stores a browser identity and keeps guest practice available", async ({
    page,
  }) => {
    await page.goto("/");
    const browserId = await page.evaluate(() =>
      window.localStorage.getItem("happy365.browserId"),
    );
    expect(browserId).toBe(E2E_BROWSER_ID);

    await expect(
      page.getByRole("link", { name: "Begin today’s practice" }),
    ).toBeVisible();
    await expect(
      page.getByText(
        "You can begin without signing in. Your days stay on this browser.",
      ),
    ).toBeVisible();
    await expect(
      page.getByText("Saved on this browser", { exact: true }),
    ).toHaveCount(0);
    await page.getByRole("link", { name: "Begin today’s practice" }).click();
    await expect(page.getByText("Optional reflection")).toBeVisible();
    await expect(
      page.getByText("Saved on this browser", { exact: true }),
    ).toHaveCount(0);
  });

  test("two browser identities do not share practice or streak", async ({
    request,
  }) => {
    await request.get(`${API_URL}/today`, { headers: guestHeaders() });
    const completed = await request.post(`${API_URL}/today/complete`, {
      data: { reflectionNote: "Guest A" },
      headers: guestHeaders(),
    });
    expect((await completed.json()).streak).toBe(1);

    const other = await request.get(`${API_URL}/today`, {
      headers: guestHeaders(OTHER_BROWSER_ID),
    });
    const otherBody = await other.json();
    expect(otherBody.assignment.status).toBe("assigned");
    expect(otherBody.assignment.reflectionNote).toBeUndefined();
    expect(otherBody.streak).toBe(0);
  });

  test("guest days survive a store reload from SQL", async ({ request }) => {
    await request.get(`${API_URL}/today`, { headers: guestHeaders() });
    await request.put(`${API_URL}/today/mood`, {
      data: { mood: 4 },
      headers: guestHeaders(),
    });
    await request.post(`${API_URL}/today/complete`, {
      data: { reflectionNote: "Kept after reload", mood: 4 },
      headers: guestHeaders(),
    });

    await reloadStore(request);

    const today = await request.get(`${API_URL}/today`, {
      headers: guestHeaders(),
    });
    const body = await today.json();
    expect(body.assignment.status).toBe("completed");
    expect(body.assignment.mood).toBe(4);
    expect(body.assignment.reflectionNote).toBe("Kept after reload");
    expect(body.streak).toBe(1);
  });

  test("Google sign-in is optional and can use the e2e token", async ({
    page,
    request,
  }) => {
    await openToday(page);
    await page.getByRole("button", { name: "Mark complete" }).click();
    await expect(
      page.getByRole("button", { name: "Completed for today" }),
    ).toBeVisible();

    await page.getByRole("link", { name: "Profile", exact: true }).click();
    await expect(page).toHaveURL(/\/profile$/);
    await page.getByRole("button", { name: "Continue with Google" }).click();
    await expect(page.getByText("Signed in with Google")).toBeVisible();
    await expect(page.getByRole("button", { name: "Sign out" })).toBeVisible();
    await expect(
      page.getByText(
        "Days from this browser were added where this Google account did not already have them. Days saved on this browser stay here if you sign out.",
      ),
    ).toBeVisible();
    await page.getByRole("link", { name: "Back to today’s practice" }).click();
    await expect(page).toHaveURL(/\/today$/);
    await expect(
      page.getByText(/streak 1/).filter({ visible: true }),
    ).toBeVisible();

    const sessionToken = await page.evaluate(() =>
      window.localStorage.getItem("happy365.sessionToken"),
    );
    expect(sessionToken).toBeTruthy();

    const googleToday = await request.get(`${API_URL}/today`, {
      headers: {
        Authorization: `Bearer ${sessionToken}`,
        "X-Browser-Id": OTHER_BROWSER_ID,
      },
    });
    expect((await googleToday.json()).assignment.status).toBe("completed");

    const otherGuest = await request.get(`${API_URL}/today`, {
      headers: guestHeaders(OTHER_BROWSER_ID),
    });
    expect((await otherGuest.json()).assignment.status).toBe("assigned");

    await page.getByRole("link", { name: "Profile", exact: true }).click();
    await page.getByRole("button", { name: "Sign out" }).click();
    await expect(
      page.getByText("Saved on this browser", { exact: true }).filter({
        visible: true,
      }),
    ).toBeVisible();
    await expect(
      page
        .getByText("You’re signed out. Days saved on this browser are still here.")
        .filter({ visible: true }),
    ).toBeVisible();
    await page.getByRole("link", { name: "Back to today’s practice" }).click();
    await expect(
      page
        .getByRole("button", { name: "Completed for today" })
        .filter({ visible: true }),
    ).toBeVisible();
  });

  test("merge keeps an existing Google day and copies only missing guest dates", async ({
    request,
  }) => {
    const login = await request.post(`${API_URL}/auth/google`, {
      data: { idToken: E2E_GOOGLE_TOKEN },
    });
    const session = await login.json();
    await request.get(`${API_URL}/today`, {
      headers: { Authorization: `Bearer ${session.sessionToken}` },
    });
    await request.post(`${API_URL}/today/complete`, {
      data: { reflectionNote: "Google day" },
      headers: { Authorization: `Bearer ${session.sessionToken}` },
    });

    await request.get(`${API_URL}/today`, { headers: guestHeaders() });
    await request.post(`${API_URL}/today/complete`, {
      data: { reflectionNote: "Guest day" },
      headers: guestHeaders(),
    });

    const merged = await request.post(`${API_URL}/auth/google`, {
      data: { idToken: E2E_GOOGLE_TOKEN, browserId: E2E_BROWSER_ID },
    });
    const mergedSession = await merged.json();
    const googleToday = await request.get(`${API_URL}/today`, {
      headers: { Authorization: `Bearer ${mergedSession.sessionToken}` },
    });
    expect((await googleToday.json()).assignment.reflectionNote).toBe(
      "Google day",
    );

    const guestToday = await request.get(`${API_URL}/today`, {
      headers: guestHeaders(),
    });
    expect((await guestToday.json()).assignment.reflectionNote).toBe("Guest day");
  });

  test("user-data endpoints reject missing identity while health and tasks stay public", async ({
    request,
  }) => {
    expect((await request.get(`${API_URL}/today`)).status()).toBe(401);
    expect(
      (await request.get(`${API_URL}/calendar?from=${utcToday()}&to=${utcToday()}`)).status(),
    ).toBe(401);
    expect((await request.get(`${API_URL}/health`)).ok()).toBeTruthy();
    expect((await request.get(`${API_URL}/tasks`)).ok()).toBeTruthy();
  });

  test("the e2e Google token creates a session", async ({ request }) => {
    const login = await request.post(`${API_URL}/auth/google`, {
      data: { idToken: E2E_GOOGLE_TOKEN, browserId: E2E_BROWSER_ID },
    });
    expect(login.ok()).toBeTruthy();
    const body = await login.json();
    expect(body.user.kind).toBe("google");
    expect(body.user.email).toBe("e2e@example.com");
    expect(body.sessionToken).toBeTruthy();

    const me = await request.get(`${API_URL}/auth/me`, {
      headers: { Authorization: `Bearer ${body.sessionToken}` },
    });
    expect(await me.json()).toMatchObject({
      kind: "google",
      user: { kind: "google", email: "e2e@example.com" },
    });
  });
});
