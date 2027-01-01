/**
 * The scripted run behind the "replay a failed step" demo (components/landing/replay-demo.tsx).
 * Nothing here comes from a real customer and no model is called: every output below is fixed text.
 * The failing step's input is the same example the replay page shows (lib/product.ts).
 *
 * The story stays inside what replay supports: the run has finished, the replayed step is a plain model call
 * (agent, approval, wait, connector and writing HTTP steps cannot be replayed), and nothing after it runs again.
 */

/** The demo's anchor. A link to `#replay-demo` scrolls to the demo and starts it. */
export const REPLAY_DEMO_ID = "replay-demo";

export type DemoStepStatus = "done" | "wrong";

export type DemoStep = {
  id: string;
  kind: string;
  title: string;
  status: DemoStepStatus;
  note: string;
  /** What the step received and returned in the finished run. */
  input: string;
  output: string;
};

const json = (value: unknown) => JSON.stringify(value, null, 2);

const MESSAGE = "Why does my account say past due?";
const FACTS = ["plan is annual", "last invoice failed"];

export const ORIGINAL_REPLY = "Thanks for reaching out. How can we help?";
export const FIXED_REPLY =
  "Your last invoice on the annual plan failed. Here is how to update your payment method.";

export const FAILED_STEP_ID = "draft_reply";

export const DEMO_RUN_ID = "run_4f2a";

export const DEMO_STEPS: readonly DemoStep[] = [
  {
    id: "ticket_received",
    kind: "Webhook",
    title: "Ticket received",
    status: "done",
    note: "A new support ticket started the run.",
    input: json({ customer: "cust_8891", message: MESSAGE }),
    output: json({ thread: "cust_8891" }),
  },
  {
    id: "load_facts",
    kind: "Memory",
    title: "Load customer facts",
    status: "done",
    note: "The step read what earlier runs saved about this customer.",
    input: json({ thread: "cust_8891" }),
    output: json({ facts: FACTS }),
  },
  {
    id: FAILED_STEP_ID,
    kind: "Model",
    title: "Draft reply",
    status: "wrong",
    note: "The reply ignored the failed invoice.",
    // By hand, to keep the facts on one line: on a phone every line pushes the controls further down.
    input: `{
  "thread": "cust_8891",
  "facts": ${JSON.stringify(FACTS).replace(",", ", ")},
  "draft": null
}`,
    output: ORIGINAL_REPLY,
  },
  {
    id: "send_reply",
    kind: "HTTP",
    title: "Send",
    status: "done",
    note: "The reply went out in this run. Replaying the draft does not send it again.",
    input: json({ thread: "cust_8891", reply: ORIGINAL_REPLY }),
    output: json({ sent: true }),
  },
];

export type DemoPromptId = "original" | "saved_facts";

export const DEMO_PROMPTS: readonly {
  id: DemoPromptId;
  label: string;
  prompt: string;
  reply: string;
}[] = [
  { id: "original", label: "Original", prompt: "Reply to the customer.", reply: ORIGINAL_REPLY },
  { id: "saved_facts", label: "Fix", prompt: "Reply using the saved facts.", reply: FIXED_REPLY },
];
