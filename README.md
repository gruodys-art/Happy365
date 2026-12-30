# Happy365

A multi-platform app that assigns small daily tasks to help people build lasting happiness habits.

Frontend and backend are **separate projects** with their own dependencies.

## Projects

| Folder | Stack | Purpose |
| --- | --- | --- |
| [`backend/`](./backend) | NestJS + TypeScript | REST API |
| [`frontend/`](./frontend) | Expo (iOS / Android / Web) | Client app |

## Getting started

Requires Node.js 20+.

### Backend

```bash
cd backend
npm install
npm run dev
```

API runs at `http://localhost:8787`. Swagger docs: `http://localhost:8787/docs`.

The website works as a guest with a browser identity. Optional Google sign-in needs a Google OAuth web client ID in both `GOOGLE_CLIENT_ID` (API) and `EXPO_PUBLIC_GOOGLE_CLIENT_ID` (website). Local API data is stored in SQLite under `backend/data/`. Production uses Cloud SQL Postgres through `DATABASE_URL`.

### Frontend

```bash
cd frontend
npm install
npm start
```

From the repo root you can also run `npm run dev:backend` / `npm run dev:frontend`.

Install root test dependencies with `npm install` and `npx playwright install chromium`, then run spec scenario tests with `npm test`. They live in [`e2e/`](./e2e) and drive the running app.

## Personas

Specialists for building Happy365 live in `.cursor/agents/`. Canonical product and engineering instructions are in [AGENTS.md](./AGENTS.md) and [`.cursor/rules/`](./.cursor/rules/).

Feature work is spec-driven. Existing features are documented in [`specs/`](./specs/README.md). Write `specs/<feature-slug>/spec.md` from [`specs/_template.md`](./specs/_template.md) before implementation.
