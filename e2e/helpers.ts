import { expect, type APIRequestContext, type Page } from "@playwright/test";

export const API_URL = "http://localhost:8787";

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
): Promise<void> {
  const response = await request.post(`${API_URL}/e2e/assignments`, {
    data: body,
  });
  expect(response.ok()).toBeTruthy();
}

export async function openToday(page: Page): Promise<void> {
  await page.goto("/today");
  await expect(page.getByText("Optional reflection")).toBeVisible();
}
