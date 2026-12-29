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

### Frontend

```bash
cd frontend
npm install
npm start
```

From the repo root you can also run `npm run dev:backend` / `npm run dev:frontend`.

## Personas

Specialists for building Happy365 live in `.cursor/agents/`. Canonical product and engineering instructions are in [AGENTS.md](./AGENTS.md) and [`.cursor/rules/`](./.cursor/rules/).
