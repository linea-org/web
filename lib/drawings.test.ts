import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { drawingsFor } from "./drawings";

const post = (slug: string, ...tags: string[]) => ({ slug, tags });

describe("drawingsFor", () => {
  it("knows a new post by its address, then by its topics", () => {
    expect(drawingsFor([post("how-approvals-work", "Runtime")])).toEqual(["approvals"]);
    expect(drawingsFor([post("something-new", "Memory")])).toEqual(["memory"]);
    expect(drawingsFor([post("something-new")])).toEqual(["runtime"]);
  });

  it("does not repeat a drawing next to itself when another one suits", () => {
    expect(drawingsFor([post("memory-one", "Memory"), post("memory-two", "Memory", "Runtime")])).toEqual(["memory", "runtime"]);
    expect(drawingsFor([post("a-note", "Runtime", "Ops")], ["runtime"])).toEqual(["recovery"]);
  });

  it("only names drawings that exist", () => {
    const all = ["x-vs-y", "consensys", "replay", "builder", "sdk", "crash", "approvals", "memory", "note", "ai-agent-replay-debugging-tools-compared", "linea-labs-vs-n8n-zapier-agent-runtime", "which-linea-client-and-which-key", "memory-namespaces-and-expiry", "linea-labs-vs-langgraph-agent-runtime", "every-execution-is-pinned-to-a-version", "the-half-frameworks-do-not-ship", "sandbox-the-code-node", "triggers-are-not-the-product"];
    for (const slug of all) {
      const [drawing] = drawingsFor([post(slug)]);
      expect(existsSync(`public/linea/drawings/${drawing}.svg`), drawing).toBe(true);
    }
  });
});
