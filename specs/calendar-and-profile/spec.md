# Feature: Calendar always in view, and Profile

- **Slug:** `calendar-and-profile`
- **Status:** implemented
- **Owner:** Creative PM

## Problem and outcome

After the welcome screen, people currently leave Today to open a separate calendar, then leave the calendar to return to practice. Account controls also sit inline on landing, Today, and the calendar, which crowds the core loop.

After this ships, once a person leaves the welcome screen, they can keep reviewing their days in the same window while they do today’s practice or open a day. Identity lives on a dedicated Profile page. Guest mode stays first-class. Sign-in stays optional. The daily practice remains the main action.

## Recommended path

**Landing stays a calm welcome.** `/` does not show the persistent calendar. First-time visitors can read the promise, begin today’s practice, or open Profile. Secondary “Your days” still opens `/calendar`. After the actions and before the disclaimer, landing shows: “You can begin without signing in. Your days stay on this browser.”

**After landing, an app shell keeps the calendar in the window.** Routes `/today`, `/calendar`, `/days/:date`, and `/profile` share that shell. `/` stays outside the shell.

- **Wide shell:** viewport width ≥ 1024px and height ≥ 600px. Side-by-side. A persistent calendar panel sits on the left. The current screen sits on the right. This is the layout at `1280×800` and at the default Playwright size `1280×720`. The left panel may scroll when height is 600.
- **Compact shell:** every other size, including `320×568`, `375×667`, `447×442`, and sizes just under the breakpoint such as `1023×600` or `1024×599`. Today’s practice or the open day stays the main pane. A persistent week dock stays at the bottom of the window on `/today`, `/days/:date`, and `/profile`. “Month” opens a full-month calendar sheet in the same window. On compact `/calendar`, the week dock is hidden because the full month is already the review surface.

**Profile is a dedicated page at `/profile`.** v1 uses this page only, not a modal. The user asked for a modal or page; the page is the v1 choice. Inline `AccountControls` leave landing, Today, and the calendar. Profile shows guest or Google identity, the approved optional Google sign-in and sign-out, and the approved identity copy. Profile editing, account deletion, and new identity providers stay out of scope.

**`/calendar` stays a stable URL.** Landing “Your days”, Today “Your days”, and day-detail “Back to your days” keep using it.

Tradeoff: a full month grid cannot sit beside Today on a phone or a short viewport without clipping “Mark complete”, check-in, or reflection. The week dock keeps nearby days reviewable; “Month” and `/calendar` keep the full grid one tap away. Wide screens get the full month always visible.

## Closed decisions

- Landing keeps the psychologist one-liner. It does not restore the full identity block, and it does not use “Saved on this browser” as the landing reassurance.
- Wide-shell breakpoint stays `1024×600`. The left panel may scroll at height 600.
- Compact `/calendar` hides the week dock.
- Profile is a dedicated `/profile` page, not a modal.
- API contract stays unchanged. The week dock uses existing `GET /calendar` and `GET /today`.
- Backend confirmed `GET /auth/me` is sufficient. No backend work is required. Optional Swagger polish is out of scope.

## Scope

### In

- App shell on `/today`, `/calendar`, `/days/:date`, and `/profile`, via an Expo Router group layout so `/` stays outside the shell
- Wide side-by-side calendar panel
- Compact persistent week dock on `/today`, `/days/:date`, and `/profile`, plus a full-month sheet
- Compact `/calendar` shows the full month and hides the week dock
- `/calendar` remains reachable
- Dedicated Profile page at `/profile`
- Quiet “Profile” control on landing and in the shell Stack header
- Landing guest one-liner: “You can begin without signing in. Your days stay on this browser.”
- Guest vs Google identity on Profile, using existing `GET /auth/me`
- Optional “Continue with Google” and “Sign out” on Profile only
- Approved identity copy moved onto Profile
- One shell-owned calendar state in `frontend/src/features/calendar/`
- Calendar refresh after complete, mood save, sign-in, and sign-out
- Week dock fetch: `GET /calendar` for that Monday–Sunday week, plus `GET /today` for the API date
- Loading, empty, error, retry, accessibility, and responsive behavior for the shell, dock, sheet, and Profile
- Landing remains a welcome screen without the persistent calendar

