# Feature: Today’s practice

- **Slug:** `today-practice`
- **Status:** implemented
- **Owner:** Creative PM

This revision follows implemented [`calendar-and-profile`](../calendar-and-profile/spec.md).

## Problem and outcome

The core loop is discovering one practice for today, optionally reflecting, and marking it complete. After this flow, the person can see today’s task, finish it without pressure, and see a simple completion count.

## Scope

### In

- Today screen at `/today`
- `GET /today` creates today’s assignment if needed and returns date, assignment, task, and streak
- Optional reflection note, max 2000 characters
- `POST /today/complete` marks today complete and stores an optional note and mood
- Streak shown on the Today screen
- Loading, empty, error, and retry states
- Link to `/calendar`
- App shell that keeps the calendar reviewable while Today is open, as specified in [`calendar-and-profile`](../calendar-and-profile/spec.md)
- Stack header keeps the title “Today” and adds a “Profile” control that opens `/profile`
- Compact Today keeps main-pane padding above the week dock, and keyboard avoidance so reflection and “Mark complete” stay reachable on `447×442`
- Support note that Happy365 is not therapy or crisis care
- Completing an already completed day is idempotent

### Out

- Skipping a practice as a stored status (enum value exists, unused)
- Editing a completed reflection
- Completing a past day
- Required login or blocking Today behind Google sign-in
- Inline account controls on the Today screen
- Letting the calendar, week dock, or month sheet hide “Mark complete”, check-in, or reflection

Identity, optional Google sign-in, per-user data, and SQL persistence are specified in [`google-login`](../google-login/spec.md). Today’s assignment, completion, reflection, and streak rules stay as shipped, now scoped to the identified user.

## User stories

- As a person opening Today, I want one assigned practice, so that I know the small thing I can do.
- As a person who finished the practice, I want to mark it complete, with an optional note, so that the day is recorded without extra requirements.
- As a person whose load fails, I want a retry, so that I can recover without restarting the app.
- As a person on Today, I want my days to stay reviewable in the same window, so that I can look back without leaving the practice.

## Acceptance criteria

- [x] Given `/today`, when the assignment is loading, then the screen shows a spinner and “Loading today’s practice…”.
- [x] Given `/today`, when load fails and no data is present, then the screen shows the error and a “Try again” button that reloads.
- [x] Given `/today`, when load succeeds with no data, then the screen shows “No task for today yet.”
- [x] Given a successful `GET /today`, when the screen renders, then it shows Happy365, the date, task title, description, estimated minutes, category, and streak.
- [x] Given no assignment for today, when `GET /today` runs, then the API creates one with status `assigned` and the catalog task for that date.
- [x] Given today’s assignment, when the user enters an optional reflection and taps “Mark complete”, then `POST /today/complete` stores the trimmed note, sets status `completed`, and the button becomes “Completed for today”.
- [x] Given completion is in flight, when the button renders, then it shows “Saving…” and is disabled.
- [x] Given today is already completed, when the screen renders, then the reflection field is not editable and complete stays disabled.
- [x] Given today is already completed, when `POST /today/complete` is called again, then the API returns the existing assignment and does not increment streak again.
- [x] Given no assignment exists, when `POST /today/complete` is called, then the API returns 404 with “No assignment for today. Call GET /today first.”
- [x] Given a reflection longer than 2000 characters or a mood outside 1–5, when complete is called, then the API returns 400.
- [x] Given complete fails after data loaded, when the screen renders, then the error appears above the complete button and the user can retry.
- [x] Given the Today screen, when it renders, then the reflection label is “Optional reflection”, “Your days” opens `/calendar`, and the support note is visible with heading “Need more support?”.
- [x] Given a wide viewport of at least 1024×600, when Today renders, then the month calendar is visible beside today’s practice.
- [x] Given a compact viewport, when Today renders, then the week dock is visible and check-in, reflection, and “Mark complete” stay reachable by scrolling above the dock.
- [x] Given compact Today at `447×442`, when the reflection field is focused, then the keyboard does not hide reflection or “Mark complete”.
- [x] Given Today, when it renders, then inline account controls are absent, the Stack title stays “Today”, and the header “Profile” control opens `/profile`.
- [x] Given today is completed from the shell, when the visible calendar updates, then today’s marker shows “Done”.
- [x] API request and response shapes match backend DTOs and `frontend/src/types/api.ts`.

## API contract

`GET /today`

Requires a valid session or `browserId`. Creates today’s assignment if missing for the identified user. Response:

```json
{
  "date": "2026-12-30",
  "assignment": {
    "id": "assign-2026-12-30",
    "taskId": "gentle-rest",
    "date": "2026-12-30",
    "status": "assigned"
  },
  "task": {
    "id": "gentle-rest",
    "title": "Protect ten minutes of rest",
    "description": "Put your phone aside and rest quietly for ten minutes. Rest counts as progress.",
    "category": "rest",
    "estimatedMinutes": 10,
    "difficulty": "easy"
  },
  "streak": 0
}
```

Errors:

- 401 identity missing or invalid

`POST /today/complete`

Body (both fields optional):

```json
{
  "reflectionNote": "Felt calmer afterward",
  "mood": 4
}
```

Response: `{ "assignment": DailyAssignment, "streak": number }`

Errors:

- 400 invalid body
- 401 identity missing or invalid
- 404 no assignment for today

User-data requests require a valid session or `browserId`. See [`google-login`](../google-login/spec.md).

Dates use UTC `YYYY-MM-DD` from `todayIsoDate()`.

## Wellbeing and safety

- Completing is a user action; reflection is optional. Label: “Optional reflection”. Placeholder: “How did that feel?”
- Support note heading: “Need more support?”
- Support note body: “Happy365 is a wellness companion, not therapy or crisis care. If you need more support, local emergency services or a trusted person can help.”
- Streak is shown as a quiet count, with no shame for a low number.
- Crisis, diagnosis, or treatment claims: none.

## Open questions

- Shipped streak increments by one on each first completion and never resets. It does not require consecutive days. Should a later spec change this to a consecutive-day streak?
- “Today” is the UTC date, which can differ from the user’s local date near midnight.
- Streak is now per identified user. The meaning stays a completion count.

## Automated tests

- Scenarios: `e2e/today-practice.spec.ts`

## Implementation notes

- Screen: `frontend/app/(app)/today.tsx`
- State: `frontend/src/features/today/useToday.ts`
- API: `GET /today`, `POST /today/complete`
- Complete may include the mood already saved by the check-in feature.
- Do not require a reflection or mood to complete.
- Optional Google sign-in lives on `/profile`, as specified in [`google-login`](../google-login/spec.md) and [`calendar-and-profile`](../calendar-and-profile/spec.md), and must not block this core loop.
- The calendar shell must leave Today’s primary actions reachable. Compact Today needs padding above the dock and keyboard avoidance on `447×442`. See [`calendar-and-profile`](../calendar-and-profile/spec.md).
- Completing today or saving a mood refreshes the shell calendar state.
- Persist assignments and streaks in SQL. Do not keep a shared in-memory assignment map.
