import { describe, expect, it } from "vitest";
import { APPROVED, FIRST, PULL_REQUEST, RECALLED, RECOVERED, REPLAYED, RIGHT_REVIEW, RULE, SAVED, TAKEN_OVER, WAITING, WRONG_REVIEW, stillRunning } from "@/components/scene/runs";
import { FIXED_PROMPT, OTHER_RUNS, PARTS, PROMPT, STORY_MS, sceneAt } from "@/components/scene/story";

const moments = Array.from({ length: Math.floor(STORY_MS / 50) }, (_, i) => sceneAt(i * 50));
const titles = (bars: readonly { step: { title: string } }[]) => bars.map(({ step }) => step.title);

describe("the first screen's story", () => {
  it("edits and replays only once the run has finished", () => {
    const replaying = moments.filter(({ view }) => view.editor || view.awaiting || view.replayed);
    expect(replaying.length).toBeGreaterThan(0);
    for (const { view } of replaying) expect(view).toMatchObject({ status: "Succeeded", settled: true });
  });

  it("does not post again when it replays", () => {
    expect(titles(REPLAYED.bars).filter((title) => title === "Post comment")).toHaveLength(1);
    expect(REPLAYED.bars.find(({ step }) => step.id === "post")?.step.input.text).toBe(WRONG_REVIEW);
  });

  it("types the corrected prompt before it replays", () => {
    expect(moments.find(({ view }) => view.editor)?.view.editor?.words).toBe(PROMPT);
    expect(moments.find(({ view }) => view.editor?.sending)?.view.editor?.words).toBe(FIXED_PROMPT);
  });

  it("names the line that deletes the table", () => {
    expect(PULL_REQUEST.lines[1]).toBe("DROP TABLE customers;");
    expect(RIGHT_REVIEW).toContain("Line 2");
  });

  it("has one notification, after the answer and before the replay", () => {
    const shown = moments.filter((scene) => scene.notice);
    expect(shown.length).toBeGreaterThan(0);
    for (const { answer, view } of shown) expect([answer, view.awaiting, view.replayed]).toEqual([true, false, false]);
  });

  it("opens the run on the phone only after it has ended, and drops it from the active list after", () => {
    for (const { phone, view } of moments) if (phone === "run") expect(view.status).toBe("Succeeded");
    expect(sceneAt(STORY_MS - 600)).toMatchObject({ phone: "list", listed: false });
  });

  it("is as short as a video, and holds its result long enough to read", () => {
    expect(STORY_MS).toBeLessThanOrEqual(15000);
    expect(moments.filter(({ view }) => view.folded?.includes("References")).length * 50).toBeGreaterThan(3000);
    expect(PARTS.map(({ at }) => at)).toEqual([...PARTS.map(({ at }) => at)].sort((a, b) => a - b));
  });

  it("starts each loop with the run under way and nothing said yet", () => {
    expect(sceneAt(0)).toMatchObject({ comment: "none", answer: false, phone: "list", view: { status: "Running", open: null } });
    expect(titles(sceneAt(0).view.bars)).toEqual(["Start", "Load team rules", "Review change"]);
  });
});

describe("the page's runs", () => {
  it("keeps finished steps and starts the interrupted one again after a crash", () => {
    const before = stillRunning(5000).bars;
    expect(titles(RECOVERED.bars)).toEqual(titles(FIRST.bars));
    expect(RECOVERED.bars[1].step).toEqual(before[1].step);
    expect(TAKEN_OVER).toBeGreaterThan(30000);
  });

  it("posts nothing before a person approves", () => {
    expect(titles(WAITING.bars)).not.toContain("Post comment");
    expect(titles(APPROVED.bars)).toEqual(["Start", "Load team rules", "Review change", "Ask before posting", "Post comment"]);
  });

  it("reads back the rule that was saved", () => {
    expect(SAVED.bars[1].step.input.rule).toBe(RULE);
    expect(RECALLED.bars[1].step.output).toEqual({ found: true, value: RULE });
  });

  it("gives a run that waits for a person no duration", () => {
    const paused = OTHER_RUNS.filter((run) => run.status === "Paused");
    expect(paused.length).toBeGreaterThan(0);
    for (const run of paused) expect(run.duration).toBeUndefined();
  });
});
