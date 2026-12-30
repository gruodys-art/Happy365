# Feature: Mood check-in

- **Slug:** `mood-check-in`
- **Status:** implemented
- **Owner:** Creative PM

## Problem and outcome

A person may want to note how today feels without turning that into a requirement. After this flow, they can save or change a 1–5 check-in, skip it, and still complete the practice either way.

## Scope

### In

- Optional check-in on the Today screen
- Five choices: Sad, A bit down, Okay, Good, Happy
- `PUT /today/mood` saves or updates today’s mood and does not complete the task or change the streak
- Skip for today, with the option to add a note later
- Extra supportive copy when the saved mood is 1 or 2
- Mood can still be sent with `POST /today/complete` if already saved

### Out

- Required mood before completion
- Mood history charts
- Clinical mood assessment or diagnosis
- Check-in on past days
- Required login before an optional check-in

Mood is stored on the identified user’s assignment. Identity rules are specified in [`google-login`](../google-login/spec.md).

## User stories

- As a person on Today, I want an optional way to note how I feel, so that I can check in without it blocking the practice.
- As a person who skips, I want to add a check-in later the same day, so that skipping is not permanent.
- As a person having a heavy day, I want gentle copy, so that a low score is allowed and the practice stays optional.

## Acceptance criteria

- [x] Given Today has loaded, when the check-in renders, then it asks “Want to note how today feels?” and says “Optional. Skip anytime. There is no right answer.”
- [x] Given no mood is saved, when the five options render, then they are Sad (1), A bit down (2), Okay (3), Good (4), and Happy (5), each with an image.
- [x] Given the user taps a mood, when save succeeds, then `PUT /today/mood` stores that score, the choice stays selected, and the screen says “Thanks for noticing. You can change this later today if you like.”
- [x] Given a mood is already saved, when the user taps a different mood, then the API updates today’s mood.
- [x] Given save is in flight, when options render, then they are disabled.
- [x] Given save fails, when Today is showing, then the error appears and the previous mood stays until a successful save.
- [x] Given no mood is saved, when the user taps “Skip for today”, then the options hide and the screen says “You can still add a note later today.” Skip is local UI state and is not stored by the API.
- [x] Given mood 1 or 2 is saved, when the check-in renders, then it also says “Thanks for being honest. Heavy days are allowed here.” and “Today’s practice is still optional. Rest counts too.”
- [x] Given `PUT /today/mood`, when mood is missing or not an integer from 1 to 5, then the API returns 400.
- [x] Given `PUT /today/mood` succeeds, when the response returns, then assignment status and streak are unchanged by the check-in itself.
- [x] Given no assignment exists yet, when `PUT /today/mood` runs, then the API creates today’s assignment first.
- [x] Loading, empty, and error states are covered by the Today screen load/error flow plus check-in save errors.
- [x] API request and response shapes match backend DTOs and `frontend/src/types/api.ts`.

## API contract

`PUT /today/mood`

Body:

```json
{ "mood": 4 }
```

Response:

```json
{
  "date": "2026-12-30",
  "assignment": {
    "id": "assign-2026-12-30",
    "taskId": "gentle-rest",
    "date": "2026-12-30",
    "status": "assigned",
    "mood": 4
  },
  "streak": 0
}
```

Errors:

- 400 invalid mood
- 401 identity missing or invalid

`PUT /today/mood` requires a valid session or `browserId`. Response shape stays as shipped. See [`google-login`](../google-login/spec.md).

## Wellbeing and safety

- Check-in is optional and skippable.
- Labels are everyday feeling words, not clinical scores.
- Low-mood copy allows heavy days and keeps the practice optional.
- No interpretation, diagnosis, or “you should feel better” language.
- Crisis, diagnosis, or treatment claims: none.

## Open questions

- Skip is session UI only. Reloading Today shows the options again if no mood was saved. Is that the intended persistence?

## Automated tests

- Scenarios: `e2e/mood-check-in.spec.ts`

## Implementation notes

- UI: `frontend/src/features/check-in/MoodCheckIn.tsx`
- Options and images: `frontend/src/features/check-in/moodOptions.ts`, `frontend/assets/mood/1.jpg`–`5.jpg`
- Save handler: `frontend/src/features/today/useToday.ts`
- Do not complete the task or change streak from this endpoint.
