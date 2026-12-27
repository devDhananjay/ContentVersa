import { cache } from "react";
import type { BlogStatus, User, Profile, Category, Blog as DbBlog, Prisma } from "@prisma/client";
import { prisma, isDatabaseConfigured, safeDbQuery } from "@/lib/prisma";
import { PLATFORM_OWNER_EMAIL } from "@/lib/owner";
import type { Author, Blog } from "@/lib/data/blogs";
import { resolveBlogCoverImage } from "@/lib/upload";
import { BLOGS, getBlogBySlug as getMockBlogBySlug } from "@/lib/data/blogs";
import { MIN_INDEXABLE_READING_MINUTES } from "@/lib/seo/crawl-policy";
import { MERGE_BLOG_SLUGS } from "@/lib/seo/content-redirects";
import { getNewsBriefingCover } from "@/lib/seo/news-editorial-cover";

/** Public listings / homepage — hide thin, syndicated, nightly AI, and merged twins. */
export const publicListingBlogWhere: Prisma.BlogWhereInput = {
  status: "PUBLISHED",
  author: { banned: false },
  readingTime: { gte: MIN_INDEXABLE_READING_MINUTES },
  slug: { notIn: MERGE_BLOG_SLUGS },
  OR: [{ metaKeywords: null }, { metaKeywords: { not: { contains: "ai-daily" } } }],
  NOT: [
    { slug: { startsWith: "discover-" } },
    { slug: { contains: "-daily-" } },
  ],
};

type BlogWithRelations = DbBlog & {
  author: User & { profile: Profile | null; _count?: { blogs?: number; followers?: number } };
  category: Category | null;
  tags?: Array<{ tag: { name: string; slug: string } }>;
};

function mapBlogTags(
  tags?: Array<{ tag: { name: string; slug: string } }>
): string[] {
  if (!tags?.length) return [];
  return tags
    .map((t) => t.tag.name?.trim() || t.tag.slug?.trim() || "")
    .filter(Boolean);
}

export function mapUserToAuthor(
  user: User & { profile?: Profile | null },
  blogCount = 0,
  followers = 0
): Author {
  return {
    id: user.id,
    name: user.name || user.username,
    username: user.username,
    avatar:
      user.image ||
      `https://api.dicebear.com/8.x/notionists/svg?seed=${encodeURIComponent(user.username)}`,
    bio: user.profile?.bio || "",
    verified:
      user.profile?.isVerified ||
      user.role === "VERIFIED_CREATOR" ||
      user.role === "ADMIN" ||
      user.role === "SUPER_ADMIN",
    followers,
    blogs: blogCount,
  };
}

export function mapDbBlogToBlog(blog: BlogWithRelations): Blog {
  const author = mapUserToAuthor(
    blog.author,
    blog.author._count?.blogs ?? 0,
    blog.author._count?.followers ?? 0,
  );
  return {
    id: blog.id,
    slug: blog.slug,
    title: blog.title,
    excerpt: blog.excerpt || "",
    content: blog.content,
    coverImage: getNewsBriefingCover({ ...blog, category: blog.category?.slug }) ?? resolveBlogCoverImage(
      blog.coverImage || blog.category?.banner
    ),
    readingTime: blog.readingTime,
    views: blog.views,
    likes: blog.likesCount,
    comments: blog.commentsCount,
    category: blog.category?.slug || "technology",
    tags: mapBlogTags(blog.tags),
    publishedAt:
      blog.publishedAt?.toISOString() || blog.createdAt.toISOString(),
    updatedAt: blog.updatedAt?.toISOString(),
    author,
    featured: blog.isFeatured,
    editorPick: blog.isEditorPick,
    premium: blog.isPremium,
    trending: blog.views > 50_000,
    metaTitle: blog.metaTitle,
    metaDescription: blog.metaDescription,
    metaKeywords: blog.metaKeywords,
    canonicalUrl: blog.canonicalUrl,
    adEligible: blog.adEligible,
  };
}

/** Lite row for lists / recommendations — no heavy `content` field */
type BlogLiteRow = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  coverImage: string | null;
  metaKeywords: string | null;
  readingTime: number;
  views: number;
  likesCount: number;
  commentsCount: number;
  publishedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
  isFeatured: boolean;
  isEditorPick: boolean;
  isPremium: boolean;
  author: User & { profile: Profile | null };
  category: Category | null;
  tags?: Array<{ tag: { name: string; slug: string } }>;
};

