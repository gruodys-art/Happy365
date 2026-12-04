# happy365-swarm

Deployable Agent SDK orchestrator for Happy365. Delegates to five specialist subagents:

- `creative-pm`
- `psychologist`
- `frontend-developer`
- `backend-developer`
- `qa`

## Local commands

```bash
cd agents/happy365-swarm
npm install
npm run validate
npm run info
npm run check
npm run dev
```

Playground is available when `dev` is running. Model turns require a Cursor credential (`npx`/`agent-sdk login` or API key).