### Out

- Persistent calendar on the landing welcome
- Restoring the full identity block on landing
- Required login or an account wall
- Profile as a modal in v1
- Profile editing, photo upload, display-name changes, account deletion, or data export
- Email/password, Apple, or other identity providers
- Native iOS and Android Google Sign-In UI
- Completing a practice or saving a check-in from the calendar, dock, or sheet
- Incomplete-day counts, warning colors for days without a practice, badges, or streak on the calendar, dock, or sheet
- Year view, streak charts, or gamified heatmaps
- Notifications or reminders
- New or changed API endpoints
- Optional Swagger polish
- Crisis counseling or clinical claims

## User stories

- As a first-time visitor, I want a calm welcome without a month grid, so that I can understand Happy365 before I start.
- As a guest on the welcome screen, I want a quiet line that I can begin without signing in, so that starting does not feel like an account decision.
- As a person doing today’s practice, I want my days to stay in view, so that I can review them without leaving the practice.
- As a person on a phone or short screen, I want a reachable calendar that leaves “Mark complete” and check-in usable, so that reviewing days does not hide the core loop.
- As a person opening a past or future day, I want the calendar to stay available, so that I can move to another day or back to today.
- As a guest, I want Profile to say my days are saved on this browser, so that I can keep going without signing in.
- As a person who wants the same days on another device, I want optional Google sign-in on Profile, so that identity stays in one quiet place.
- As a person who signs out, I want to return to this browser’s saved days, so that logout does not feel like losing my practice.

## Layout rules

### Landing

- `/` keeps the current welcome: brand, promise, three steps, “Begin today’s practice”, “Your days”, and the wellness disclaimer.
- `/` stays headerless. It does not use the app-shell Stack header.
- `/` shows a quiet in-page “Profile” control that opens `/profile`. Place it after “Your days” and before the guest one-liner. Style it as a quieter text or link control, visually quieter than “Begin today’s practice”. Accessible name: “Profile”.
- After the actions and before the disclaimer, `/` shows exactly: “You can begin without signing in. Your days stay on this browser.”
- `/` does not render the app-shell calendar, week dock, or month sheet.
- `/` does not render the full identity block: no “Continue with Google”, no “Saved on this browser”, no Google helper sentence, and no “Sign out”.
- Guests can still tap “Begin today’s practice” and open `/today` with no sign-in.

### Shell header

- Shell routes keep the current Stack titles: Today “Today”, calendar “Your days”, day detail “Day”, and Profile “Profile”.
- Put the “Profile” control in that Stack header on `/today`, `/calendar`, `/days/:date`, and `/profile`. Accessible name: “Profile”.
- Day-detail shell routes include the same Profile control.

### Wide shell (`width ≥ 1024` and `height ≥ 600`)

- Left panel, about 360px wide and at least 320px, stays visible. It may scroll when height is 600.
- The left panel is the only month grid in the wide shell. It contains “Your days”, the helper “Days will appear here as you go. Quiet days belong here too.”, previous/next month, legend, Monday–Sunday 42-cell grid, loading, error, and retry.
- Right pane shows the current route: Today, day detail, the `/calendar` overview, or Profile.
- The left calendar stays visible while the person uses Today, opens a day, or views Profile.
- Tapping today in the panel opens `/today`. Tapping any other date opens `/days/:date`.
- Previous/next month reloads the 42-day grid in the panel.
- The week dock and month sheet are not used in the wide shell.
- Wide `/calendar`: the left panel is the only month grid and the only “Your days” title. The right pane shows the helper “Days will appear here as you go. Quiet days belong here too.” and “Back to today’s practice”. Do not show two grids or two “Your days” titles.

### Compact shell (all other sizes)