function mapLiteToBlog(row: BlogLiteRow): Blog {
  const author = mapUserToAuthor(row.author);
  return {
    id: row.id,
    slug: row.slug,
    title: row.title,
    excerpt: row.excerpt || "",
    content: "",
    coverImage: getNewsBriefingCover({ ...row, category: row.category?.slug }) ?? resolveBlogCoverImage(
      row.coverImage || row.category?.banner
    ),
    readingTime: row.readingTime,
    views: row.views,
    likes: row.likesCount,
    comments: row.commentsCount,
    category: row.category?.slug || "technology",
    tags: mapBlogTags(row.tags),
    publishedAt:
      row.publishedAt?.toISOString() || row.createdAt.toISOString(),
    updatedAt: row.updatedAt?.toISOString(),
    author,
    featured: row.isFeatured,
    editorPick: row.isEditorPick,
    premium: row.isPremium,
    trending: row.views > 50_000,
  };
}

const blogInclude = {
  author: {
    include: {
      profile: true,
      _count: { select: { blogs: { where: { status: "PUBLISHED" } }, followers: true } },
    },
  },
  category: true,
  tags: { include: { tag: true } },
} as const;

const blogLiteSelect = {
  id: true,
  slug: true,
  title: true,
  excerpt: true,
  coverImage: true,
  metaKeywords: true,
  readingTime: true,
  views: true,
  likesCount: true,
  commentsCount: true,
  publishedAt: true,
  createdAt: true,
  updatedAt: true,
  isFeatured: true,
  isEditorPick: true,
  isPremium: true,
  author: { include: { profile: true } },
  category: true,
  tags: { include: { tag: { select: { name: true, slug: true } } } },
} as const;

export async function getOwnerUser() {
  if (!isDatabaseConfigured()) return null;
  return safeDbQuery(null, () =>
    prisma.user.findUnique({
      where: { email: PLATFORM_OWNER_EMAIL },
      include: { profile: true },
    })
  );
}

export async function getPublishedBlogsFromDb(limit?: number) {
  if (!isDatabaseConfigured()) return null;
  return safeDbQuery(null, async () => {
    const rows = await prisma.blog.findMany({
      where: publicListingBlogWhere,
      include: blogInclude,
      orderBy: { publishedAt: "desc" },
      take: limit,
    });
    return rows.map(mapDbBlogToBlog);
  }, "blogs");
}

/** Fast list fetch without article body */
export async function getPublishedBlogsLiteFromDb(limit?: number) {
  if (!isDatabaseConfigured()) return null;
  return safeDbQuery(null, async () => {
    const rows = await prisma.blog.findMany({
      where: publicListingBlogWhere,
      select: blogLiteSelect,
      orderBy: { publishedAt: "desc" },
      ...(typeof limit === "number" ? { take: limit } : {}),
    });
    return rows.map(mapLiteToBlog);
  }, "blogs");
}

export async function getBlogBySlugFromDb(slug: string) {
  if (!isDatabaseConfigured()) return null;
  return safeDbQuery(null, async () => {
    const row = await prisma.blog.findUnique({
      where: { slug },
      include: blogInclude,
    });
    if (!row || row.status !== "PUBLISHED") return null;
    return mapDbBlogToBlog(row);
  }, "blogs");
}

/** Published for everyone; author can also open DRAFT / PENDING / REJECTED previews. */
export const getBlogBySlugForViewer = cache(async (
  slug: string,
  viewerUserId?: string | null
): Promise<(Blog & { status: BlogStatus }) | null> => {
  if (!isDatabaseConfigured()) {
    const mock = getMockBlogBySlug(slug);
    return mock ? { ...mock, status: "PUBLISHED" as BlogStatus } : null;
  }
  return safeDbQuery(null, async () => {
    const row = await prisma.blog.findUnique({
      where: { slug },
      include: blogInclude,
    });
    if (!row) return null;
    if (row.status === "PUBLISHED") {
      return { ...mapDbBlogToBlog(row), status: row.status };
    }
    /** Public 301 for merged/archived URLs that still have a canonical keeper. */
    if (row.status === "ARCHIVED" && row.canonicalUrl?.trim()) {
      return { ...mapDbBlogToBlog(row), status: row.status };
    }
    if (viewerUserId && row.authorId === viewerUserId) {
      return { ...mapDbBlogToBlog(row), status: row.status };
    }
    return null;
  }, "blogs");
});

