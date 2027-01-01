import { describe, expect, it } from "vitest";
import { CRASH_TIMELINE, crashSteps, type CrashPhase } from "./home-run";

const states = (phase: CrashPhase) => crashSteps(phase).map((step) => step.state);

describe("the crash scene", () => {
  it("never runs a finished step again", () => {
    for (const phase of ["running", ...CRASH_TIMELINE.map((entry) => entry.phase), "finished"] as const) {
      expect(states(phase).slice(0, 2)).toEqual(["done", "done"]);
    }
  });

  it("starts the interrupted step over, then sends once", () => {
    const draftAndSend = (["running", "crashed", "recovering", "sending", "finished"] as const).map((phase) => states(phase).slice(2));

    expect(draftAndSend).toEqual([
      ["running", "waiting"],
      ["stopped", "waiting"],
      ["rerunning", "waiting"],
      ["recovered", "running"],
      ["recovered", "done"],
    ]);
  });
});
