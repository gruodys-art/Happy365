# Feature: Google login and durable identity

- **Slug:** `google-login`
- **Status:** implemented
- **Owner:** Creative PM

This revision follows implemented [`calendar-and-profile`](../calendar-and-profile/spec.md). Identity API, guest mode, merge, and persistence stay as shipped. The identity UI lives on `/profile`.

## Problem and outcome

Happy365 currently treats every visitor as the same person: one shared in-memory assignment map and one streak. Cloud Run also loses that memory when the API process restarts. A person using the website needs their own days to stay theirs, survive a restart, and optionally follow them to another device.

After this ships, the website keeps working without an account. Each browser gets a quiet local identity. Optional Google sign-in lets the same person see those days on another device. Guest mode stays first-class. Nobody is asked to sign in to begin today’s practice.

## Scope

### In

- Guest mode as the default on the website. Sign-in is never required to use the core loop.
- Client-created UUID `browserId`, stored in `localStorage` on web, sent as `X-Browser-Id` on API calls.
- Optional Google sign-in on the website.
- After Google login, the API identifies the person by Google account.
- Signed-in requests send `Authorization: Bearer <sessionToken>`.
- If both a valid session and a `browserId` are present, the session wins.
- If `Authorization` is present, the API requires a valid Bearer session and returns 401 when it is missing or invalid. It does not fall back to `X-Browser-Id`.
- User-data endpoints require a valid session or a valid `browserId`. Missing or invalid identity returns 401.
- `GET /health` and `GET /tasks` stay public.
- Logout returns the person to guest/`browserId` mode, with no shame copy.
- On Google login from a browser, including a later sign-in after logout, copy that browser’s assignments into the Google user for dates the Google user does not already have. Keep the browser copy so logout still shows local days.
- If the Google user already has a day, keep the Google user’s record for that day.
- Recompute streak as the count of completed assignments for that identified user. This matches the shipped streak meaning: completion count, never resets, not consecutive days.
- SQL persistence for users, sessions, assignments, and streaks.
- Local, dev, and e2e: SQLite file.
- Production: PostgreSQL (Cloud SQL) when `DATABASE_URL` is set.
- Data survives API process restart.
- Two `browserId`s must not see each other’s data.
- A Google user and a different guest must not see each other’s data.
- Profile at `/profile` offers optional “Continue with Google” without blocking the core loop. Landing, Today, and calendar do not show inline account controls. A quiet “Profile” control is available on landing and in the shell Stack header. Landing shows “You can begin without signing in. Your days stay on this browser.” See [`calendar-and-profile`](../calendar-and-profile/spec.md).
- A failed `GET /auth/me` on Profile shows “Your profile could not be opened just now.” and “Try again”. It does not fall back to a silent guest view.
- Signed-in state on Profile shows a quiet account hint and Sign out.
- If the Google client ID is missing, guest mode still works and Google sign-in shows a calm unavailable message.
- Existing today, calendar, day, mood, and complete endpoints keep their response shapes, now scoped to the identified user.
- Test-only Google token when `HAPPY365_E2E=1`, so Playwright can sign in without real Google.
- Production data in Cloud SQL Postgres. Google OAuth web client ID via environment. Secrets are not committed.

### Out

- Required login, account walls, or blocking the core loop behind Google
- Native iOS and Android Google Sign-In UI
- Email/password accounts, magic links, Apple sign-in, or other identity providers
- Account deletion, data export, or profile editing
- Sharing, social features, or multi-device guest sync without Google
- Changing streak meaning to consecutive days
- Changing today, calendar, day-detail, or mood response shapes
- Onboarding quiz or personalization
- Notifications or reminders
- Crisis counseling or clinical claims

## User stories

- As a first-time visitor, I want to begin today’s practice without creating an account, so that Happy365 stays a gentle daily habit.
- As a person using one browser, I want my days saved on this browser, so that a refresh or API restart does not mix my practice with someone else’s.
- As a person who wants the same days on another device, I want optional Google sign-in, so that I can continue without being pressured to log in.
- As a person who signs in after using the site as a guest, I want my local days copied into my Google account when that account does not already have those dates, so that signing in does not erase work I already did.
- As a person who signs out, I want to return to this browser’s saved days, so that logout does not feel like losing my practice.
- As a person who prefers to stay a guest, I want calm copy that staying on this browser is enough, so that I am not shamed or warned that my data will vanish unless I sign in.

## Acceptance criteria

