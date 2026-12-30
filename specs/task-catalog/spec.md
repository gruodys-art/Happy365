# Feature: Task catalog

- **Slug:** `task-catalog`
- **Status:** implemented
- **Owner:** Creative PM

## Problem and outcome

Happy365 needs a small set of doable daily practices across gratitude, connection, movement, mindfulness, kindness, and rest. The catalog is the source of those practices for assignment and previews.

## Scope

### In

- In-memory catalog of six tasks
- Categories: gratitude, connection, movement, mindfulness, kindness, rest
- Difficulty: easy or medium
- `GET /tasks` returns the full catalog
- Deterministic task pick for a date, used by today, calendar, and day detail

### Out

- User-authored tasks
- Catalog editing UI
- More than the six shipped tasks
- Frontend catalog browser (`GET /tasks` is API-only today)
- Requiring identity to read the catalog

`GET /tasks` stays public. See [`google-login`](../google-login/spec.md).

## User stories

- As a person using Happy365, I want today’s practice to come from a small, gentle catalog, so that the task feels doable.
- As an API client, I want to list the catalog, so that I can see every available practice.

## Acceptance criteria

- [x] Given `GET /tasks`, when the catalog loads, then it returns these six tasks with id, title, description, category, estimatedMinutes, and difficulty:
  - `gratitude-three` — Name three good things — gratitude — 5 min — easy
  - `kind-message` — Send one kind message — kindness — 5 min — easy
  - `mindful-breath` — Take ten slow breaths — mindfulness — 3 min — easy
  - `short-walk` — Step outside for five minutes — movement — 5 min — easy
  - `check-in` — Check in with someone — connection — 10 min — medium
  - `gentle-rest` — Protect ten minutes of rest — rest — 10 min — easy
- [x] Given a date `YYYY-MM-DD`, when a task is picked, then the same date always maps to the same catalog task.
- [x] Given task descriptions, when they are shown, then they stay optional, short, and free of forced positivity.
- [x] Loading, empty, and error states: API returns the catalog; there is no dedicated catalog screen.
- [x] API request and response shapes match `TasksResponseDto` and any client types that consume the catalog.

## API contract

`GET /tasks`

Response:

```json
{
  "tasks": [
    {
      "id": "gratitude-three",
      "title": "Name three good things",
      "description": "Write down three things that went okay today, even tiny ones. No need to force positivity.",
      "category": "gratitude",
      "estimatedMinutes": 5,
      "difficulty": "easy"
    }
  ]
}
```

Shipped descriptions:

- Name three good things: “Write down three things that went okay today, even tiny ones. No need to force positivity.”
- Send one kind message: “Text or tell someone one appreciative sentence. Keep it genuine and short.”
- Take ten slow breaths: “Sit comfortably and breathe slowly ten times. If your mind wanders, gently return.”
- Step outside for five minutes: “Take a short walk or stand outside. Notice one sight, one sound, and one sensation.”
- Check in with someone: “Ask a friend or family member how they are doing—and listen without fixing.”
- Protect ten minutes of rest: “Put your phone aside and rest quietly for ten minutes. Rest counts as progress.”

## Wellbeing and safety

- Tasks are short, optional practices for a general wellness audience.
- Rest is treated as progress.
- Gratitude copy explicitly avoids forced positivity.
- Psychologist review is required before catalog copy changes.
- Crisis, diagnosis, or treatment claims: none.

## Open questions

- Should the client ever show the full catalog, or keep `GET /tasks` API-only?

## Automated tests

- Scenarios: `e2e/task-catalog.spec.ts`

## Implementation notes

- Catalog: `backend/src/modules/tasks/repositories/task.catalog.ts`
- Picker: `backend/src/modules/tasks/domain/task-picker.ts` (character-code sum of the date modulo catalog length)
- Do not invent extra tasks in assignment or calendar code; pick from this catalog.
