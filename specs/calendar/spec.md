# Feature: Calendar

- **Slug:** `calendar`
- **Status:** implemented
- **Owner:** Creative PM

## Problem and outcome

People need a quiet way to look back at practice and check-ins, and to see what is coming up, without turning history into a scoreboard. After this flow, they can browse months and open a day.

## Scope

### In

- Calendar screen at `/calendar`, titled “Your days”
- Month grid Monday–Sunday, 42 cells, including leading and trailing days
- Previous / next month navigation
- `GET /calendar?from=&to=` for the visible grid range
- Bootstrap with `GET /today` so the current month uses the API’s today
- Day markers: mood image, “Done”, “Today”
- Legend: Practice, Check-in, Quiet day
- Tap today opens `/today`; tap any other date opens `/days/:date`
- Loading, error, retry, and in-month reload spinner

### Out

- Completing or checking in from the calendar
- Year view or infinite history UI
- Streak charts or gamified heatmaps
- Creating assignments for future days
- Required login to view the calendar

Calendar data is scoped to the identified user. Identity rules are specified in [`google-login`](../google-login/spec.md).

## User stories

- As a person using Happy365, I want to see my days in a month view, so that I can notice practice and check-ins without pressure.
- As a person browsing, I want quiet days to belong on the calendar too, so that a missed practice is not treated as failure.
- As a person opening today from the calendar, I want to land on today’s practice, so that I can continue the core loop.

## Acceptance criteria

- [x] Given `/calendar`, when the first load is in progress, then the screen shows a spinner and “Gathering your days…”.
- [x] Given `/calendar`, when the first load fails, then the screen shows the error and “Try again”.
- [x] Given a successful load, when the screen renders, then it shows “Your days” and “Days will appear here as you go. Quiet days belong here too.”
- [x] Given a month is visible, when the grid renders, then weekdays are Mon–Sun and the range is exactly 42 days.
- [x] Given the visible range, when `GET /calendar` is called, then `from` and `to` match the grid start and end.
- [x] Given a completed day, when its cell renders, then it shows “Done”.
- [x] Given today, when its cell renders, then it is marked Today and tapping it opens `/today`.
- [x] Given a past or future date, when its cell is tapped, then the app opens `/days/:date`.
- [x] Given a saved mood, when the cell renders, then it shows that mood image.
- [x] Given a future day, when the cell renders, then it uses the future style and the API returns `status: null` without creating an assignment.
- [x] Given a past day with no stored assignment, when the calendar returns it, then `status` is `null` and the UI treats it as a quiet day.
- [x] Given Prev or Next, when the month changes, then the calendar reloads for the new 42-day grid.
- [x] Given a later load fails after a grid exists, when the screen renders, then the error appears below the grid.
- [x] Given invalid `from`/`to`, a reversed range, or a range longer than 42 days, when `GET /calendar` runs, then the API returns 400.
- [x] Given the calendar footer, when “Back to today’s practice” is tapped, then the app opens `/today`.
- [x] API request and response shapes match backend DTOs and `frontend/src/types/api.ts`.

## API contract

`GET /calendar?from=YYYY-MM-DD&to=YYYY-MM-DD`

Response:

```json
{
  "today": "2026-12-30",
  "from": "2026-11-30",
  "to": "2027-01-10",
  "days": [
    {
      "date": "2026-12-30",
      "timing": "today",
      "task": { "id": "gentle-rest", "title": "Protect ten minutes of rest", "category": "rest" },
      "status": "assigned",
      "mood": 4
    }
  ]
}
```

Rules:

- Inclusive range, max 42 days
- `timing` is `past`, `today`, or `future`
- Future days preview the picked task and omit mood, status, and assignment creation
- Past/today days include stored `status`, `mood`, and `completedAt` when present

Errors:

- 400 `from` and `to` must be valid `YYYY-MM-DD` dates
- 400 `from` must be on or before `to`
- 400 Calendar range cannot exceed 42 days
- 401 identity missing or invalid

`GET /calendar` and the bootstrap `GET /today` require a valid session or `browserId`. Response shapes stay as shipped. See [`google-login`](../google-login/spec.md).

The calendar screen also calls `GET /today` once to learn the API’s current date.

## Wellbeing and safety

- Helper copy treats quiet days as belonging on the calendar.
- Accessibility labels use “a quiet day” rather than “missed” or “failed”.
- No streak, ranking, or broken-chain language on this screen.
- Crisis, diagnosis, or treatment claims: none.

## Open questions

- The legend lists Practice, Check-in, and Quiet day, while cells currently show Done / Today / mood image. Should the legend match the cell marks more closely?

## Automated tests

- Scenarios: `e2e/calendar.spec.ts`

## Implementation notes

- Screen: `frontend/app/calendar.tsx`
- State: `frontend/src/features/calendar/useCalendar.ts`
- Grid: `frontend/src/features/calendar/monthGrid.ts`
- API: `GET /calendar`, plus `GET /today` for bootstrap
- Future previews must not persist assignments.
