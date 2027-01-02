import { describe, expect, it } from "vitest";
import { APPROVED, RECALLED, RULE, SAVED } from "@/components/scene/runs";
import { APPROVAL_MS, APPROVAL_PARTS, CRASH_MS, CRASH_PARTS, MEMORY_MS, MEMORY_PARTS, approvalAt, crashAt, memoryAt } from "@/components/scene/stories";

const every = <T,>(length: number, at: (t: number) => T) => Array.from({ length: Math.floor((length - 400) / 50) }, (_, i) => at(i * 50));
const ids = (bars: readonly { step: { id: string } }[]) => bars.map(({ step }) => step.id);

describe("crash recovery", () => {
  const moments = every(CRASH_MS, crashAt);

  it("never loses a step that has finished", () => {
    let most = 0;
    for (const { bars } of moments) {
      expect(bars.length).toBeGreaterThanOrEqual(most);
      most = Math.max(most, bars.length);
    }
    expect(ids(moments.at(-1)?.bars ?? [])).toEqual(["start", "load", "review", "post"]);
  });

  it("waits before another worker takes over, and says when it did", () => {
    const resumed = moments.findIndex((view) => view.resumed);
    expect(moments[resumed - 1].bars.at(-1)?.step.duration).toMatch(/^1m0\ds$/);
    expect(moments[resumed].status).toBe("Running");
  });

  it("is under way from the first frame, so the trace is never empty", () => {
    expect(ids(crashAt(0).bars)).toEqual(["start", "load", "review"]);
  });
});

describe("approvals", () => {
  const moments = every(APPROVAL_MS, approvalAt);

  it("posts nothing until the person has approved", () => {
    for (const { view, phone } of moments) if (phone.state !== "approved") expect(view.status).toBe("Paused");
    expect(moments.at(-1)?.view).toMatchObject({ status: "Succeeded", bars: APPROVED.bars });
  });

  it("opens the decision from its notification, which is there from the start", () => {
    expect(moments[0].phone).toMatchObject({ open: false, state: "asking" });
    expect(moments.findIndex(({ phone }) => phone.tap === "notice")).toBeLessThan(moments.findIndex(({ phone }) => phone.open));
  });
});

describe("memory", () => {
  const last = memoryAt(MEMORY_MS - 400);

  it("ends on the same rule in both runs", () => {
    expect(last.saved).toMatchObject({ open: SAVED.bars[1].step, mark: { key: "rule", letters: RULE.length } });
    expect(last.recalled).toMatchObject({ open: RECALLED.bars[1].step, mark: { key: "value", letters: RULE.length } });
  });

  it("shows the next review from the first frame, queued until it starts", () => {
    expect(memoryAt(0).recalled).toMatchObject({ status: "Queued", bars: [], open: null });
    for (const { recalled } of every(MEMORY_MS, memoryAt)) expect(recalled.status === "Queued").toBe(recalled.bars.length === 0);
  });

  it("starts the next review only after the rule is saved and shown", () => {
    for (const { saved, recalled } of every(MEMORY_MS, memoryAt)) if (recalled.bars.length) expect(saved.open?.id).toBe("save");
  });
});

it("holds every ending for at least three seconds", () => {
  for (const [at, length] of [[crashAt, CRASH_MS], [approvalAt, APPROVAL_MS], [memoryAt, MEMORY_MS]] as const)
    expect(at(length - 3400)).toEqual(at(length - 400));
  for (const parts of [CRASH_PARTS, APPROVAL_PARTS, MEMORY_PARTS]) expect(parts.map(({ at }) => at)).toEqual(parts.map(({ at }) => at).toSorted((a, b) => a - b));
});
