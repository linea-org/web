export type BlogMeta = {
  slug: string;
  title: string;
  date: string;
  /** When the post was last edited in Sanity; never earlier than `date`. */
  updated: string;
  author: string;
  excerpt: string;
  image: string;
  /** A few pixels of `image`, as a data address, to show until it is there. Empty when unknown. */
  imageBlur: string;
  /** Pixel size of `image`, so the page can reserve its space. Zero when unknown. */
  imageWidth: number;
  imageHeight: number;
  /** Describes the hero image. Empty means decorative. */
  imageAlt: string;
  /** Full <title> when it differs from the headline; empty to use the headline. */
  seoTitle: string;
  /** Finished social card (1200 x 630); empty to generate one. */
  socialImage: string;
  tags: string[];
};

export function formatPostDate(date: string): string {
  const parsed = new Date(`${date}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) {
    return date;
  }

  return parsed.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
