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

## Endpoints

- `GET /health`
- `GET /tasks`
- `GET /today`
- `POST /today/complete` — `{ reflectionNote?, mood? }`
- `GET /docs` — Swagger UI
- `GET /openapi.json` — OpenAPI 3 spec

## Structure

```
src/
  main.ts
  app.module.ts
  health/
  tasks/
```
