import { describe, expect, it } from "vitest";
import { contentsOf } from "@/lib/blog-contents";
import type { PostBody } from "@/lib/blog";

const block = (_key: string, style: string, text: string) => ({ _type: "block", _key, style, children: [{ _type: "span", text }] });

describe("contentsOf", () => {
  it("lists the h2 headings in order, each with its own id", () => {
    const body = [
      block("a", "normal", "Intro"),
      block("b", "h2", "What does it do?"),
      block("c", "h3", "A detail"),
      block("d", "h2", "You’re next"),
      block("e", "h2", "What does it do?"),
    ] as unknown as PostBody;
    expect(contentsOf(body)).toEqual([
      { key: "b", id: "what-does-it-do", text: "What does it do?" },
      { key: "d", id: "youre-next", text: "You’re next" },
      { key: "e", id: "what-does-it-do-2", text: "What does it do?" },
    ]);
  });

  it("is empty for a post without headings", () => {
    expect(contentsOf([block("a", "normal", "Only text")] as unknown as PostBody)).toEqual([]);
  });
});
