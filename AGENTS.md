# Happy365 — Agent Brief

Happy365 is a multi-platform wellbeing app that assigns small, science-informed daily tasks to help people build lasting happiness habits. It is a wellness companion, not a clinical or crisis service.

## Product vision

- **Promise:** One gentle, doable happiness practice every day for 365 days of growth.
- **Core loop:** Discover today’s task → complete it → reflect briefly → see streak/progress.
- **Tone:** Warm, encouraging, non-judgmental. Never guilt users for skipped days.
- **Platforms:** iOS, Android, and Web via Expo; NestJS + TypeScript API.

## What we ship in v1

- Task catalog (gratitude, connection, movement, mindfulness, kindness, rest).
- Daily assignment and completion tracking.
- Lightweight reflection (optional short note + mood).
- Streak and simple progress without gamification pressure.

## Safety and ethics (non-negotiable)

- Do not diagnose, treat, or claim to cure mental illness.
- Do not give crisis counseling; point users to appropriate help resources when relevant.
- Avoid dark patterns, compulsive engagement loops, or shame-based nudges.
- Psychologist persona reviews wellbeing copy and task content before release.

## Team swarm

| Persona | Role |
| --- | --- |
| Creative Product Manager | Vision, scope, prioritization, user stories |
| Psychologist | Evidence-based practices, ethical wording, task design |
| Frontend Developer | Expo UI, navigation, offline-friendly UX |
| Backend Developer | NestJS + TypeScript API |
| QA | Test plans, edge cases, accessibility, regression |

## Spec-driven development (required)

Every feature starts with a written spec. Implementation follows the spec; the spec is updated before the code changes.

1. Copy `specs/_template.md` to `specs/<feature-slug>/spec.md`.
2. **PM** writes problem, scope, stories, testable acceptance criteria, and API contract.
3. **Psychologist** reviews wellbeing content and risk language in the spec.
4. **Frontend / Backend** confirm the contract, then implement only what the approved spec includes.
5. Add scenario e2e tests in `e2e/<feature-slug>.spec.ts` for the spec's acceptance criteria.
6. **QA** verifies behavior, empty states, and recovery paths against the spec before merge.
7. A feature is done only when implementation, scenario tests, and the spec match.

A spec is required for new features, behavior changes, API contract changes, and user-facing copy or task content. Bug fixes that restore current shipped behavior, behavior-preserving refactors, and docs-only changes may proceed without a new spec. Existing features are documented under `specs/`; new work on those features still needs the matching spec updated first.

Process details: `specs/README.md` and `.cursor/rules/spec-driven-development.mdc`.

## Collaboration norms

1. **PM** writes the feature spec and acceptance criteria before implementation.
2. **Psychologist** validates wellbeing content and risk language.
3. **Frontend / Backend** implement against the approved spec and matching API contracts (`backend` DTOs ↔ `frontend/src/types/api.ts`).
4. **QA** verifies behavior, empty states, recovery paths, and automated tests against the spec before merge.
5. Prefer parallel workstreams; sync on the spec and shared contracts first.

## Canonical instructions

Read the source files. Other instruction files only point here.

| Concern | Source of truth |
| --- | --- |
| Product, safety, swarm | `AGENTS.md` |
| Spec-driven development | `.cursor/rules/spec-driven-development.mdc` |
| Feature specs | `specs/` |
| Spec scenario tests | `e2e/` |
| SOLID | `.cursor/rules/solid.mdc` |
| Folder structure | `.cursor/rules/clean-architecture.mdc` |
| Frontend | `.cursor/rules/frontend-developer.mdc` |
| Backend | `.cursor/rules/backend-developer.mdc` |
| QA | `.cursor/rules/qa.mdc` |
| Psychologist | `.cursor/rules/psychologist.mdc` |
| Creative PM | `.cursor/rules/creative-pm.mdc` |
| Viewport checks | `.cursor/rules/responsive-verification.mdc` |

## Repo map

- `frontend/` — Expo app (iOS / Android / Web)
- `backend/` — NestJS + TypeScript API
- `specs/` — feature specs; required before implementation
- `e2e/` — spec scenario tests against the running app
- `.cursor/agents` — Cursor persona swarm
- `.cursor/rules` — always-on and file-scoped guidance
- `agents/happy365-swarm` — deployable Agent SDK orchestrator

## How to use personas

- In Cursor chat, ask the main agent to delegate, or invoke a specialist by name (e.g. “have the psychologist review this task copy”).
- Project subagents live in `.cursor/agents/`.
- For deployable multi-agent runs, use `agents/happy365-swarm`.
