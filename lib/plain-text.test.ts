import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";

// The site's own text uses full stops, commas, colons and brackets. Posts come from Sanity and are not checked here.
it("has no em dashes", () => {
  const files = ["app", "components", "lib", "public"].flatMap((folder) =>
    readdirSync(folder, { recursive: true, encoding: "utf8" })
      .filter((file) => /\.(tsx?|css|svg|json|txt|md|webmanifest)$/.test(file))
      .map((file) => join(folder, file))
      .filter((file) => statSync(file).isFile()),
  );
  const found = files.flatMap((file) =>
    readFileSync(file, "utf8")
      .split("\n")
      .flatMap((line, i) => (/\u2014|&mdash;|&#8212;/.test(line) && !file.endsWith("plain-text.test.ts") ? [`${file}:${i + 1}`] : [])),
  );

  expect(files.length).toBeGreaterThan(50);
  expect(found).toEqual([]);
});
