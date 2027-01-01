export type CardSize = "full" | "wide" | "narrow";

/**
 * How wide each card of a grid is, so that every row is full whatever the number of cards. A row is four parts: a wide
 * card takes two and a narrow one takes one. The wide card changes sides from row to row.
 */
export function cardSizes(count: number): CardSize[] {
  if (count <= 0) return [];
  if (count === 1) return ["full"];
  if (count === 4) return ["wide", "wide", "wide", "wide"];

  const left = count % 3;
  // One card over would be alone in the last row, so it shares a row of four with the three before it.
  const rows = left === 1 ? (count - 4) / 3 : (count - left) / 3;
  const sizes = Array.from({ length: rows }, (_, row): CardSize[] => (row % 2 === 0 ? ["wide", "narrow", "narrow"] : ["narrow", "narrow", "wide"])).flat();
  if (left === 1) sizes.push("narrow", "narrow", "narrow", "narrow");
  if (left === 2) sizes.push("wide", "wide");
  return sizes;
}
