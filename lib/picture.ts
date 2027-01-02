const LIBRARY = "https://cdn.sanity.io/images/";
const WIDTHS = [320, 480, 640, 828, 1080, 1440, 1920];

/** A picture from the blog's library at the width it is needed: the originals are over a megabyte each. Any other address stays as it is. */
export function pictureAt(src: string, width: number): string {
  return src.startsWith(LIBRARY) && !src.includes("?") ? `${src}?w=${width}&fit=max&auto=format&q=75` : src;
}

/** The sizes of a picture that come straight from the blog's library, which keeps them ready, or null for any other picture. */
export function pictureSet(src: string): { src: string; srcSet: string } | null {
  if (pictureAt(src, 1) === src) return null;
  return { src: pictureAt(src, 1080), srcSet: WIDTHS.map((width) => `${pictureAt(src, width)} ${width}w`).join(", ") };
}
