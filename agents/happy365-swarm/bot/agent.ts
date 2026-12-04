import { defineAgent } from "@grok/agent-sdk";

export default defineAgent({
  name: "happy365-swarm",
  description:
    "Orchestrates Happy365 feature work across creative PM, psychologist, frontend, backend, and QA personas.",
  model: {
    id: "grok-4.7",
    params: [
      { id: "reasoning_effort", value: "high" },
      { id: "fast", value: "true" },
    ],
  },
  tools: ["task", "read", "grep"],
});