- The main pane shows the current route.
- On `/today`, `/days/:date`, and `/profile`, a week dock stays at the bottom of the window, above the safe area.
- The dock shows seven days, Monday–Sunday, for the week that contains the API’s today. When a day-detail date is open, the dock shows the week that contains that date.
- The dock week may differ from the month sheet’s 42-day grid.
- Each dock day shows the day number, a mood image when a mood is saved, and the same marks as current calendar cells: if the day is completed, show “Done”; otherwise if it is today, show “Today”.
- Dock day labels match the calendar accessibility labels, including “a quiet day” rather than “missed” or “failed”.
- Tapping today in the dock opens `/today`. Tapping any other dock date opens `/days/:date`.
- The dock includes a “Month” control that opens a full-month calendar sheet in the same window. The sheet uses the same month grid, navigation, legend, loading, error, and day-tap rules as the month calendar.
- The month sheet is a dialog: accessible name “Your days”, a “Close” control, Escape or the platform back action closes it, and focus returns to “Month”.
- Closing the sheet returns to the current route with the week dock still visible.
- On compact `/calendar`, the main pane is the full month calendar. Hide the week dock on this route because the full month is already the review surface.
- Main-pane content has padding above the dock and scrolls. “Mark complete”, check-in choices, reflection, “Try again”, and Profile actions stay reachable. The dock and sheet must not clip those actions or cause horizontal overflow.
- On compact Today, including `447×442`, keyboard avoidance keeps the reflection field and “Mark complete” reachable above the dock and keyboard.
- On `447×442`, the dock stays one compact week row plus “Month”. The month sheet scrolls.

### `/calendar` overview

- `/calendar` remains a valid URL.
- Wide: left panel is the only month calendar and the only “Your days” title. Right pane shows the helper and “Back to today’s practice”.
- Compact: `/calendar` shows the full month as the main content, with “Your days”, the helper, grid, and “Back to today’s practice”. The week dock is hidden.
- “Back to today’s practice” opens `/today`.

### Today and day detail

- Today still shows the assignment, optional check-in, optional reflection, completion, streak, and support note. Streak stays on Today only.
- Today keeps a “Your days” control that opens `/calendar`.
- Day detail keeps “Back to your days”, which opens `/calendar`.
- If the date is today, day detail still redirects to `/today`.
- Day detail uses the same shell header Profile control as the other shell routes.

### Profile

- `/profile` is the only identity surface in v1. It is a dedicated page, not a modal.
- The page title is “Profile”.
- Opening Profile from landing also uses `/profile`. After landing, Profile sits in the app shell so the calendar stays reviewable on wide screens and the week dock stays available on compact screens.
- Profile offers “Back to today’s practice”, which opens `/today`.
- While `GET /auth/me` is in flight, Profile shows “Opening your profile…”.
- If `GET /auth/me` fails, Profile shows “Your profile could not be opened just now.” and “Try again”. A failed identity load must not fall back to a silent guest view, because that could hide a real session.
- Guest Profile, after a successful `GET /auth/me` with `kind: "guest"`, shows “Saved on this browser”, the approved helper copy, and “Continue with Google” when Google is available.
- Signed-in Profile shows “Signed in with Google”, “Sign out”, and Google `displayName` and `email` when `GET /auth/me` returns them.
- Profile reuses the approved in-progress, unavailable, error, merge, and sign-out copy from [`google-login`](../google-login/spec.md).
- Sign-in and sign-out stay optional. Completing them returns the person to the same identity rules as today: session wins while signed in; logout returns to this browser’s `browserId` days.

### Calendar data and markers

- One shell-owned calendar state lives in `frontend/src/features/calendar/`. Shared calendar UI is extracted there and reused by the wide panel, compact `/calendar`, month sheet, and week dock.
- Month surfaces call `GET /today` for the API date and `GET /calendar?from=&to=` for the visible 42-day grid.
- The week dock calls `GET /today` for the API date and `GET /calendar?from=&to=` for that Monday–Sunday week. The response uses the same `CalendarDay` model.
- Refresh the shell calendar state after today’s completion, mood save, sign-in, and sign-out.
- If today is completed, cells and dock days show “Done”, matching current calendar cells.
- Quiet days stay visually calm. Absence of “Done” is not treated as failure.

