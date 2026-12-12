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

/** The homepage only needs public card data. Read the recent articles once. */
export function getHomeArticles() {
  return cache.wrap("home:public-articles", 45, async () => {
    const recent = await getPublishedBlogsLiteHybrid(40);
    const latest = recent.slice(0, 10);
    const trending = latest.filter((blog) => blog.trending);
    const picks = recent.filter((blog) => blog.editorPick);

    return {
      trending: (trending.length >= 5 ? trending : latest).slice(0, 5),
      editorPicks: (picks.length >= 4 ? picks : recent).slice(0, 3),
    };
  });
}
