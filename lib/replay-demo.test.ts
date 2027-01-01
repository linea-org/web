import { describe, expect, it } from "vitest";
import { getProduct } from "./product";
import { DEMO_PROMPTS, DEMO_RUN_ID, DEMO_STEPS, FAILED_STEP_ID, FIXED_REPLY, ORIGINAL_REPLY } from "./replay-demo";

describe("the replay demo", () => {
  it("replays the same step and input as the example on /replay", () => {
    const example = JSON.parse(getProduct("replay").example.code);
    const failed = DEMO_STEPS.find((step) => step.status === "failed");

    expect(failed?.id).toBe(FAILED_STEP_ID);
    expect({ runId: DEMO_RUN_ID, step: failed!.id, input: JSON.parse(failed!.input!) }).toEqual(example);
  });

  it("repeats the bad reply with the original prompt and fixes it with the other", () => {
    expect(DEMO_PROMPTS.map(({ id, reply }) => [id, reply])).toEqual([
      ["original", ORIGINAL_REPLY],
      ["saved_facts", FIXED_REPLY],
    ]);
  });
});
