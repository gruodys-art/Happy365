# Feature: Day detail

- **Slug:** `day-detail`
- **Status:** implemented
- **Owner:** Creative PM

This revision follows implemented [`calendar-and-profile`](../calendar-and-profile/spec.md).

## Problem and outcome

From the calendar, a person should be able to open one past or future day and see the practice, and for past days any stored check-in or reflection, without being able to rewrite history.

## Scope

### In

- Day screen at `/days/:date`
- `GET /days/:date` returns timing, full task, and assignment or null
- Past completed day: practice done, optional mood, optional reflection
- Past quiet day: gentle empty copy
- Future day: task preview and “This day is still ahead.”
- If the date is today, redirect to `/today`
- Loading, error, and retry
- Back link to `/calendar`
- App shell that keeps the calendar reviewable while a day is open, as specified in [`calendar-and-profile`](../calendar-and-profile/spec.md)
- Stack header keeps the title “Day” and includes the same “Profile” control as the other shell routes

### Out

- Completing or checking in on a past day
- Editing a stored reflection
- Creating an assignment when opening a past or future day
- Required login to open a day

Day data is scoped to the identified user. Identity rules are specified in [`google-login`](../google-login/spec.md).

## User stories

- As a person looking back, I want to reopen a day, so that I can see the practice and anything I noted.
- As a person opening a future day, I want a preview only, so that upcoming practices stay informational.
- As a person who opens today through a day URL, I want to land on Today, so that I can still complete the current practice.
- As a person reading one day, I want the calendar to stay available, so that I can open another day without a separate hunt.

## Acceptance criteria

- [x] Given `/days/:date`, when the day is loading, then the screen shows a spinner and “Opening that day…”.
- [x] Given load fails or the date param is missing, when the screen renders, then it shows an error and “Try again”.
- [x] Given `GET /days/:date` with an invalid date, when the API runs, then it returns 400 “Date must be YYYY-MM-DD.”
- [x] Given a valid past date with a completed assignment, when the screen renders, then the heading is “Practice done”, the card says “You showed up for this practice.”, and any saved mood or reflection is shown.
- [x] Given a valid past date with no completion, when the screen renders, then the heading is “A quiet day”, the card says “Nothing noted. That is okay.”, and it also says “No practice noted.”
- [x] Given a past day with no mood, when the card renders, then it says “No feeling noted.”
- [x] Given a future date, when the screen renders, then the heading is “Coming up”, the task is shown, and the helper says “This day is still ahead.” No assignment card is shown.
- [x] Given `GET /days/:date` for a future date, when the API runs, then `assignment` is `null` and no assignment is created.
- [x] Given `GET /days/:date` for today, when the API runs, then it returns today’s task and stored assignment or null; the screen redirects to `/today`.
- [x] Given a stored assignment whose task still exists, when day detail resolves the task, then it uses the stored `taskId`; otherwise it falls back to the date picker.
- [x] Given “Back to your days”, when tapped, then the app opens `/calendar`.
- [x] Given a wide viewport of at least 1024×600, when day detail renders, then the month calendar stays visible beside the day.
- [x] Given a compact viewport, when day detail renders, then the week dock stays visible and day content stays reachable by scrolling.
- [x] Given day detail, when the shell header renders, then the title stays “Day” and “Profile” opens `/profile`.
- [x] API request and response shapes match backend DTOs and `frontend/src/types/api.ts`.

## API contract

`GET /days/:date`

Response:

```json
{
  "date": "2026-12-29",
  "timing": "past",
  "task": {
    "id": "mindful-breath",
    "title": "Take ten slow breaths",
    "description": "Sit comfortably and breathe slowly ten times. If your mind wanders, gently return.",
    "category": "mindfulness",
    "estimatedMinutes": 3,
    "difficulty": "easy"
  },
  "assignment": {
    "id": "assign-2026-12-29",
    "taskId": "mindful-breath",
    "date": "2026-12-29",
    "status": "completed",
    "completedAt": "2026-12-29T18:04:00.000Z",
    "reflectionNote": "Felt calmer afterward",
    "mood": 4
  }
}
```

`assignment` is `null` when nothing is stored, including future previews.

Errors:

- 400 Date must be YYYY-MM-DD.
- 401 identity missing or invalid

`GET /days/:date` requires a valid session or `browserId`. Response shape stays as shipped. See [`google-login`](../google-login/spec.md).

## Wellbeing and safety

- Quiet-day copy is non-judgmental: “Nothing noted. That is okay.”
- Past days are read-only, so history is not turned into a catch-up chore.
- Crisis, diagnosis, or treatment claims: none.

## Open questions

- Opening a past day does not create an assignment. Calendar and day detail both treat that as a quiet day. Confirm this remains intended.

## Automated tests

- Scenarios: `e2e/day-detail.spec.ts`

## Implementation notes

- Screen: `frontend/app/(app)/days/[date].tsx`
- State: `frontend/src/features/calendar/useDayDetail.ts`
- API: `GET /days/:date`
- Today redirect uses `router.replace("/today")`.
- Day detail renders inside the app shell from [`calendar-and-profile`](../calendar-and-profile/spec.md). Keep “Back to your days” pointing at `/calendar`.
- Include the shell header “Profile” control on `/days/:date`.
- On compact day detail, the week dock shows the Monday–Sunday week that contains the open date.
