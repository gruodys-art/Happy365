import { expect, type APIRequestContext, type Page } from "@playwright/test";

export const API_URL = "http://localhost:8787";
export const E2E_BROWSER_ID = "11111111-1111-4111-8111-111111111111";
export const OTHER_BROWSER_ID = "22222222-2222-4222-8222-222222222222";
export const E2E_GOOGLE_TOKEN = "e2e-google:e2e-user:e2e@example.com";

export function apiPath(path: string): string {
  return `${API_URL}${path}`;
}

export function utcToday(): string {
  return new Date().toISOString().slice(0, 10);
}

export function shiftDate(date: string, days: number): string {
  const [year, month, day] = date.split("-").map(Number);
  return new Date(Date.UTC(year, month - 1, day + days))
    .toISOString()
    .slice(0, 10);
}

export function mondaySundayWeek(date: string): { from: string; to: string } {
  const [year, month, day] = date.split("-").map(Number);
  const utc = new Date(Date.UTC(year, month - 1, day));
  const mondayOffset = (utc.getUTCDay() + 6) % 7;
  const from = shiftDate(date, -mondayOffset);
  return { from, to: shiftDate(from, 6) };
}

export function guestHeaders(
  browserId: string = E2E_BROWSER_ID,
): Record<string, string> {
  return { "X-Browser-Id": browserId };
}

export async function prepareGuestPage(
  page: Page,
  browserId: string = E2E_BROWSER_ID,
): Promise<void> {
  await page.addInitScript((id) => {
    window.localStorage.setItem("happy365.browserId", id);
  }, browserId);
}

export async function resetApp(request: APIRequestContext): Promise<void> {
  const response = await request.post(`${API_URL}/e2e/reset`);
  expect(response.ok()).toBeTruthy();
}

export async function seedAssignment(
  request: APIRequestContext,
  body: {
    date: string;
    taskId: string;
    status?: "assigned" | "completed";
    mood?: 1 | 2 | 3 | 4 | 5;
    reflectionNote?: string;
    completedAt?: string;
  },
  browserId: string = E2E_BROWSER_ID,
): Promise<void> {
  const response = await request.post(`${API_URL}/e2e/assignments`, {
    data: body,
    headers: guestHeaders(browserId),
  });
  expect(response.ok()).toBeTruthy();
}

export async function openToday(page: Page): Promise<void> {
  await prepareGuestPage(page);
  await page.goto("/today");
  await expect(page.getByText("Optional reflection")).toBeVisible();
}

export async function reloadStore(request: APIRequestContext): Promise<void> {
  const response = await request.post(`${API_URL}/e2e/reload-store`);
  expect(response.ok()).toBeTruthy();
}
