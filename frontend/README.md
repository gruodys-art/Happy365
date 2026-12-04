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
