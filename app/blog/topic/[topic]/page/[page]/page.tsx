import type { Metadata } from "next";
import { ListPage } from "@/components/blog/list-page";
import { listPosts } from "@/lib/blog";
import { laterPages, pageNumber, topicPage, topicsOf } from "@/lib/blog-pages";
import { readTopic, topicMeta } from "@/lib/topic-page";

type Props = { params: Promise<{ topic: string; page: string }> };

export async function generateStaticParams() {
  const posts = await listPosts();
  return topicsOf(posts).flatMap(({ slug }) => laterPages(topicPage(posts, slug, 1)!.pages).map((page) => ({ topic: slug, page })));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { topic, page } = await params;
  return topicMeta(topic, pageNumber(page));
}

export default async function TopicNumberedPage({ params }: Props) {
  const { topic, page } = await params;
  return <ListPage {...await readTopic(topic, pageNumber(page))} />;
}