## Acceptance criteria

- [x] Given `/`, when the landing screen loads, then the persistent calendar, week dock, and month sheet are absent, and the welcome copy, “Begin today’s practice”, “Your days”, and disclaimer still render.
- [x] Given `/`, when a guest taps “Begin today’s practice”, then the app opens `/today` without requiring sign-in.
- [x] Given `/`, when the person taps “Your days”, then the app opens `/calendar`.
- [x] Given `/`, when landing renders, then a quiet in-page “Profile” control appears after “Your days”, is visually quieter than “Begin today’s practice”, and opens `/profile`.
- [x] Given `/`, when landing renders, then the sentence “You can begin without signing in. Your days stay on this browser.” appears after the actions and before the disclaimer.
- [x] Given `/`, when landing renders, then inline “Continue with Google”, “Saved on this browser”, the Google helper sentence, and “Sign out” are absent.
- [x] Given a wide viewport of at least 1024×600, including `1280×800` and `1280×720`, when `/today` loads, then the month calendar is visible in the left panel and today’s practice is visible in the right pane.
- [x] Given `1024×600`, when the wide shell renders, then the left panel may scroll and primary actions stay reachable.
- [x] Given a size just under the breakpoint, such as `1023×600` or `1024×599`, when `/today` loads, then the compact shell is used.
- [x] Given the wide shell on `/today`, when the person reviews the left calendar, then they can change month and open today or another day without leaving the shell.
- [x] Given the wide shell, when `/days/:date` or `/profile` is open, then the left calendar remains visible.
- [x] Given wide `/calendar`, when the screen renders, then there is one month grid and one “Your days” title in the left panel, and the right pane shows “Days will appear here as you go. Quiet days belong here too.” and “Back to today’s practice”.
- [x] Given a compact viewport, including `320×568`, `375×667`, and `447×442`, when `/today` loads, then today’s practice is the main pane and the week dock is visible at the bottom of the window.
- [x] Given the compact week dock, when it renders, then it shows seven Monday–Sunday days and a “Month” control.
- [x] Given the compact week dock, when it loads, then the client calls `GET /today` and `GET /calendar` with `from` and `to` equal to that Monday–Sunday week.
- [x] Given the compact week dock, when the person taps today, then the app opens `/today`.
- [x] Given the compact week dock, when the person taps another date, then the app opens `/days/:date`.
- [x] Given the compact shell on `/today`, when the person taps “Month”, then a dialog named “Your days” opens in the same window and shows the 42-day grid.
- [x] Given the month sheet, when the person taps “Close”, presses Escape, or uses the platform back action, then the sheet closes, the current route stays available, and the week dock is visible again.
- [x] Given compact `/calendar`, when the screen renders, then the full month is visible and the week dock is hidden.
- [x] Given the compact shell on `/today`, when the person scrolls the main pane, then check-in, optional reflection, and “Mark complete” stay reachable above the dock.
- [x] Given compact Today at `447×442`, when the reflection field is focused, then the keyboard does not hide reflection or “Mark complete”.
- [x] Given `/today` in either shell, when “Your days” is tapped, then the app opens `/calendar`.
- [x] Given compact `/calendar`, when it loads, then “Your days” and “Days will appear here as you go. Quiet days belong here too.” are visible, and the month grid can open today or another day.
- [x] Given `/calendar`, when “Back to today’s practice” is tapped, then the app opens `/today`.
- [x] Given day detail, when “Back to your days” is tapped, then the app opens `/calendar`.
- [x] Given the calendar panel, dock, or sheet is loading for the first time, when that surface renders, then it shows “Gathering your days…”.
- [x] Given the first calendar load fails, when that surface renders, then it shows the error and “Try again”, and Today remains usable if Today already loaded.
- [x] Given a later calendar load fails after a grid exists, when the calendar renders, then the error appears with the existing grid still available.
- [x] Given today is completed, when a calendar cell or dock day for today renders, then it shows “Done”.
- [x] Given today is completed, a mood is saved, the person signs in, or the person signs out, when the visible calendar, dock, or sheet updates, then today’s markers and identity-scoped days match the current user.
- [x] Given the calendar, dock, or sheet, when it renders, then it does not show incomplete-day counts, warning colors for days without a practice, badges, or streak.
- [x] Given `/profile`, when identity is loading, then the page shows “Opening your profile…”.
- [x] Given `/profile` and `GET /auth/me` fails, when the page renders, then it shows “Your profile could not be opened just now.” and “Try again”, and it does not show a guest Profile as a fallback.
- [x] Given a guest on `/profile`, when the page renders, then it shows “Profile”, “Saved on this browser”, “You can keep going on this browser, or sign in with Google to use the same days on another device.”, and “Continue with Google” when Google is available.
- [x] Given a signed-in person on `/profile`, when the page renders, then it shows “Signed in with Google” and “Sign out”, plus display name and email when the API returned them.
- [x] Given a guest taps “Continue with Google” on Profile and sign-in succeeds, when Profile renders, then the UI shows the signed-in state and later user-data calls use the Google session.
- [x] Given a signed-in person taps “Sign out” on Profile and logout succeeds, when Profile renders, then the UI returns to guest mode and today/calendar show this browser’s days.
- [x] Given Google sign-in is unavailable or fails, when Profile renders, then the approved calm message is shown and the person can still open today’s practice.
- [x] Given Today or `/calendar`, when those screens render, then inline account helper copy, “Continue with Google”, and “Sign out” are absent.
- [x] Given any shell route, including day detail, when the Stack header renders, then the current route title stays and a “Profile” control opens `/profile`.
- [x] Given the review sizes `320×568`, `375×667`, `447×442`, `1024×600`, one size just under that breakpoint, and `1280×800`, when landing, Today, calendar, day detail, and Profile render, then there is no horizontal overflow, text wraps, and primary actions stay reachable.
- [x] Given keyboard or screen-reader use, when the person moves through the shell, then calendar days, “Month”, “Close”, “Profile”, and Profile actions have accessible names, the month sheet uses dialog semantics, and quiet days are announced as “a quiet day”.
- [x] Given a guest, when they complete today’s practice from the shell, then completion still works with no sign-in.
- [x] Loading, empty, and error states are defined where the UI changes.
- [x] API request and response shapes match `backend` DTOs and `frontend/src/types/api.ts`.

