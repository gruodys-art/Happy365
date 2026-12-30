# Specs

Happy365 uses spec-driven development. Feature work starts with a written spec, then implementation, then verification against that spec.

## Layout

```
specs/
  README.md
  _template.md
  <feature-slug>/
    spec.md
```

Copy `_template.md` to `<feature-slug>/spec.md` and fill every section before coding.

## Workflow

1. **Specify** — Creative PM writes the spec: problem, scope, stories, testable acceptance criteria, and API contract.
2. **Review** — Psychologist reviews wellbeing copy and task content. Frontend and backend confirm the contract.
3. **Approve** — Status becomes `approved`. Implementation may start.
4. **Implement** — Frontend and backend build only what the spec includes. Spec changes happen before code changes.
5. **Test** — Add scenario e2e tests in `e2e/<feature-slug>.spec.ts` for the acceptance criteria.
6. **Verify** — QA checks behavior and `npm test` against the spec.
7. **Close** — Status becomes `implemented` when code, scenario tests, and spec match.

Spec tests live in `e2e/` and exercise the running app. They follow user scenarios, not frontend or backend folders.

## Required vs not required

A spec is required for new features, behavior changes, API contract changes, and user-facing copy or task content.

A spec is not required for bug fixes that restore current shipped behavior, refactors with no user-visible or contract change, and docs-only changes. New work on an existing feature still needs that feature's spec updated first.

## Existing features

| Spec | Feature |
| --- | --- |
| [`landing/spec.md`](./landing/spec.md) | Welcome screen and entry into Today, Your days, or Profile |
| [`task-catalog/spec.md`](./task-catalog/spec.md) | Six daily practices and `GET /tasks` |
| [`today-practice/spec.md`](./today-practice/spec.md) | Today’s assignment, optional reflection, completion, streak |
| [`mood-check-in/spec.md`](./mood-check-in/spec.md) | Optional 1–5 daily check-in |
| [`calendar/spec.md`](./calendar/spec.md) | Month view of practice, check-ins, and upcoming days |
| [`day-detail/spec.md`](./day-detail/spec.md) | One past or future day |
| [`api-health/spec.md`](./api-health/spec.md) | `GET /health` and API docs |
| [`google-login/spec.md`](./google-login/spec.md) | Optional website Google sign-in, guest `browserId`, and SQL persistence |
| [`calendar-and-profile/spec.md`](./calendar-and-profile/spec.md) | Persistent calendar in the app window and a Profile page for identity |

Canonical process: `AGENTS.md` and `.cursor/rules/spec-driven-development.mdc`.
