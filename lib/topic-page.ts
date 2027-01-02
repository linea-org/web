import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { listPosts } from "@/lib/blog";
import { BLOG, pageHref, topicPage } from "@/lib/blog-pages";
import { pageMeta } from "@/lib/seo";

/** A page of one topic. An address that names no topic or no page is not found. */
export async function readTopic(slug: string, page: number | null) {
  const posts = await listPosts();
  const found = page === null ? null : topicPage(posts, slug, page);
  if (page === null || !found) notFound();
  return { posts, page, title: page === 1 ? found.topic.name : `${found.topic.name}, page ${page}`, ...found };
}

/** A topic only sorts posts that the blog's own pages list already, so search leaves it out and follows its links. */
export async function topicMeta(slug: string, page: number | null): Promise<Metadata> {
  const { title, topic } = await readTopic(slug, page);
  return pageMeta({
    title: `Blog: ${title}`,
    description: `Posts about ${topic.name} from the Linea Labs team, newest first.`,
    path: pageHref(topic.href, page ?? 1),
    imagePath: BLOG,
    index: false,
  });
}
