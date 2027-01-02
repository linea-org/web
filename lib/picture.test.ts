import { expect, it } from "vitest";
import { pictureAt, pictureSet } from "./picture";

const post = "https://cdn.sanity.io/images/a/b/c.png";

it("asks the blog's library for a smaller picture and leaves other addresses alone", () => {
  expect(pictureAt(post, 400)).toBe(`${post}?w=400&fit=max&auto=format&q=75`);
  expect(pictureAt(`${post}?rect=0,0,1,1`, 400)).toBe(`${post}?rect=0,0,1,1`);
  expect(pictureAt("/linea/console.png", 400)).toBe("/linea/console.png");
});

it("lists the sizes only for a picture of the library", () => {
  expect(pictureSet("/linea/console.png")).toBeNull();
  expect(pictureSet(post)!.srcSet).toContain(`${post}?w=480&fit=max&auto=format&q=75 480w`);
});