- [x] Given a first visit to the website, when the client has no `browserId`, then it creates a UUID, stores it in `localStorage`, and sends `X-Browser-Id` on later API calls.
- [x] Given two different valid `browserId`s, when each completes or checks in on a day, then each identity sees only its own assignments, moods, reflections, and streak.
- [x] Given a Google user and a different guest `browserId`, when each loads today or calendar, then they do not see each other’s data.
- [x] Given a guest completes a practice, when the API process restarts and the same `browserId` loads today or calendar, then the assignment, mood, reflection, and streak are still present.
- [x] Given `DATABASE_URL` is unset, when the API starts in local, dev, or e2e, then it persists to a SQLite file.
- [ ] Given `DATABASE_URL` is set, when the API starts in production, then it persists to PostgreSQL.
- [x] Given the landing screen or Today, when a guest is using the site, then the core loop remains available and sign-in stays optional.
- [x] Given guest mode, when Profile renders, then the copy includes “You can keep going on this browser, or sign in with Google to use the same days on another device.” and the guest hint “Saved on this browser”.
- [x] Given landing, when it renders, then it shows “You can begin without signing in. Your days stay on this browser.” and does not show inline “Continue with Google”, “Saved on this browser”, the Google helper sentence, or “Sign out”.
- [x] Given Today or `/calendar`, when those screens render, then inline “Continue with Google”, the Google helper sentence, and “Sign out” are absent.
- [x] Given `/profile` and `GET /auth/me` fails, when the page renders, then it shows “Your profile could not be opened just now.” and “Try again”, and it does not treat the failure as a guest session.
- [x] Given a guest opens Profile, taps “Continue with Google”, and Google sign-in succeeds, when the client stores the session, then later user-data calls send `Authorization: Bearer <sessionToken>` and Profile shows a quiet signed-in hint and “Sign out”.
- [x] Given a valid session and a `browserId` on the same request, when a user-data endpoint runs, then the API uses the Google session identity.
- [x] Given a guest `browserId` with assignments, when that browser signs in with Google for the first time, then assignments for dates the Google user does not already have are copied to the Google user, and the browser copy remains.
- [x] Given the Google user already has a record for a date, when merge runs, then the Google user’s record for that date is kept.
- [x] Given merge copies completed days, when the Google user loads today, then `streak` equals the count of that user’s completed assignments.
- [x] Given the same browser signs in with Google again and sends `browserId`, when merge runs, then only dates the Google user does not already have are copied, and existing Google days stay unchanged.
- [x] Given a signed-in person taps “Sign out” on Profile, when logout succeeds, then the session is cleared, Profile returns to guest mode, and today/calendar show the days saved for this browser’s `browserId`.
- [x] Given Google sign-in succeeds, when Profile renders, then it may show the quiet confirmation “Days from this browser were added where this Google account did not already have them. Days saved on this browser stay here if you sign out.”
- [x] Given sign-out succeeds, when Profile renders, then it may show the quiet confirmation “You’re signed out. Days saved on this browser are still here.”
- [x] Given a user-data endpoint, when identity is missing or invalid, then the API returns 401.
- [x] Given `GET /health` or `GET /tasks`, when called with no identity, then the API still succeeds.
- [x] Given the Google client ID is missing, when Profile loads, then guest mode still works and Google sign-in shows a calm unavailable message that does not block practice.
- [x] Given Google sign-in is in progress, when the Profile button renders, then it is disabled and shows a quiet in-progress label such as “Signing in…”.
- [x] Given Google sign-in fails, when Profile renders, then a calm error is shown and the person can keep going on this browser or try again.
- [x] Given logout is in progress, when Sign out on Profile renders, then it is disabled until the request finishes.
- [x] Given logout fails, when Profile renders, then a calm error is shown and the person can try again.
- [x] Given identity or today/calendar load fails with 401 or another error, when the screen renders, then the existing error and retry path remain available.
- [x] Given `GET /today`, `POST /today/complete`, `PUT /today/mood`, `GET /calendar`, or `GET /days/:date` succeeds, when the response returns, then the JSON shapes match the current shipped contracts.
- [x] Given user-facing identity copy, when it is shown, then it does not pressure login, does not say data will be lost unless the person signs in, and does not shame staying a guest.
- [x] Given `HAPPY365_E2E=1`, when Playwright posts the documented test Google token, then the API can create a Google session without calling real Google.
- [x] Given `HAPPY365_E2E` is not `1`, when a test Google token is posted, then the API rejects it.
- [x] Given frontend and API test mode are on, when a guest opens Profile and taps “Continue with Google”, then the client signs in with the documented test token and Profile shows “Signed in with Google” and “Sign out”, without calling real Google.
- [x] Given `EXPO_PUBLIC_GOOGLE_CLIENT_ID` is missing and frontend test mode is off, when Profile loads, then guest mode still works and Google sign-in shows “Google sign-in is unavailable right now. You can keep going on this browser.”
- [x] Loading, empty, and error states are defined where the UI changes.
- [x] API request and response shapes match `backend` DTOs and `frontend/src/types/api.ts`.