## API contract

None.

Reuse the existing contracts:

- `GET /today` — API date for month bootstrap and the week dock
- `POST /today/complete`
- `PUT /today/mood`
- `GET /calendar?from=&to=` — 42-day month grid, and a Monday–Sunday week for the dock
- `GET /days/:date`
- `GET /auth/me`
- `POST /auth/google`
- `POST /auth/logout`

The week dock uses the same `CalendarDay` model as the month calendar. A 7-day dock range stays inside the existing 42-day maximum.

Identity headers, merge, logout, and error cases stay as specified in [`google-login`](../google-login/spec.md). Calendar range rules stay as specified in [`calendar`](../calendar/spec.md). Backend confirmed this contract is unchanged. Optional Swagger polish is out of scope.

## Wellbeing and safety

- Landing stays a gentle welcome. The calendar appears after the person chooses to begin or to look at their days.
- Landing tells guests they can begin without signing in, without restoring a sign-in block.
- Persistent calendar, dock, and sheet support quiet review. They do not show incomplete-day counts, warning colors for days without a practice, badges, or streak.
- Quiet days stay visually calm. Absence of “Done” is not treated as failure.
- Quiet days still belong on the calendar, dock, and sheet. No missed-day, broken-streak, or catch-up language.
- The wide left panel keeps the helper: “Days will appear here as you go. Quiet days belong here too.”
- The core loop stays optional and reachable. The calendar supports review; it does not pressure completion.
- Sign-in stays optional. Guest mode stays complete. Profile copy must not warn that days will vanish unless the person signs in.
- Happy365 remains a wellness companion, not therapy or crisis care. Existing support notes and the landing disclaimer stay.
- Crisis, diagnosis, or treatment claims: none.

