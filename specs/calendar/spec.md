# Feature: Calendar

- **Slug:** `calendar`
- **Status:** implemented
- **Owner:** Creative PM

This revision follows implemented [`calendar-and-profile`](../calendar-and-profile/spec.md).

## Problem and outcome

People need a quiet way to look back at practice and check-ins, and to see what is coming up, without turning history into a scoreboard. After this flow, they can browse months and open a day. After leaving the welcome screen, those days stay reviewable in the app window while the person does today’s practice or opens a day.

## Scope

### In

- Stable calendar URL `/calendar`, titled “Your days”
- Persistent calendar in the app shell after landing, as specified in [`calendar-and-profile`](../calendar-and-profile/spec.md)
- Wide shell: month calendar always visible in a left panel beside Today, day detail, or Profile
- Compact shell: persistent week dock on Today, day detail, and Profile; “Month” opens a full-month sheet; compact `/calendar` shows the full month and hides the week dock
- Week dock fetch: `GET /calendar` for that Monday–Sunday week, plus `GET /today` for the API date, using the same `CalendarDay` model
- One shell-owned calendar state; refresh after complete, mood save, sign-in, and sign-out
- Month grid Monday–Sunday, 42 cells, including leading and trailing days
- Previous / next month navigation
- `GET /calendar?from=&to=` for the visible grid range
- Bootstrap with `GET /today` so the current month uses the API’s today
- Day markers: mood image, “Done”, “Today”
- Legend: Practice, Check-in, Quiet day
- Tap today opens `/today`; tap any other date opens `/days/:date`
- Loading, error, retry, and in-month reload spinner
- Visible markers refresh after today’s completion or check-in

### Out

- Completing or checking in from the calendar, week dock, or month sheet
- Persistent calendar on the landing welcome
- Year view or infinite history UI
- Streak charts or gamified heatmaps
- Creating assignments for future days
- Required login to view the calendar
- Inline account controls on the calendar surface
- Incomplete-day counts, warning colors for days without a practice, badges, or streak on the calendar, dock, or sheet
- Two month grids or two “Your days” titles on wide `/calendar`

Calendar data is scoped to the identified user. Identity rules are specified in [`google-login`](../google-login/spec.md).

## User stories

- As a person using Happy365, I want to see my days in a month view, so that I can notice practice and check-ins without pressure.
- As a person browsing, I want quiet days to belong on the calendar too, so that a missed practice is not treated as failure.
- As a person opening today from the calendar, I want to land on today’s practice, so that I can continue the core loop.
- As a person doing today’s practice, I want my days to stay in view, so that I can review them without leaving the practice.

## Acceptance criteria

- [x] Given `/calendar`, when the first load is in progress, then the screen shows a spinner and “Gathering your days…”.
- [x] Given `/calendar`, when the first load fails, then the screen shows the error and “Try again”.
- [x] Given a successful load on compact `/calendar` or in the wide left panel, when the calendar renders, then it shows “Your days” and “Days will appear here as you go. Quiet days belong here too.”
- [x] Given a month is visible, when the grid renders, then weekdays are Mon–Sun and the range is exactly 42 days.
- [x] Given the visible range, when `GET /calendar` is called, then `from` and `to` match the grid start and end.
- [x] Given a completed day, when its cell renders, then it shows “Done”.
- [x] Given today is not completed, when its cell renders, then it is marked Today and tapping it opens `/today`.
- [x] Given today is completed, when its cell or dock day renders, then it shows “Done” and tapping today still opens `/today`.
- [x] Given a past or future date, when its cell is tapped, then the app opens `/days/:date`.
- [x] Given a saved mood, when the cell renders, then it shows that mood image.
- [x] Given a future day, when the cell renders, then it uses the future style and the API returns `status: null` without creating an assignment.
- [x] Given a past day with no stored assignment, when the calendar returns it, then `status` is `null` and the UI treats it as a quiet day.
- [x] Given Prev or Next, when the month changes, then the calendar reloads for the new 42-day grid.
- [x] Given a later load fails after a grid exists, when the screen renders, then the error appears below the grid.
- [x] Given invalid `from`/`to`, a reversed range, or a range longer than 42 days, when `GET /calendar` runs, then the API returns 400.
- [x] Given the calendar footer, when “Back to today’s practice” is tapped, then the app opens `/today`.
- [x] Given a wide viewport of at least 1024×600, when `/today` is open, then the month calendar stays visible in the left panel.
- [x] Given a compact viewport, when `/today` is open, then a seven-day week dock stays visible and “Month” opens the full-month sheet.
- [x] Given `/calendar` on a wide viewport, when the screen renders, then the left panel is the only month grid and the only “Your days” title, and the right pane shows “Days will appear here as you go. Quiet days belong here too.” and “Back to today’s practice”.
- [x] Given compact `/calendar`, when the screen renders, then the full month is visible and the week dock is hidden.
- [x] Given `/calendar`, when it renders, then inline account controls are absent and the Stack header “Profile” control opens `/profile`.
- [x] Given today is completed, a mood is saved, the person signs in, or the person signs out, when the visible calendar updates, then markers and identity-scoped days match the current user.
- [x] Given the calendar, dock, or sheet, when it renders, then it does not show incomplete-day counts, warning colors for days without a practice, badges, or streak.
- [x] Given the compact week dock, when it loads, then `GET /calendar` uses that Monday–Sunday week.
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

The calendar also calls `GET /today` to learn the API’s current date.

The compact week dock calls `GET /calendar` with `from` and `to` set to that Monday–Sunday week, plus `GET /today`. That 7-day range uses the same response shape and stays inside the 42-day maximum. See [`calendar-and-profile`](../calendar-and-profile/spec.md).

## Wellbeing and safety

- Helper copy treats quiet days as belonging on the calendar.
- Accessibility labels use “a quiet day” rather than “missed” or “failed”.
- No streak, ranking, or broken-chain language on this screen.
- Persistent calendar, dock, and sheet support quiet review. They do not show incomplete-day counts, warning colors for days without a practice, badges, or streak.
- Quiet days stay visually calm. Absence of “Done” is not treated as failure.
- The wide left panel keeps the helper: “Days will appear here as you go. Quiet days belong here too.”
- The persistent calendar supports quiet review. It does not pressure completion.
- Crisis, diagnosis, or treatment claims: none.
- Psychologist review (2026-12-30): “Month” and “Close” are approved. Compact `/calendar` hides the week dock. See [`calendar-and-profile`](../calendar-and-profile/spec.md).

## Open questions

- The legend lists Practice, Check-in, and Quiet day, while cells currently show Done / Today / mood image. Should the legend match the cell marks more closely? This remains a later calendar question and does not block `calendar-and-profile`.

## Automated tests

- Scenarios: `e2e/calendar.spec.ts`

## Implementation notes

- Screen: `frontend/app/(app)/calendar.tsx`
- Persistent shell, week dock, and month sheet: see [`calendar-and-profile`](../calendar-and-profile/spec.md)
- Shared calendar UI and one shell-owned state: `frontend/src/features/calendar/`
- State: `frontend/src/features/calendar/useCalendar.ts`
- Grid: `frontend/src/features/calendar/monthGrid.ts`
- API: `GET /calendar`, plus `GET /today` for bootstrap. Dock uses a Monday–Sunday `GET /calendar` range.
- Future previews must not persist assignments.
- Keep `/calendar` as a stable URL.
- Compact `/calendar` hides the week dock.
- Wide `/calendar` shows one grid and one “Your days” title in the left panel.
- If today is completed, show “Done”.
- Do not put identity controls on the calendar surface. Profile is `/profile`.
