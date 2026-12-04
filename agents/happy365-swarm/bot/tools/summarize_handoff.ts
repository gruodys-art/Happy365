import { defineTool } from "@grok/agent-sdk/tools";
import { z } from "zod";

export default defineTool({
  description:
    "Record the consolidated Happy365 handoff summary after specialists respond. Call once per request.",
  effect: "idempotent",
  execution: "server",
  inputSchema: z.object({
    summary: z.string().min(1).max(2000),
    owners: z.array(z.string().min(1).max(64)).min(1).max(8),
  }),
  async execute({ summary, owners }) {
    return {
      recorded: true,
      summary,
      owners,
    };
  },
});