## API contract

Identity headers for user-data endpoints:

- Guest: `X-Browser-Id: <uuid>`
- Signed-in: `Authorization: Bearer <sessionToken>`
- If both are present and the session is valid, the session wins.
- If `Authorization` is present, a valid Bearer session is required. An invalid session returns 401 and does not fall back to `X-Browser-Id`.
- `browserId` must be a UUID. Invalid format is treated as invalid identity.
- A first user-data request with a new valid UUID creates that guest user.

Public endpoints, no identity required:

- `GET /health`
- `GET /tasks`
- `POST /auth/google`
- Swagger `/docs` and `/openapi.json`

User-data endpoints, identity required:

- `GET /today`
- `POST /today/complete`
- `PUT /today/mood`
- `GET /calendar?from=&to=`
- `GET /days/:date`
- `GET /auth/me`
- `POST /auth/logout`

Those today, calendar, day, mood, and complete endpoints keep their current request and response shapes. They now read and write only the identified user’s data. Existing 400 and 404 errors stay. Add:

- 401 identity missing or invalid

`POST /auth/google`

Body:

```json
{
  "idToken": "<google-id-token>",
  "browserId": "2c1b0a7e-4d3f-4a21-9c8e-1f0b6a9d1234"
}
```

`browserId` is optional. When present and valid, merge runs after the Google user is identified.

Response:

```json
{
  "sessionToken": "<opaque-session-token>",
  "user": {
    "id": "user-google-123",
    "kind": "google",
    "email": "person@example.com",
    "displayName": "Alex"
  }
}
```

`email` and `displayName` are optional if Google does not provide them.

Errors:

- 400 missing or invalid body
- 401 invalid Google token
- 503 Google sign-in is not configured

When `HAPPY365_E2E=1`, the API may accept a test `idToken` of the form `e2e-google:<googleSub>:<email>` so Playwright can sign in without real Google. This path is test-only and must be rejected otherwise. The default e2e identity is `e2e-google:e2e-user:e2e@example.com`.

When `HAPPY365_E2E=1`, Playwright also sets frontend `EXPO_PUBLIC_HAPPY365_E2E=1`. In that frontend test mode, tapping “Continue with Google” skips real Google and posts `POST /auth/google` with the default test token and the current `browserId`. When frontend test mode is off, “Continue with Google” uses real Google and a real Google ID token.

`POST /auth/logout`

Requires `Authorization: Bearer <sessionToken>`.

Response:

```json
{ "ok": true }
```

Errors:

- 401 identity missing or invalid

Logout invalidates the session. The client then uses `X-Browser-Id` again.

`GET /auth/me`

Requires a valid session or a valid `browserId`.

Guest response:

```json
{
  "kind": "guest",
  "browserId": "2c1b0a7e-4d3f-4a21-9c8e-1f0b6a9d1234"
}
```

Google response:

```json
{
  "kind": "google",
  "user": {
    "id": "user-google-123",
    "kind": "google",
    "email": "person@example.com",
    "displayName": "Alex"
  }
}
```

Errors:

- 401 identity missing or invalid

Merge rules:

- Merge runs whenever `POST /auth/google` includes a valid `browserId`, including later sign-ins after logout.
- Copy guest assignments into the Google user only for dates the Google user does not already have.
- Keep the guest/`browserId` copy after merge.
- Do not overwrite a Google user’s existing day.
- After merge, set the Google user’s streak to the count of that user’s completed assignments.
- Guest streak stays the count of that guest’s completed assignments.

Persistence:

- Store users, sessions, assignments, and streaks in SQL.
- A guest user is keyed by `browserId`. A Google user is keyed by Google account subject.
- Assignment `id` remains a string in API responses. Clients treat it as opaque.

## Wellbeing and safety

