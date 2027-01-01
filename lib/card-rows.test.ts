import { describe, expect, it } from "vitest";
import { cardSizes } from "./card-rows";

const PARTS = { full: 4, wide: 2, narrow: 1 };

describe("cardSizes", () => {
  it("fills every row for any number of cards", () => {
    for (let count = 1; count <= 40; count++) {
      const sizes = cardSizes(count);
      expect(sizes).toHaveLength(count);
      // Neither a row of four parts on a wide page nor one of two on a tablet may be left with a hole.
      for (const row of [4, 2]) {
        let filled = 0;
        for (const size of sizes) {
          filled += Math.min(PARTS[size], row);
          expect(filled, `${count} cards, rows of ${row}`).toBeLessThanOrEqual(row);
          if (filled === row) filled = 0;
        }
        expect(filled, `${count} cards, rows of ${row}`).toBe(0);
      }
    }
  });

  it("starts with the newest card wide", () => {
    expect(cardSizes(17)[0]).toBe("wide");
    expect(cardSizes(0)).toEqual([]);
  });
});
