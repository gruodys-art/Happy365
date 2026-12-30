# Feature: API health

- **Slug:** `api-health`
- **Status:** implemented
- **Owner:** Creative PM

## Problem and outcome

Operators and local development need a simple way to confirm the Happy365 API is running.

## Scope

### In

- `GET /health` returns service liveness
- Swagger UI at `/docs` and OpenAPI JSON at `/openapi.json`

### Out

- Dependency checks, readiness probes, or metrics
- Frontend health UI
- Requiring identity for `GET /health`

`GET /health` stays public. See [`google-login`](../google-login/spec.md).

## User stories

- As a developer, I want a health endpoint, so that I can confirm the API is up before using the app.

## Acceptance criteria

- [x] Given the API is running, when `GET /health` is called, then it returns `{ "ok": true, "service": "happy365-backend" }`.
- [x] Given the API is running, when `/docs` is opened, then Swagger UI loads.
- [x] Given the API is running, when `/openapi.json` is requested, then the OpenAPI document is returned.
- [x] Loading, empty, and error states: none in the client; this is an API-only check.
- [x] API response shape matches `HealthResponseDto`.

## API contract

`GET /health`

```json
{
  "ok": true,
  "service": "happy365-backend"
}
```

## Wellbeing and safety

- No user-facing wellbeing copy.

## Open questions

- None.

## Automated tests

- Scenarios: `e2e/api-health.spec.ts`

## Implementation notes

- `backend/src/modules/health/`
- Service name constant: `backend/src/common/constants.ts`
- Default port `8787`, CORS enabled, Swagger mounted in `backend/src/main.ts`