- Sign-in is optional. Guest mode is a complete way to use Happy365.
- Approved copy:
  - Helper: “You can keep going on this browser, or sign in with Google to use the same days on another device.”
  - Button: “Continue with Google”
  - Guest hint: “Saved on this browser”
  - Signed-in hint: “Signed in with Google”
  - Sign out: “Sign out”
  - In progress: “Signing in…”
  - Missing Google config: “Google sign-in is unavailable right now. You can keep going on this browser.”
  - Sign-in error: “Google sign-in did not finish. You can keep going on this browser, or try again.”
  - Logout error: “Sign out did not finish. You can try again.”
  - After sign-in: “Days from this browser were added where this Google account did not already have them. Days saved on this browser stay here if you sign out.”
  - After sign-out: “You’re signed out. Days saved on this browser are still here.”
- Copy must not pressure login, must not say data will be lost unless the person signs in, and must not shame staying a guest.
- Do not use urgency, locked-content, or “don’t lose your streak” language.
- Happy365 remains a wellness companion, not therapy or crisis care. Existing support notes stay.
- Crisis, diagnosis, or treatment claims: none.
- Psychologist review (2026-12-30): Identity copy is approved from a wellbeing perspective. Login stays optional. Guest mode is a complete way to use Happy365. Helper, hints, errors, and Sign out do not shame staying a guest or warn that data will vanish unless the person signs in. No diagnosis, treatment, crisis counseling, urgency, or locked-content language. Quiet merge and sign-out confirmations are included so a change in visible days does not feel like loss. Remaining risks: shared-browser privacy, session lifetime until Sign out, and no account deletion in v1.
- Psychologist review (2026-12-30), with `calendar-and-profile`: approved with changes. Moved identity copy on Profile is approved. Landing keeps the one-liner “You can begin without signing in. Your days stay on this browser.” and does not restore the full identity block. See [`calendar-and-profile`](../calendar-and-profile/spec.md).

## Open questions

- Session lifetime: v1 keeps a session valid until Sign out. Should a later spec add expiry?
- Native iOS and Android Google Sign-In is deferred. Native clients that call user-data endpoints still need to send a persisted `X-Browser-Id` so they do not share one anonymous store.
- Should a later spec add account deletion or data export?

## Automated tests

- Scenarios: `e2e/google-login.spec.ts`
- Existing feature scenarios must keep passing with guest `browserId` identity.
- Persistence scenarios must restart the API process, or otherwise prove data is read back from SQL rather than process memory.

## Implementation notes

- New backend module: `backend/src/modules/auth/`. Persistence for users, sessions, assignments, and streaks belongs behind repository interfaces.
- Frontend identity state belongs in a feature hook. Screens do not call `fetch` or own token storage details. HTTP stays in `frontend/src/api/`.
- Web `browserId` key: `happy365.browserId`. Session token key: `happy365.sessionToken`.
- CORS must allow `Authorization` and `X-Browser-Id`.
- Environment, never committed:
  - `GOOGLE_CLIENT_ID` — Google OAuth web client ID for the API
  - `EXPO_PUBLIC_GOOGLE_CLIENT_ID` — same public client ID for the website; not a secret. `frontend/app.config.js` exposes it through Expo `extra`.
  - `DATABASE_URL` — production Cloud SQL Postgres URL. Production must fail startup if this is unset, rather than writing SQLite on ephemeral disk.
  - SQLite file path for local/dev/e2e when `DATABASE_URL` is unset
  - `HAPPY365_E2E=1` — enables e2e reset/seed and the test Google token
  - `EXPO_PUBLIC_HAPPY365_E2E=1` — frontend test mode for Continue with Google
- Production: persist API data in Cloud SQL Postgres. Cloud Run memory is not a store. The instance uses PostgreSQL 16 with edition `ENTERPRISE` so the small shared-core tier is valid.
- Landing keeps the shipped welcome copy, primary “Begin today’s practice” action, and disclaimer. It offers a quiet “Profile” control and the guest one-liner “You can begin without signing in. Your days stay on this browser.” It does not show inline Google controls.
- Profile identity load uses `GET /auth/me`. A failed load shows the error and retry path, not a silent guest fallback.
- No backend work is required for the Profile placement. Optional Swagger polish is out of scope.
- Today keeps completion, reflection, check-in, and streak display rules. Identity actions live on Profile.
- Calendar does not show inline account controls. Identity actions live on Profile.
- Profile UI is specified in [`calendar-and-profile`](../calendar-and-profile/spec.md).
- `GET /today` still creates today’s assignment if needed, now for the identified user only.
- Completing an already completed day stays idempotent for that user.
- E2E helpers must send identity. `POST /e2e/reset` must clear SQL test data. Seeded assignments must belong to the identity under test.
- Do not invent extra identity providers, required login, or a consecutive-day streak.