export const getBlogBySlugHybrid = cache(async (slug: string) => {
  const fromDb = await getBlogBySlugFromDb(slug);
  if (fromDb) return fromDb;
  return getMockBlogBySlug(slug) ?? null;
});

/** DB posts first, then mock posts not yet synced (same slugs as the public site). */
export async function getPublishedBlogsHybrid(limit?: number) {
  if (!isDatabaseConfigured()) {
    const mock = [...BLOGS].sort(
      (a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt)
    );
    return limit ? mock.slice(0, limit) : mock;
  }

  const fromDb = (await getPublishedBlogsFromDb()) ?? [];
  const dbSlugs = new Set(fromDb.map((b) => b.slug));
  const mockExtra = BLOGS.filter((b) => !dbSlugs.has(b.slug));
  const merged = [...fromDb, ...mockExtra].sort(
    (a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt)
  );
  return limit ? merged.slice(0, limit) : merged;
}

/** Lite list for Explore / category grids — never loads article bodies. */
export async function getPublishedBlogsLiteHybrid(limit?: number) {
  if (!isDatabaseConfigured()) {
    const mock = [...BLOGS].sort(
      (a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt)
    );
    const sliced = limit ? mock.slice(0, limit) : mock;
    return sliced.map((b) => ({ ...b, content: "" }));
  }

  const fromDb = (await getPublishedBlogsLiteFromDb(limit)) ?? [];
  const dbSlugs = new Set(fromDb.map((b) => b.slug));
  const mockExtra = BLOGS.filter((b) => !dbSlugs.has(b.slug)).map((b) => ({
    ...b,
    content: "",
  }));
  const merged = [...fromDb, ...mockExtra].sort(
    (a, b) => +new Date(b.publishedAt) - +new Date(a.publishedAt)
  );
  return limit ? merged.slice(0, limit) : merged;
}

export const getCategoryListingBlogs = cache((limit = 48) =>
  getPublishedBlogsLiteHybrid(Math.max(limit * 3, 120))
);

export async function getBlogsByCategoryHybrid(categorySlug: string, limit = 48): Promise<Blog[]> {
  if (!isDatabaseConfigured()) {
    const all = await getPublishedBlogsLiteHybrid(Math.max(limit * 3, 120));
    return all.filter((b) => b.category === categorySlug).slice(0, limit);
  }
  const rows = await safeDbQuery<BlogLiteRow[]>(
    [],
    () =>
      prisma.blog.findMany({
        where: {
          status: "PUBLISHED",
          category: { slug: categorySlug },
        },
        select: blogLiteSelect,
        orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
        take: limit,
      }),
    "blogs-by-category"
  );
  if (rows.length > 0) return rows.map(mapLiteToBlog);
  return [];
}

export async function getBlogsByAuthorId(authorId: string) {
  if (!isDatabaseConfigured()) return [];
  const rows = await prisma.blog.findMany({
    where: { authorId },
    include: blogInclude,
    orderBy: { updatedAt: "desc" },
  });
  return rows.map(mapDbBlogToBlog);
}

export async function getBlogsByAuthorIdWithStatus(authorId: string) {
  if (!isDatabaseConfigured()) return [];
  return prisma.blog.findMany({
    where: { authorId },
    include: blogInclude,
    orderBy: { updatedAt: "desc" },
  });
}

export async function getTrendingHybrid(limit = 6) {
  const all = await getPublishedBlogsLiteHybrid(limit * 2);
  const trending = all.filter((b) => b.trending);
  if (trending.length >= limit) return trending.slice(0, limit);
  return all.slice(0, limit);
}

export const PROFILE_POSTS_PER_PAGE = 24;

export const getBlogsForProfile = cache(async (username: string, page: number) => {
  if (!isDatabaseConfigured()) return null;
  const user = await prisma.user.findUnique({
    where: { username, banned: false },
    include: {
      profile: true,
      _count: { select: { followers: true } },
    },
  });
  if (!user) return null;

  const where = { status: "PUBLISHED", authorId: user.id } satisfies Prisma.BlogWhereInput;
  const stats = await prisma.blog.aggregate({ where, _count: { _all: true }, _sum: { views: true } });
  const total = stats._count._all;
  const skip = (page - 1) * PROFILE_POSTS_PER_PAGE;
  const rows = skip < total
    ? await prisma.blog.findMany({
        where,
        select: blogLiteSelect,
        orderBy: [{ publishedAt: "desc" }, { id: "desc" }],
        skip,
        take: PROFILE_POSTS_PER_PAGE,
      })
    : [];

  return {
    user: mapUserToAuthor(user, total, user._count.followers),
    userId: user.id,
    blogs: rows.map(mapLiteToBlog),
    total,
    totalViews: stats._sum.views ?? 0,
  };
});

