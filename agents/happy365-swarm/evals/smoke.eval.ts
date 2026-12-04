import { defineEval, includes } from "@grok/agent-sdk/evals";

export default defineEval({
  tags: ["smoke"],
  cases: [
    {
      id: "handoff",
      description: "Orchestrator records a handoff for a small Happy365 feature request.",
      async test(t) {
        await t.send(
          "Plan a v1 'complete today's happiness task' flow. Delegate as needed, then call summarize_handoff once.",
        );
        t.succeeded();
        t.calledTool("summarize_handoff");
        t.check(t.reply, includes(/task|accept|qa|frontend|backend|psycholog/i));
      },
    },
  ],
});
