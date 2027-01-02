/** A picture from the blog's library at the width it is needed: the originals are over a megabyte each. Any other address stays as it is. */
export function pictureAt(src: string, width: number): string {
  if (!src.startsWith("https://cdn.sanity.io/images/") || src.includes("?")) return src;
  return `${src}?w=${width}&fit=max&fm=webp&q=90`;
}
