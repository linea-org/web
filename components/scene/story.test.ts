import { describe, expect, it } from "vitest";
import { FIXED_REPLY, ORIGINAL_REPLY } from "@/lib/replay-demo";
import { CHAPTERS, FIXED_PROMPT, OTHER_RUNS, PROMPT, STORY_MS, configWith, sceneAt, settle, simulateReply } from "@/components/scene/story";

const everyMoment = Array.from({ length: Math.floor(STORY_MS / 50) }, (_, i) => sceneAt(i * 50));

describe("the first screen's story", () => {
  it("replays only once the run has finished, and never runs Send again", () => {
    for (const story of everyMoment.filter((s) => s.editing || s.replay !== "idle")) {
      expect(story.steps).toEqual({ start: "done", facts: "done", draft: "done", send: "done" });
    }
  });

  it("announces only the customer's answer, and is gone before anything is replayed", () => {
    for (const story of everyMoment.filter((s) => s.notice)) expect(story).toMatchObject({ followUp: true, replay: "idle", selected: false });
  });

  it("gives a run that waits for a person no duration and no row for the step it waits on", () => {
    const paused = OTHER_RUNS.filter((run) => run.status === "Paused");
    expect(paused.length).toBeGreaterThan(0);
    for (const run of paused) {
      expect(run.duration).toBeUndefined();
      expect(run.steps.every((step) => step.status === "Succeeded")).toBe(true);
    }
  });

  it("types the corrected prompt before it replays", () => {
    expect(sceneAt(CHAPTERS[2].at).config).toBe(configWith(PROMPT));
    expect(everyMoment.find((s) => s.replay === "sending")?.config).toBe(configWith(FIXED_PROMPT));
  });

  it("starts each loop where the last one can leave it", () => {
    expect(sceneAt(0)).toMatchObject({ asked: false, open: null, replay: "idle", config: configWith(PROMPT), phone: "list" });
    expect(sceneAt(STORY_MS - 1)).toMatchObject({ ending: true, lens: "screen" });
  });

  it("opens the run on the phone only after it has ended, and drops it from the active list after", () => {
    for (const story of everyMoment.filter((s) => s.phone === "run")) expect(story.steps.send).toBe("done");
    expect(sceneAt(CHAPTERS[3].still)).toMatchObject({ phone: "list", listed: false });
  });

  it("is as short as a video, shows something at once, and holds its result long enough to read", () => {
    expect(STORY_MS).toBeLessThanOrEqual(15000);
    expect(sceneAt(700).steps.start).toBe("done");
    const held = everyMoment.filter((s) => s.replay === "done" && s.folded && !s.ending).length * 50;
    expect(held).toBeGreaterThan(3000);
  });

  it("hands over a finished run", () => {
    expect(settle(sceneAt(0)).steps.send).toBe("done");
    expect(settle(sceneAt(CHAPTERS[3].still)).replay).toBe("done");
  });

  it("gives the good reply only to a prompt that points at the facts", () => {
    expect(simulateReply(configWith(FIXED_PROMPT))).toBe(FIXED_REPLY);
    expect(simulateReply(configWith(PROMPT))).toBe(ORIGINAL_REPLY);
  });
});
