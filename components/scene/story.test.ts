import { describe, expect, it } from "vitest";
import { FIXED_REPLY, ORIGINAL_REPLY } from "@/lib/replay-demo";
import { CHAPTERS, FIXED_PROMPT, PROMPT, STORY_MS, sceneAt, settle, simulateReply } from "@/components/scene/story";

const everyMoment = Array.from({ length: Math.floor(STORY_MS / 50) }, (_, i) => sceneAt(i * 50));

describe("the first screen's story", () => {
  it("replays only once the run has finished, and never runs Send again", () => {
    for (const story of everyMoment.filter((s) => s.editing || s.replay !== "idle")) {
      expect(story.steps).toEqual({ start: "done", facts: "done", draft: "done", send: "done" });
    }
  });

  it("types the corrected prompt before it replays", () => {
    expect(sceneAt(CHAPTERS[2].at).prompt).toBe(PROMPT);
    expect(everyMoment.find((s) => s.replay === "running")?.prompt).toBe(FIXED_PROMPT);
  });

  it("starts each loop where the last one can leave it", () => {
    expect(sceneAt(0)).toMatchObject({ asked: false, open: null, replay: "idle", prompt: PROMPT });
    expect(sceneAt(STORY_MS - 1).open).toBeNull();
  });

  it("hands over a finished run", () => {
    expect(settle(sceneAt(0)).steps.send).toBe("done");
    expect(settle(sceneAt(11000)).replay).toBe("done");
  });

  it("gives the good reply only to a prompt that points at the facts", () => {
    expect(simulateReply(FIXED_PROMPT)).toBe(FIXED_REPLY);
    expect(simulateReply(PROMPT)).toBe(ORIGINAL_REPLY);
  });
});
