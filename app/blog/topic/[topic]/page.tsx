import type { Metadata } from "next";
import { ListPage } from "@/components/blog/list-page";
import { listPosts } from "@/lib/blog";
import { topicsOf } from "@/lib/blog-pages";
import { readTopic, topicMeta } from "@/lib/topic-page";

type Props = { params: Promise<{ topic: string }> };

export async function generateStaticParams() {
  return topicsOf(await listPosts()).map(({ slug }) => ({ topic: slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return topicMeta((await params).topic, 1);
}

export default async function TopicPage({ params }: Props) {
  return <ListPage {...await readTopic((await params).topic, 1)} />;
}
