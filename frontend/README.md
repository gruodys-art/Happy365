# Happy365 frontend

Standalone Expo app (iOS, Android, Web). Talks to the Node.js backend over HTTP.

## Setup

```bash
cd frontend
npm install
npm start
```

Start the backend first (`cd backend && npm run dev`) so `http://localhost:8787` is available.

API URL is set in `app.json` under `expo.extra.apiUrl`. Optional Google sign-in uses `EXPO_PUBLIC_GOOGLE_CLIENT_ID`. Without that value, guest mode still works and the website shows that Google sign-in is unavailable.

## Structure

```
frontend/
  app/
    _layout.tsx          # navigation chrome only
    index.tsx            # landing screen
    today.tsx            # Today screen: compose useToday + UI
    calendar.tsx         # month view of practice and check-ins
    days/[date].tsx      # one past or future day
  src/
    api/
      client.ts          # API_URL + request helper
      auth.api.ts        # Google login, session, and current identity
      tasks.api.ts       # fetchToday, completeToday, saveTodayMood, fetchDay
      calendar.api.ts    # fetchCalendar
    features/
      auth/              # browser identity, Google sign-in, account controls
      today/
        useToday.ts      # today-loop state and handlers
      check-in/
        MoodCheckIn.tsx  # optional 5-choice daily check-in
      calendar/
        useCalendar.ts   # month history and upcoming tasks
    types/
      api.ts             # API contract types
    theme/
      colors.ts          # shared colors
```

- `app/` screens render UI and call feature hooks.
- `src/api` is HTTP only.
- `src/features/today/useToday.ts` owns today-loop state.
- `src/types/api.ts` mirrors backend API contracts.
- Spec scenario tests live in the repo-root `e2e/` folder. Run them with `npm test` from the repo root.
