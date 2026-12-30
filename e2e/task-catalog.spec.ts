import { expect, test } from "@playwright/test";
import {
  API_URL,
  guestHeaders,
  openToday,
  prepareGuestPage,
  resetApp,
} from "./helpers";

const EXPECTED_TASKS = [
  {
    id: "gratitude-three",
    title: "Name three good things",
    description:
      "Write down three things that went okay today, even tiny ones. No need to force positivity.",
    category: "gratitude",
    estimatedMinutes: 5,
    difficulty: "easy",
  },
  {
    id: "kind-message",
    title: "Send one kind message",
    description:
      "Text or tell someone one appreciative sentence. Keep it genuine and short.",
    category: "kindness",
    estimatedMinutes: 5,
    difficulty: "easy",
  },
  {
    id: "mindful-breath",
    title: "Take ten slow breaths",
    description:
      "Sit comfortably and breathe slowly ten times. If your mind wanders, gently return.",
    category: "mindfulness",
    estimatedMinutes: 3,
    difficulty: "easy",
  },
  {
    id: "short-walk",
    title: "Step outside for five minutes",
    description:
      "Take a short walk or stand outside. Notice one sight, one sound, and one sensation.",
    category: "movement",
    estimatedMinutes: 5,
    difficulty: "easy",
  },
  {
    id: "check-in",
    title: "Check in with someone",
    description:
      "Ask a friend or family member how they are doing—and listen without fixing.",
    category: "connection",
    estimatedMinutes: 10,
    difficulty: "medium",
  },
  {
    id: "gentle-rest",
    title: "Protect ten minutes of rest",
    description:
      "Put your phone aside and rest quietly for ten minutes. Rest counts as progress.",
    category: "rest",
    estimatedMinutes: 10,
    difficulty: "easy",
  },
];

test.describe("task-catalog spec", () => {
  test.beforeEach(async ({ page, request }) => {
    await resetApp(request);
    await prepareGuestPage(page);
  });

  test("the catalog lists the six shipped practices", async ({ request }) => {
    const response = await request.get(`${API_URL}/tasks`);
    expect(response.ok()).toBeTruthy();
    expect(await response.json()).toEqual({ tasks: EXPECTED_TASKS });
  });

  test("today's practice comes from the catalog and stays stable", async ({
    page,
    request,
  }) => {
    const first = await request.get(`${API_URL}/today`, {
      headers: guestHeaders(),
    });
    const second = await request.get(`${API_URL}/today`, {
      headers: guestHeaders(),
    });
    const firstBody = await first.json();
    const secondBody = await second.json();

    expect(secondBody.task.id).toBe(firstBody.task.id);
    expect(EXPECTED_TASKS.some((task) => task.id === firstBody.task.id)).toBe(
      true,
    );

    await openToday(page);
    await expect(page.getByText(firstBody.task.title)).toBeVisible();
    await expect(page.getByText(firstBody.task.description)).toBeVisible();
  });
});
