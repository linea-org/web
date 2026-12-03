import { getPost } from "@/lib/blog";
import {
  createContentOgImage,
  createOgImage,
  ogContentType,
  ogSize,
} from "@/lib/og";

export const alt = "Note · Linea Labs";
export const size = ogSize;
export const contentType = ogContentType;

/** A finished card from Sanity, passed through as it is. Null if it cannot be fetched. */
async function finishedCard(url: string): Promise<Response | null> {
  try {
    const source = new URL(url);
    if (source.protocol !== "https:" || source.hostname !== "cdn.sanity.io") {
      return null;
    }

    const response = await fetch(source);
    if (!response.ok || response.headers.get("content-type") !== ogContentType) {
      return null;
    }

    return new Response(await response.arrayBuffer(), {
      headers: { "Content-Type": ogContentType },
    });
  } catch {
    return null;
  }
}

export default async function Image({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPost(slug);
  if (!post) {
    return createOgImage({
      eyebrow: "Note",
      title: "Linea Labs",
      description: "A note from Linea Labs.",
    });
  }

  const { meta } = post;

  // A post can ship its own finished card (PNG). Everything else gets the generated one.
  if (meta.socialImage) {
    const card = await finishedCard(meta.socialImage);
    if (card) {
      return card;
    }
  }

  const content = {
    eyebrow: meta.author,
    title: meta.title,
    description: meta.excerpt,
  };

  return meta.image
    ? createContentOgImage({ ...content, image: meta.image })
    : createOgImage(content);
}
