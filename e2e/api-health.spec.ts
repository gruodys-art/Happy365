import { expect, test } from "@playwright/test";
import { API_URL } from "./helpers";

test.describe("api-health spec", () => {
  test("the API reports liveness and publishes docs", async ({
    page,
    request,
  }) => {
    const health = await request.get(`${API_URL}/health`);
    expect(health.ok()).toBeTruthy();
    expect(await health.json()).toEqual({
      ok: true,
      service: "happy365-backend",
    });

    const openApi = await request.get(`${API_URL}/openapi.json`);
    expect(openApi.ok()).toBeTruthy();
    const document = await openApi.json();
    expect(document.openapi).toMatch(/^3\./);
    expect(document.info.title).toBe("Happy365 API");

    await page.goto(`${API_URL}/docs`);
    await expect(page).toHaveTitle(/Happy365 API Docs/);
  });
});
