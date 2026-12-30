# Happy365 backend

Standalone NestJS + TypeScript API.

## Setup

```bash
cd backend
npm install
npm run dev
```

API: `http://localhost:8787`

## API docs (Swagger UI)

- Interactive docs: [http://localhost:8787/docs](http://localhost:8787/docs)
- OpenAPI JSON: [http://localhost:8787/openapi.json](http://localhost:8787/openapi.json)

## Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Nest watch mode |
| `npm run build` | Compile with Nest CLI |
| `npm start` | Run compiled `dist/main.js` |
| `npm run typecheck` | Typecheck without emit |

Spec scenario tests run from the repo root with `npm test`.

## Endpoints

- `GET /health`
- `GET /tasks`
- `GET /today`
- `POST /today/complete` — `{ reflectionNote?, mood? }`
- `PUT /today/mood` — `{ mood: 1-5 }` optional daily check-in; does not complete the task
- `GET /calendar?from=YYYY-MM-DD&to=YYYY-MM-DD` — history, today’s status, and future task previews
- `GET /days/:date` — one day’s task, practice, and check-in
- `GET /docs` — Swagger UI
- `GET /openapi.json` — OpenAPI 3 spec

## Structure

```
src/
  main.ts
  app.module.ts
  common/
    constants.ts
  modules/
    health/
      health.module.ts
      health.controller.ts
      health.service.ts
      dto/
    tasks/
      tasks.module.ts
      controllers/
      services/
      domain/
      repositories/
      dto/
    calendar/
      calendar.module.ts
      controllers/
      services/
      domain/
      dto/
```

- Controllers handle HTTP only and delegate to services.
- Services run use cases and depend on repository interfaces.
- Domain holds pure types and functions.
- Repositories own persistence. In-memory implementations are the current default.
