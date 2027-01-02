import type { Metadata } from "next";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import { TWITTER_HANDLE } from "@/lib/socials";

const OG_SIZE = { width: 1200, height: 630 };

function absoluteUrl(path: string): string {
  return new URL(path, SITE_URL).toString();
}

export function ogImageUrl(path: string): string {
  const suffix =
    path === "/" ? "/opengraph-image" : `${path.replace(/\/$/, "")}/opengraph-image`;
  return absoluteUrl(suffix);
}

export function socialTitle(title: string): string {
  return title.includes(SITE_NAME) ? title : `${title} · ${SITE_NAME}`;
}

export function pageMeta({
  title,
  fullTitle,
  description,
  path,
  imagePath = path,
  type = "website",
  index = true,
}: {
  /** Short page name. The root layout's template adds " · Linea". */
  title: string;
  /**
   * Complete <title>, used as written instead of `title` plus the template. For pages whose
   * title should read "<what the page is> | Linea Labs" at 50 to 60 characters.
   */
  fullTitle?: string;
  description: string;
  path: string;
  /** The page whose share image to use, when this one has none of its own. */
  imagePath?: string;
  type?: "website" | "article";
  index?: boolean;
}): Metadata {
  const url = absoluteUrl(path);
  const image = ogImageUrl(imagePath);
  const shareTitle = socialTitle(fullTitle ?? title);

  return {
    title: fullTitle ? { absolute: fullTitle } : title,
    description,
    // A page kept out of search names no other address: the two would contradict each other.
    alternates: { canonical: index ? url : null },
    robots: index
      ? {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        }
      : { index: false, follow: true },
    openGraph: {
      title: shareTitle,
      description,
      url,
      siteName: SITE_NAME,
      locale: "en_US",
      type,
      images: [
        {
          url: image,
          width: OG_SIZE.width,
          height: OG_SIZE.height,
          alt: shareTitle,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      site: TWITTER_HANDLE,
      creator: TWITTER_HANDLE,
      title: shareTitle,
      description,
      images: [image],
    },
  };
}
