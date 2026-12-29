# Happy365 frontend

Standalone Expo app (iOS, Android, Web). Talks to the Node.js backend over HTTP.

## Setup

```bash
cd frontend
npm install
npm start
```

Start the backend first (`cd backend && npm run dev`) so `http://localhost:8787` is available.

API URL is set in `app.json` under `expo.extra.apiUrl`.

## Structure

```
frontend/
  app/
    _layout.tsx          # navigation chrome only
    index.tsx            # landing screen
    today.tsx            # Today screen: compose useToday + UI
  src/
    api/
      client.ts          # API_URL + request helper
      tasks.api.ts       # fetchToday, completeToday
    features/
      today/
        useToday.ts      # today-loop state and handlers
    types/
      api.ts             # API contract types
    theme/
      colors.ts          # shared colors
```

- `app/` screens render UI and call feature hooks.
- `src/api` is HTTP only.
- `src/features/today/useToday.ts` owns today-loop state.
- `src/types/api.ts` mirrors backend API contracts.
