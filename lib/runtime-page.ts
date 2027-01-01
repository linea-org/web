/** What the runtime page lists. Each line on Linea's side is what the platform does today. */
export const WHO_DOES_WHAT = [
  { what: "Starting a run", own: "Endpoints and schedulers you host", linea: "By hand, from your app, by webhook or on a schedule" },
  { what: "Running it", own: "Workers and queues you operate", linea: "Workers we operate" },
  { what: "A call fails", own: "Retry code around each call", linea: "A retry policy you set on the step" },
  { what: "A worker stops", own: "Recovery logic you write", linea: "Another worker takes over once a 30‑second claim runs out, and finished steps stay finished" },
  { what: "A person must decide", own: "Wait states and callbacks you build", linea: "An approval step holds the run until someone answers" },
  { what: "Finding out what happened", own: "Logs you piece together", linea: "Every step’s input, output, tokens and cost" },
] as const;

/** The graph in the scene above it, as the builder saves it. */
export const RUNTIME_GRAPH = `{
  "version": 1,
  "trigger": { "type": "webhook" },
  "entryNodeId": "start",
  "nodes": [
    { "id": "start", "type": "start" },
    {
      "id": "load_rules",
      "type": "memory",
      "config": {
        "operation": "read",
        "subjectPath": "team",
        "key": "team_rules"
      }
    },
    {
      "id": "review_change",
      "type": "ai",
      "config": {
        "model": "claude-sonnet-5",
        "prompt": "Flag anything in this change that deletes data. {{steps.start.data.diff}}"
      }
    },
    {
      "id": "post_comment",
      "type": "http",
      "config": {
        "method": "POST",
        "url": "https://api.github.com/repos/acme/storefront/issues/214/comments"
      }
    }
  ],
  "edges": [
    { "from": "start", "to": "load_rules" },
    { "from": "load_rules", "to": "review_change" },
    { "from": "review_change", "to": "post_comment" }
  ]
}`;

export const READING = [
  { href: "/blog/what-is-an-ai-agent-runtime", title: "What is an AI agent runtime?" },
  { href: "/blog/agent-harness-vs-agent-runtime", title: "Agent harness vs agent runtime" },
  { href: "/blog/linea-labs-vs-langgraph-agent-runtime", title: "Linea Labs vs LangGraph" },
  { href: "/blog/linea-labs-vs-n8n-zapier-agent-runtime", title: "Linea Labs vs n8n and Zapier" },
  { href: "/blog/approvals-pause-the-run-not-a-worker", title: "Approvals pause the run, not a worker" },
  { href: "/replay", title: "Replay", copy: "One step, original input." },
  { href: "/memory", title: "Memory", copy: "Facts that survive the run." },
  { href: "/architecture", title: "Architecture", copy: "API, workers, checkpoints." },
] as const;
