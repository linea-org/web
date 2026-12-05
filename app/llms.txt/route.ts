import { listPosts } from "@/lib/blog";
import { llmsTxt } from "@/lib/llms";

/** Posts come from Sanity, so refresh the file hourly instead of rebuilding it per request. */
export const revalidate = 3600;

export async function GET() {
  const posts = await listPosts();

  return new Response(llmsTxt(posts), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
