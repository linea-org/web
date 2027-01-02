/** Both match the public SDK: `packages/sdk/README.md` and the step schema in `packages/protocol`, in linea-org/linea. */

export const START_AND_READ = `import { Linea } from "@linealabs/sdk"

const linea = new Linea({ apiKey: process.env.LINEA_API_KEY! })

// Start the workflow with its input
const run = await linea.executions.start(workflowId, {
  input: { team: "storefront", title: "Clean up old tables", diff },
})

// Wait for it, then read every step
const { execution, steps } = await linea.executions.wait(run.id)
console.log(execution.status, steps)`;

/** One step of the site's example run, without the fields that only matter to a tracing tool. */
export const STEP_RECORD = `{
  "nodeId": "review_change",
  "status": "succeeded",
  "attempt": 1,
  "input": {
    "found": true,
    "value": "Keep table names lowercase."
  },
  "output": {
    "text": "Do not merge. Line 2 deletes the customers table.",
    "tokensInput": 216,
    "tokensOutput": 14
  },
  "model": "claude-sonnet-5",
  "tokensInput": 216,
  "tokensOutput": 14
}`;