export type DashboardBlogRow = Blog & {
  status: BlogStatus;
  scheduledFor: string | null;
};

export function mapDbBlogToDashboardRow(
  blog: BlogWithRelations & { status: BlogStatus; scheduledFor?: Date | null }
): DashboardBlogRow {
  return {
    ...mapDbBlogToBlog(blog),
    status: blog.status,
    scheduledFor: blog.scheduledFor?.toISOString() ?? null,
  };
}

export async function getFeaturedHybrid(limit = 3) {
  const all = await getPublishedBlogsLiteHybrid(40);
  const featured = all.filter((b) => b.featured);
  return featured.length >= limit ? featured.slice(0, limit) : all.slice(0, limit);
}

export async function getEditorPicksHybrid(limit = 4) {
  const all = await getPublishedBlogsLiteHybrid(40);
  const picks = all.filter((b) => b.editorPick);
  return picks.length >= limit ? picks.slice(0, limit) : all.slice(0, limit);
}

export async function getLatestHybrid(limit = 8) {
  return getPublishedBlogsLiteHybrid(limit);
}

export async function getCategoriesWithCountsHybrid() {
  const { CATEGORIES } = await import("@/lib/data/categories");
  if (!isDatabaseConfigured()) {
    return CATEGORIES.map((c) => ({
      ...c,
      blogCount: BLOGS.filter((b) => b.category === c.slug).length,
    }));
  }

  type CategoryRow = Awaited<
    ReturnType<
      typeof prisma.category.findMany<{
        include: { _count: { select: { blogs: { where: { status: "PUBLISHED" } } } } };
      }>
    >
  >[number];

  const rows = await safeDbQuery([] as CategoryRow[], () =>
    prisma.category.findMany({
      include: {
        _count: { select: { blogs: { where: { status: "PUBLISHED" } } } },
      },
      orderBy: { order: "asc" },
    }),
    "categories"
  );

  if (rows.length === 0) {
    return CATEGORIES.map((c) => ({
      ...c,
      blogCount: BLOGS.filter((b) => b.category === c.slug).length,
    }));
  }

  const countBySlug = new Map(rows.map((r) => [r.slug, r._count.blogs]));

  return CATEGORIES.map((c) => ({
    ...c,
    blogCount: countBySlug.get(c.slug) ?? 0,
  })).filter((c) => c.blogCount > 0 || rows.some((r) => r.slug === c.slug));
}

export async function getFeaturedCreatorsHybrid(limit = 6) {
  const { getFeaturedAuthors } = await import("@/lib/data/blogs");

  if (!isDatabaseConfigured()) return getFeaturedAuthors(limit);

  type FeaturedCreatorRow = Awaited<
    ReturnType<
      typeof prisma.user.findMany<{
        include: {
          profile: true;
          _count: { select: { blogs: { where: { status: "PUBLISHED" } } } };
        };
      }>
    >
  >[number];

  const users = await safeDbQuery([] as FeaturedCreatorRow[], () =>
    prisma.user.findMany({
      where: {
        banned: false,
        blogs: { some: { status: "PUBLISHED" } },
      },
      include: {
        profile: true,
        _count: { select: { blogs: { where: { status: "PUBLISHED" } } } },
      },
      orderBy: { createdAt: "asc" },
      take: limit,
    }),
    "creators"
  );

  if (users.length === 0) {
    const owner = await getOwnerUser();
    if (owner) {
      const count = await safeDbQuery(0, () =>
        prisma.blog.count({
          where: { authorId: owner.id, status: "PUBLISHED" },
        })
      );
      return [mapUserToAuthor(owner, count)];
    }
    return getFeaturedAuthors(limit);
  }

  return users
    .sort((a, b) => b._count.blogs - a._count.blogs)
    .slice(0, limit)
    .map((u) => mapUserToAuthor(u, u._count.blogs));
}

import { getPlatformStats } from "@/lib/data/platform-stats";

/** @deprecated Use getPlatformStats from lib/data/platform-stats */
export async function getPlatformStatsHybrid() {
  return getPlatformStats();
}