### Psychologist review

Approved with changes on 2026-12-30.

Approved new copy:

- “Profile”
- “Month”
- “Close”
- “Opening your profile…”
- “Your profile could not be opened just now.”
- Accessible name “Profile”
- Landing one-liner: “You can begin without signing in. Your days stay on this browser.”

Approved moved copy, now shown on Profile:

- “You can keep going on this browser, or sign in with Google to use the same days on another device.”
- “Continue with Google”
- “Saved on this browser”
- “Signed in with Google”
- “Sign out”
- “Signing in…”
- “Signing out…”
- “Google sign-in is unavailable right now. You can keep going on this browser.”
- “Google sign-in did not finish. You can keep going on this browser, or try again.”
- “Sign out did not finish. You can try again.”
- “Days from this browser were added where this Google account did not already have them. Days saved on this browser stay here if you sign out.”
- “You’re signed out. Days saved on this browser are still here.”

Unchanged calendar copy that remains in the shell:

- “Your days”
- “Days will appear here as you go. Quiet days belong here too.”
- “Gathering your days…”
- “Back to today’s practice”
- “Back to your days”

## Open questions

- None for this v1. Landing reassurance, breakpoint, compact `/calendar` dock, Profile page vs modal, week-dock fetch, identity-load failure, and quiet-review constraints are closed.

## Automated tests

- Scenarios: `e2e/calendar-and-profile.spec.ts`
- Update `e2e/landing.spec.ts` for the Profile control, guest one-liner, and absence of the full identity block.
- Update `e2e/today-practice.spec.ts` for the shell, “Your days”, and absence of inline account controls.
- Update `e2e/calendar.spec.ts` for wide vs compact `/calendar`, hidden dock on compact `/calendar`, and one “Your days” title on wide.
- Update `e2e/day-detail.spec.ts` for the shell, Profile control, and “Back to your days”.
- Update `e2e/google-login.spec.ts` so sign-in and sign-out happen on `/profile`, and landing no longer shows “Continue with Google”.
- Default Playwright viewport is `1280×720`, which is the wide shell. Compact scenarios must set a compact viewport such as `375×667` or `447×442`.
- Cover `1024×600` and one size just under that breakpoint.
- Cover Profile guest, Google, loading, and failed `GET /auth/me` without a silent guest fallback.
- Cover month-sheet dialog close paths and week-dock `GET /calendar` Monday–Sunday fetch.

## Implementation notes

- Spec status is `implemented`. Code, scenario tests, and this spec match.
- Landing remains `frontend/app/index.tsx` with the header hidden.
- Shell routes live under `frontend/app/(app)/`: `today.tsx`, `calendar.tsx`, `profile.tsx`, and `days/[date].tsx`.
- Use an Expo Router group layout at `frontend/app/(app)/_layout.tsx` so `/` stays outside the shell.
- Keep current Stack titles. Put “Profile” in the shell header.
- Extract shared calendar UI into `frontend/src/features/calendar/`. Own one shell calendar state there. Screens still render UI and call hooks. Identity state stays in the auth feature hook.
- Reuse the existing month grid, day-tap rules, and `CalendarDay` model. Do not invent a second calendar data model.
- Week dock fetch: `GET /calendar` for that Monday–Sunday week, plus `GET /today` for the API date.
- Refresh shell calendar state after complete, mood save, sign-in, and sign-out.
- Move identity UI to Profile. Do not keep a second inline `AccountControls` block on landing, Today, or calendar.
- HTTP stays in `frontend/src/api/`. Screens do not call `fetch`.
- Future calendar previews still must not persist assignments.
- Keep `/calendar`, `/today`, `/days/:date`, and `/` stable.
- Do not add profile editing, account deletion, extra identity providers, required login, or a Profile modal in v1.
- No backend work is required for this feature.
