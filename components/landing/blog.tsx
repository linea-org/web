import { PostCards } from "@/components/blog/post-cards";
import { Band } from "@/components/landing/frame";
import { HOME_GROUP_Y } from "@/components/landing/home-card";
import { ArrowLink, HOME_H2 } from "@/components/landing/section";
import { listPosts } from "@/lib/blog";

export async function Blog() {
  const posts = (await listPosts()).slice(0, 3);

  return (
    <Band rule={false} className="lp-defer">
      <section id="blog" className={HOME_GROUP_Y}>
        {/* Heading and link sit on the two outer edges of the cards below. */}
        <div className="flex items-end justify-between gap-4">
          <h2 className={HOME_H2}>From the Linea team</h2>
          <ArrowLink href="/blog" className="-mr-3 -mb-1 shrink-0 text-base!">
            View Blog
          </ArrowLink>
        </div>
        <div className="mt-5">
          <PostCards posts={posts} compact />
        </div>
      </section>
    </Band>
  );
}
