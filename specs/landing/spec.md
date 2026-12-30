# Feature: Landing

- **Slug:** `landing`
- **Status:** implemented
- **Owner:** Creative PM

## Problem and outcome

A first-time visitor needs a calm explanation of Happy365 before starting a practice. After this screen, they understand the product is one small daily habit, and they can begin today’s practice or open their days.

## Scope

### In

- Welcome screen at `/` with no header
- Brand, promise, and compounding-habit explanation
- Three short steps: Today, Most days, Over time
- Primary action to `/today`
- Secondary action to `/calendar`
- Wellness disclaimer: not therapy or medical care
- Optional “Continue with Google” that does not block beginning today’s practice, as specified in [`google-login`](../google-login/spec.md)

### Out

- Required login or account wall before starting a practice
- Onboarding quiz or personalization
- Notifications or reminders
- Crisis counseling or clinical claims

## User stories

- As a new visitor, I want a gentle explanation of Happy365, so that I know what I am starting.
- As a returning user, I want a clear way into today’s practice or my days, so that I can continue without extra setup.
- As a visitor, I want to keep going on this browser, or optionally sign in with Google, so that I can start without being asked to create an account.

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
- [x] Given the landing screen, when guest identity copy renders, then it includes “You can keep going on this browser, or sign in with Google to use the same days on another device.”, the button “Continue with Google”, and the hint “Saved on this browser”.
- [x] Given Google sign-in is unavailable or fails, when landing renders, then a calm message is shown and the person can still begin today’s practice.
- [x] Given the person is signed in with Google, when landing renders, then it shows a quiet signed-in hint and “Sign out”.
- [x] Loading, empty, and error states: welcome copy is static. Google sign-in loading and error states follow [`google-login`](../google-login/spec.md).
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

## Open questions

- None for the shipped welcome copy.
- Identity copy on this screen was approved with the psychologist review in `google-login` on 2026-12-30.

## Automated tests

- Scenarios: `e2e/landing.spec.ts`

## Implementation notes

- Screen: `frontend/app/index.tsx`
- Header is hidden for this route in `frontend/app/_layout.tsx`
- Do not add urgency, streak pressure, or shame copy to this screen.
- Do not require Google sign-in to tap “Begin today’s practice” or “Your days”.
- Optional Google controls on this screen follow [`google-login`](../google-login/spec.md).
