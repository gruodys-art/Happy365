# Feature: Landing

- **Slug:** `landing`
- **Status:** implemented
- **Owner:** Creative PM

This revision follows implemented [`calendar-and-profile`](../calendar-and-profile/spec.md).

## Problem and outcome

A first-time visitor needs a calm explanation of Happy365 before starting a practice. After this screen, they understand the product is one small daily habit, and they can begin today’s practice, open their days, or open Profile.

## Scope

### In

- Welcome screen at `/` with no header
- Brand, promise, and compounding-habit explanation
- Three short steps: Today, Most days, Over time
- Primary action to `/today`
- Secondary action to `/calendar`
- Quiet in-page “Profile” control that opens `/profile`, placed after “Your days” and visually quieter than “Begin today’s practice”
- Guest one-liner after the actions and before the disclaimer: “You can begin without signing in. Your days stay on this browser.”
- Wellness disclaimer: not therapy or medical care
- Optional Google sign-in lives on Profile, as specified in [`google-login`](../google-login/spec.md) and [`calendar-and-profile`](../calendar-and-profile/spec.md). Landing does not show the full identity block.

### Out

- Required login or account wall before starting a practice
- Persistent calendar, week dock, or month sheet on the welcome screen
- Full identity block on this screen: “Continue with Google”, “Saved on this browser”, the Google helper sentence, or “Sign out”
- Stack header on this welcome screen
- Onboarding quiz or personalization
- Notifications or reminders
- Crisis counseling or clinical claims

## User stories

- As a new visitor, I want a gentle explanation of Happy365, so that I know what I am starting.
- As a returning user, I want a clear way into today’s practice or my days, so that I can continue without extra setup.
- As a visitor, I want to keep going on this browser, or open Profile to sign in with Google if I want, so that I can start without being asked to create an account.
- As a guest, I want a quiet line that I can begin without signing in, so that the welcome screen stays reassuring without a sign-in block.
- As a first-time visitor, I want the welcome screen to stay calm, so that a month grid does not appear before I understand the product.

## Acceptance criteria

- [x] Given the app opens at `/`, when the landing screen loads, then it shows Happy365, “One gentle practice, every day”, and the title “Small daily updates improve how you feel”.
- [x] Given the landing screen, when the user reads the body, then it shows:
  - “A single day rarely feels like progress. That is how it begins. One doable practice will not remake your life by tonight. Kept gently — the way a tiny improvement compounds — those ordinary updates can change your overall feeling across a year.”
  - “You do not need a bigger plan. You need a small one you can actually do today, and the patience to let it accumulate.”
- [x] Given the landing screen, when the three steps render, then they read:
  - Today: “One small practice. A few quiet minutes is a real start.”
  - Most days: “Show up when you can. A missed day changes nothing about you.”
  - Over time: “Those small updates add up, and your overall feeling can shift with them.”
- [x] Given the landing screen, when the user taps “Begin today’s practice”, then the app opens `/today`.
- [x] Given the landing screen, when the user taps “Your days”, then the app opens `/calendar`.
- [x] Given the landing screen, when the footer renders, then it says “A wellness companion for daily habits. Not therapy or medical care.”
- [x] Given the landing screen, when a guest is viewing it, then “Begin today’s practice” still opens `/today` without requiring sign-in.
- [x] Given the landing screen, when it renders, then a quiet in-page “Profile” control appears after “Your days”, is visually quieter than “Begin today’s practice”, and opens `/profile`.
- [x] Given the landing screen, when it renders, then “You can begin without signing in. Your days stay on this browser.” appears after the actions and before the disclaimer.
- [x] Given the landing screen, when it renders, then the persistent calendar, week dock, month sheet, and Stack header are absent.
- [x] Given the landing screen, when it renders, then inline “Continue with Google”, “Saved on this browser”, the Google helper sentence, and “Sign out” are absent.
- [x] Given Google sign-in is unavailable or fails, when the person later opens Profile, then a calm message is shown and the person can still begin today’s practice from landing.
- [x] Loading, empty, and error states: welcome copy is static. Identity loading and error states live on Profile and follow [`google-login`](../google-login/spec.md).
- [x] API request and response shapes: identity calls follow [`google-login`](../google-login/spec.md). Welcome content itself has no API load.

## API contract

Welcome content: none.

Optional Google sign-in, session, and identity: see [`google-login`](../google-login/spec.md).

## Wellbeing and safety

- Tone is warm and non-judgmental. Missed days are framed as changing nothing about the person.
- Starting a practice is optional; the screen does not pressure daily completion.
- Body copy bounds the promise: one practice will not remake a life by tonight, and a small plan is enough.
- Copy reviewed against `AGENTS.md`: no diagnosis, treatment, or crisis counseling.
- Disclaimer is required on this screen: “A wellness companion for daily habits. Not therapy or medical care.”
- Optional Google sign-in copy must stay non-pressuring. Psychologist review of the identity copy lives in [`google-login`](../google-login/spec.md).
- Psychologist review (2026-12-30), with [`calendar-and-profile`](../calendar-and-profile/spec.md): approved with changes. Landing keeps the one-liner “You can begin without signing in. Your days stay on this browser.” The full identity block stays off this screen. “Profile” is approved as a quiet control.

## Open questions

- None for this revision. Landing keeps the psychologist one-liner and a quiet Profile control.

## Automated tests

- Scenarios: `e2e/landing.spec.ts`

## Implementation notes

- Screen: `frontend/app/index.tsx`
- Header is hidden for this route in `frontend/app/_layout.tsx`
- Do not add urgency, streak pressure, or shame copy to this screen.
- Do not require Google sign-in to tap “Begin today’s practice”, “Your days”, or “Profile”.
- Do not put the persistent calendar on this welcome screen.
- Place “Profile” after “Your days”, quieter than “Begin today’s practice”.
- Show “You can begin without signing in. Your days stay on this browser.” after the actions and before the disclaimer.
- Do not restore “Continue with Google”, “Saved on this browser”, or the Google helper sentence on this screen.
- Identity actions live on `/profile`. See [`calendar-and-profile`](../calendar-and-profile/spec.md) and [`google-login`](../google-login/spec.md).
