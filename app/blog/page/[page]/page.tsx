import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ListPage } from "@/components/blog/list-page";
import { listPosts } from "@/lib/blog";
import { BLOG, blogPage, laterPages, pageHref, pageNumber } from "@/lib/blog-pages";
import { pageMeta } from "@/lib/seo";

type Props = { params: Promise<{ page: string }> };

export async function generateStaticParams() {
  return laterPages(blogPage(await listPosts(), 1)!.pages).map((page) => ({ page }));
}

/** The page the address names. /blog/page/1 never gets here: next.config.ts sends it to /blog. */
async function read({ params }: Props) {
  const posts = await listPosts();
  const page = pageNumber((await params).page);
  const found = page === null ? null : blogPage(posts, page);
  if (page === null || !found) notFound();
  return { posts, page, ...found };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { page, pages } = await read(props);
  return pageMeta({
    title: `Blog, page ${page}`,
    description: `Page ${page} of ${pages} of the Linea Labs blog: earlier notes on running AI agents in production, from checkpoints and replay to memory and approvals.`,
    path: pageHref(BLOG, page),
    imagePath: BLOG,
  });
}

export default async function BlogNumberedPage(props: Props) {
  const { posts, page, pages, list } = await read(props);
  return <ListPage title={`Blog, page ${page}`} posts={posts} list={list} page={page} pages={pages} />;
}
