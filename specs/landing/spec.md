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

### Out

- Account creation, onboarding quiz, or personalization
- Notifications or reminders
- Crisis counseling or clinical claims

## User stories

- As a new visitor, I want a gentle explanation of Happy365, so that I know what I am starting.
- As a returning user, I want a clear way into today’s practice or my days, so that I can continue without extra setup.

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
- [x] Loading, empty, and error states: landing is static and has no API load.
- [x] API request and response shapes: none.

## API contract

None.

## Wellbeing and safety

- Tone is warm and non-judgmental. Missed days are framed as changing nothing about the person.
- Starting a practice is optional; the screen does not pressure daily completion.
- Body copy bounds the promise: one practice will not remake a life by tonight, and a small plan is enough.
- Copy reviewed against `AGENTS.md`: no diagnosis, treatment, or crisis counseling.
- Disclaimer is required on this screen: “A wellness companion for daily habits. Not therapy or medical care.”

## Open questions

- None for the shipped landing screen.

## Automated tests

- Scenarios: `e2e/landing.spec.ts`

## Implementation notes

- Screen: `frontend/app/index.tsx`
- Header is hidden for this route in `frontend/app/_layout.tsx`
- Do not add urgency, streak pressure, or shame copy to this screen.
