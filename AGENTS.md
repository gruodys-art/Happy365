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

### Collaboration norms

1. **PM** frames the problem and acceptance criteria.
2. **Psychologist** validates wellbeing content and risk language.
3. **Frontend / Backend** implement against matching API contracts (`backend` DTOs ↔ `frontend/src/types/api.ts`).
4. **QA** verifies behavior, empty states, recovery paths, and UI at `320×568`, `375×667`, `447×442`, and `1280×800` before merge.
5. Prefer parallel workstreams; sync on shared contracts first.

## Repo map

- `frontend/` — Expo app (iOS / Android / Web)
- `backend/` — NestJS + TypeScript API
- `.cursor/agents` — Cursor persona swarm
- `.cursor/rules` — always-on and file-scoped guidance
- `agents/happy365-swarm` — deployable Agent SDK orchestrator

## How to use personas

- In Cursor chat, ask the main agent to delegate, or invoke a specialist by name (e.g. “have the psychologist review this task copy”).
- Project subagents live in `.cursor/agents/`.
- For deployable multi-agent runs, use `agents/happy365-swarm`.
