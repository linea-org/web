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
