import { expect, it } from "vitest";
import { pictureAt } from "./picture";

it("asks the blog's library for a smaller picture and leaves other addresses alone", () => {
  expect(pictureAt("https://cdn.sanity.io/images/a/b/c.png", 400)).toBe("https://cdn.sanity.io/images/a/b/c.png?w=400&fit=max&fm=webp&q=90");
  expect(pictureAt("https://cdn.sanity.io/images/a/b/c.png?rect=0,0,1,1", 400)).toBe("https://cdn.sanity.io/images/a/b/c.png?rect=0,0,1,1");
  expect(pictureAt("/linea/console.png", 400)).toBe("/linea/console.png");
});
