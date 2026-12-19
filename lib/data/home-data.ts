import type { Author } from "@/lib/data/blogs";
import type { CategoryDef } from "@/lib/data/categories";
import { getPublishedBlogsLiteHybrid } from "@/lib/data/blog-db";
import { cache } from "@/lib/redis";

export type CategoryWithCount = CategoryDef & { blogCount: number };

export type CommunityPost = {
  slug: string;
  blogId: string;
  author: Author;
  content: string;
  likes: number;
  comments: number;
  reposts: number;
  userReposted: boolean;
  time: string;
  tag?: string;
};

export type WeeklyTopic = {
  tag: string;
  count: string;
  color: string;
};

/** Read recent public cards once. Selection happens per homepage request. */
export function getHomeArticleCandidates() {
  return cache.wrap("home:article-candidates", 45, () => getPublishedBlogsLiteHybrid(40));
}

export function selectHomeArticles(
  recent: Awaited<ReturnType<typeof getHomeArticleCandidates>>,
  excludedSlugs: ReadonlySet<string>,
) {
  const candidates = [...new Map(recent.filter((blog) => !excludedSlugs.has(blog.slug))
    .map((blog) => [blog.slug, blog])).values()];
  const picked = candidates.filter((blog) => blog.editorPick).slice(0, 3);
  const reserved = new Set(picked.map((blog) => blog.slug));
  const available = candidates.filter((blog) => !reserved.has(blog.slug));
  const trending = [...available.filter((blog) => blog.trending), ...available.filter((blog) => !blog.trending)].slice(0, 5);
  return { trending, editorPicks: picked };
}
