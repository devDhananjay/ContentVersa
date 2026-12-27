import { BIODATA_PATH, RESUME_MAKER_PATH } from "@/lib/tools/document-builders";
import type { MetadataRoute } from "next";
import { BlogStatus } from "@prisma/client";
import { BLOGS } from "@/lib/data/blogs";
import { getCategoryListingBlogs } from "@/lib/data/blog-db";
import { CATEGORIES, categoryPageHref } from "@/lib/data/categories";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import { blogCanonicalUrl, canonicalPageUrl } from "@/lib/seo";
import { listPrefixSettings, type RedirectRule } from "@/lib/admin/expansion-store";
import { stripLocalePrefix, withLocalePrefix, type AppLocale } from "@/lib/i18n/config";
import {
  isIndexableArticle,
  isIndexableProfile,
  isIndexableTool,
  isToiNewsBriefing,
  MIN_INDEXABLE_READING_MINUTES,
  MIN_NEWS_INDEXABLE_READING_MINUTES,
} from "@/lib/seo/crawl-policy";
import { getToolBySlug, TOOL_REGISTRY, TOOLS_HUB_PATH } from "@/lib/tools/registry";
import { DOCVERSE_PATH, docverseTools } from "@/lib/tools/docverse";
import { DOCVERSE_SEO } from "@/lib/tools/docverse-seo";
import { TIMED_TOOL_HINDI } from "@/lib/tools/timed-tool-seo";
import { HINDI_LEGACY_TOOL_SLUGS } from "@/lib/tools/hindi-legacy-tools";
import { allFinanceToolsMeta, FINANCE_TOOLS_PATH } from "@/lib/tools/finance-tools";
import { allBusinessToolsMeta, BUSINESS_TOOLS_PATH } from "@/lib/tools/business-tools";
import { allEducationToolsMeta, ATTENDANCE_PATH, EDUCATION_TOOLS_PATH } from "@/lib/tools/education-tools";
import { allIndiaToolsMeta, INDIA_TOOLS_PATH } from "@/lib/tools/india-tools";
import { allJobToolsMeta, JOB_TOOLS_PATH } from "@/lib/tools/job-tools";
import { developerTools, DEV_TOOLS_PATH } from "@/lib/tools/developer-tools";
import { seoTools, SEO_TOOLS_PATH } from "@/lib/tools/seo-tools";
import { allLifestyleToolsMeta, LIFESTYLE_TOOLS_PATH } from "@/lib/tools/lifestyle-tools";
import { allGoldToolsMeta, GOLD_TOOLS_PATH } from "@/lib/tools/gold-tools";
import { TEXTVERSE_PATH, textverseTools } from "@/lib/tools/textverse";
import { socialTools, SOCIAL_TOOLS_PATH } from "@/lib/tools/social-tools";
import { mediaTools, MEDIA_TOOLS_PATH } from "@/lib/tools/media-tools";
import { guideSitemapEntries } from "@/lib/guides/registry";
import { getToolFlags, hubAndSlugFromPath, isToolActiveInFlags } from "@/lib/tools/feature-flags";
import { MONEY_TOPIC_SLUGS } from "@/lib/finance/money-topics";
import { isRedirectedPath, isNoindexFinanceTopic } from "@/lib/seo/content-redirects";
import { getCineverseMovieSitemapEntries } from "@/lib/cineverse/sitemap-movies";

type SitemapFreq = MetadataRoute.Sitemap[0]["changeFrequency"];

export async function getSitemapRedirectSources(): Promise<Set<string>> {
  const rows = await listPrefixSettings<Omit<RedirectRule, "id">>("seo.redirect.");
  const sources = new Set<string>();
  for (const { data } of rows) {
    if (!data?.active || !data.source || !data.destination) continue;
    const source = data.source.replace(/\/+$/, "") || "/";
    const destination = data.destination.replace(/\/+$/, "") || "/";
    if (source !== "/" && source !== destination && /^\/(?![\/\\])[^\\\u0000-\u0020\u007f]*$/.test(destination)) {
      sources.add(source);
    }
  }
  return sources;
}

const STATIC_PAGES: Array<{
  path: string;
  changeFrequency: SitemapFreq;
  priority: number;
  lastModified?: string;
}> = [
  { path: "", changeFrequency: "daily", priority: 1 },
  { path: "/blogs", changeFrequency: "hourly", priority: 0.9 },
  { path: "/news", changeFrequency: "hourly", priority: 0.88 },
  { path: "/categories", changeFrequency: "daily", priority: 0.8 },
  { path: "/about", changeFrequency: "monthly", priority: 0.5 },
  { path: "/contact", changeFrequency: "monthly", priority: 0.5 },
  { path: "/advertise", changeFrequency: "monthly", priority: 0.55 },
  { path: "/careers", changeFrequency: "monthly", priority: 0.45 },
  { path: "/press", changeFrequency: "monthly", priority: 0.45 },
  { path: "/press-kit", changeFrequency: "monthly", priority: 0.5 },
  { path: "/policy", changeFrequency: "yearly", priority: 0.35 },
  { path: "/editorial-standards", changeFrequency: "monthly", priority: 0.45 },
  { path: "/privacy", changeFrequency: "yearly", priority: 0.3 },
  { path: "/terms", changeFrequency: "yearly", priority: 0.3 },
  { path: "/cookies", changeFrequency: "yearly", priority: 0.3 },
  { path: "/creator-program", changeFrequency: "monthly", priority: 0.55 },
  { path: "/premium", changeFrequency: "monthly", priority: 0.5 },
  { path: "/site-map", changeFrequency: "monthly", priority: 0.45 },
  // /sports, /trending, /results stay live for users but noindex — out of sitemap (AdSense).
  // /sports/teams + /sports/players are noindex directory hubs — keep out of sitemap.
  { path: "/finance", changeFrequency: "hourly", priority: 0.85 },
  ...MONEY_TOPIC_SLUGS.filter(
    (slug) =>
      !isRedirectedPath(`/finance/${slug}`) && !isNoindexFinanceTopic(slug)
  ).map((slug) => ({
    path: `/finance/${slug}`,
    changeFrequency: "weekly" as SitemapFreq,
    priority: 0.8,
  })),
  { path: "/jobs", changeFrequency: "daily", priority: 0.8 },
  { path: "/cineverse", changeFrequency: "hourly", priority: 0.82 },
  { path: "/goldverse", changeFrequency: "hourly", priority: 0.84 },
  { path: "/gold-rate-today", changeFrequency: "hourly", priority: 0.9 },
  { path: "/silver-rate-today", changeFrequency: "hourly", priority: 0.86 },
  { path: "/today", changeFrequency: "hourly", priority: 0.9 },
  { path: "/sarkari-tracker", changeFrequency: "daily", priority: 0.88 },
  { path: "/moneyverse", changeFrequency: "daily", priority: 0.86 },
  { path: "/huid-verification", changeFrequency: "daily", priority: 0.9 },
  { path: "/tools", changeFrequency: "daily", priority: 0.92 },
  { path: "/tools/all", changeFrequency: "weekly", priority: 0.84 },
  { path: BIODATA_PATH, changeFrequency: "weekly", priority: 0.82 },
  { path: RESUME_MAKER_PATH, changeFrequency: "weekly", priority: 0.82 },
  { path: "/documentverse", changeFrequency: "weekly", priority: 0.9 },
  { path: "/dailyverse", changeFrequency: "daily", priority: 0.9 },
  { path: "/examverse", changeFrequency: "weekly", priority: 0.88 },
  { path: "/languageverse", changeFrequency: "weekly", priority: 0.88 },
  { path: "/salaryverse", changeFrequency: "weekly", priority: 0.88 },
  { path: "/businessverse", changeFrequency: "weekly", priority: 0.88 },
  { path: "/gameverse", changeFrequency: "daily", priority: 0.85 },
  { path: "/yojanaverse", changeFrequency: "weekly", priority: 0.86 },
  { path: "/travelverse", changeFrequency: "weekly", priority: 0.85 },
  { path: "/cyberverse", changeFrequency: "weekly", priority: 0.85 },
  { path: DOCVERSE_PATH, changeFrequency: "weekly", priority: 0.8 },
  ...Object.keys(docverseTools).map((slug) => ({
    path: `${DOCVERSE_PATH}/${slug}`,
    changeFrequency: "monthly" as SitemapFreq,
    priority: 0.75,
  })),
  { path: TEXTVERSE_PATH, changeFrequency: "weekly", priority: 0.8 },
  ...Object.keys(textverseTools).map((slug) => ({
    path: `${TEXTVERSE_PATH}/${slug}`,
    changeFrequency: "monthly" as SitemapFreq,
    priority: 0.75,
  })),
  { path: "/tools/pdf", changeFrequency: "weekly", priority: 0.8 },
  { path: "/tools/image", changeFrequency: "weekly", priority: 0.8 },
  { path: FINANCE_TOOLS_PATH, changeFrequency: "weekly", priority: 0.84 },
  ...allFinanceToolsMeta.map((t) => ({
    path: `${FINANCE_TOOLS_PATH}/${t.slug}`,
    lastModified: t.slug === "rent-vs-buy" ? t.lastUpdated : undefined,
    changeFrequency: "monthly" as SitemapFreq,
    priority: 0.78,
  })),
  { path: BUSINESS_TOOLS_PATH, changeFrequency: "weekly", priority: 0.84 },
  ...allBusinessToolsMeta.map((t) => ({
    path: `${BUSINESS_TOOLS_PATH}/${t.slug}`,
    changeFrequency: "monthly" as SitemapFreq,
    priority: 0.78,
  })),
  { path: EDUCATION_TOOLS_PATH, changeFrequency: "weekly", priority: 0.82 },
  ...allEducationToolsMeta
    .filter((t) => t.slug !== "school-erp-enquiry")
    .map((t) => ({
      path: `${EDUCATION_TOOLS_PATH}/${t.slug}`,
      changeFrequency: "monthly" as SitemapFreq,
      priority: 0.76,
    })),
  { path: INDIA_TOOLS_PATH, changeFrequency: "weekly", priority: 0.82 },
  ...allIndiaToolsMeta.map((t) => ({
    path: `${INDIA_TOOLS_PATH}/${t.slug}`,
    changeFrequency: "monthly" as SitemapFreq,
    priority: 0.76,
  })),
  { path: JOB_TOOLS_PATH, changeFrequency: "weekly", priority: 0.8 },
  ...allJobToolsMeta.map((t) => ({
    path: `${JOB_TOOLS_PATH}/${t.slug}`,
    changeFrequency: "monthly" as SitemapFreq,
    priority: 0.75,
  })),
  { path: DEV_TOOLS_PATH, changeFrequency: "weekly", priority: 0.82 },
  ...developerTools.map((t) => ({
    path: `${DEV_TOOLS_PATH}/${t.slug}`,
    changeFrequency: "monthly" as SitemapFreq,
    priority: 0.76,
  })),
  { path: SEO_TOOLS_PATH, changeFrequency: "weekly", priority: 0.82 },
  ...seoTools.map((t) => ({
    path: `${SEO_TOOLS_PATH}/${t.slug}`,
    changeFrequency: "monthly" as SitemapFreq,
    priority: 0.76,
  })),
  { path: LIFESTYLE_TOOLS_PATH, changeFrequency: "weekly", priority: 0.8 },
  ...allLifestyleToolsMeta.map((t) => ({
    path: `${LIFESTYLE_TOOLS_PATH}/${t.slug}`,
    changeFrequency: "monthly" as SitemapFreq,
    priority: 0.74,
  })),
  { path: GOLD_TOOLS_PATH, changeFrequency: "weekly", priority: 0.8 },
  ...allGoldToolsMeta.map((t) => ({
    path: `${GOLD_TOOLS_PATH}/${t.slug}`,
    changeFrequency: "monthly" as SitemapFreq,
    priority: 0.75,
  })),
  { path: SOCIAL_TOOLS_PATH, changeFrequency: "weekly", priority: 0.8 },
  ...socialTools.map((t) => ({
    path: `${SOCIAL_TOOLS_PATH}/${t.slug}`,
    changeFrequency: "monthly" as SitemapFreq,
    priority: 0.76,
  })),
  { path: MEDIA_TOOLS_PATH, changeFrequency: "weekly", priority: 0.78 },
  ...mediaTools.map((t) => ({
    path: `${MEDIA_TOOLS_PATH}/${t.slug}`,
    changeFrequency: "monthly" as SitemapFreq,
    priority: 0.74,
  })),
  ...guideSitemapEntries(),
  ...TOOL_REGISTRY.filter((t) => isIndexableTool(t.slug)).map((t) => ({
    path: `${TOOLS_HUB_PATH}/${t.slug}`,
    lastModified: t.lastModified,
    changeFrequency: "weekly" as SitemapFreq,
    priority:
      t.slug === "salary-tax-calculator"
        ? 0.9
        : t.slug.startsWith("nearby-")
          ? 0.84
          : 0.87,
  })),
  // Location matrix pages are noindex (thin templates) — keep out of sitemap.
  // /reels is Disallow'd in robots — keep out of sitemap.
  // /ai + MoneyVerse OCR analyzers stay live but unsitemap'd (form-heavy / thin for AdSense).
  { path: "/jobs/govt", changeFrequency: "hourly", priority: 0.78 },
  { path: "/jobs/private", changeFrequency: "daily", priority: 0.72 },
];

/** Hindi UI hubs (dictionary i18n) — safe to sitemap; blog HI only when PUBLISHED. */
const HI_STATIC_HUBS: Array<{
  path: string;
  changeFrequency: SitemapFreq;
  priority: number;
  lastModified?: string;
}> = [
  { path: "/hi", changeFrequency: "daily", priority: 0.95 },
  { path: "/hi/blogs", changeFrequency: "hourly", priority: 0.85 },
  { path: "/hi/news", changeFrequency: "hourly", priority: 0.85 },
  { path: "/hi/categories", changeFrequency: "daily", priority: 0.75 },
  { path: "/hi/guides", changeFrequency: "weekly", priority: 0.85 },
  { path: "/hi/about", changeFrequency: "monthly", priority: 0.45 },
  { path: "/hi/contact", changeFrequency: "monthly", priority: 0.45 },
  { path: "/hi/advertise", changeFrequency: "monthly", priority: 0.45 },
  { path: "/hi/press", changeFrequency: "monthly", priority: 0.4 },
  { path: "/hi/press-kit", changeFrequency: "monthly", priority: 0.45 },
  { path: "/hi/creator-program", changeFrequency: "monthly", priority: 0.48 },
  { path: "/hi/premium", changeFrequency: "monthly", priority: 0.45 },
  { path: "/hi/site-map", changeFrequency: "monthly", priority: 0.4 },
  { path: "/hi/tools", changeFrequency: "daily", priority: 0.88 },
  { path: "/hi/tools/all", changeFrequency: "weekly", priority: 0.8 },
  { path: `/hi${TEXTVERSE_PATH}/voice-to-text`, changeFrequency: "weekly", priority: 0.8 },
  { path: `/hi${ATTENDANCE_PATH}`, changeFrequency: "weekly", priority: 0.8 },
  ...Object.keys(TIMED_TOOL_HINDI).map((path) => ({
    path: `/hi${path}`,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  })),
  ...HINDI_LEGACY_TOOL_SLUGS.map((slug) => ({
    path: `/hi/tools/${slug}`,
    lastModified: getToolBySlug(slug)?.lastModified,
    changeFrequency: "weekly" as const,
    priority: 0.8,
  })),
  ...Object.keys(docverseTools)
    .filter((slug) => DOCVERSE_SEO[slug]?.titleHi && DOCVERSE_SEO[slug]?.descriptionHi)
    .map((slug) => ({
      path: `/hi${DOCVERSE_PATH}/${slug}`,
      changeFrequency: "weekly" as const,
      priority: 0.8,
    })),
  { path: "/hi/documentverse", changeFrequency: "weekly", priority: 0.86 },
  { path: "/hi/dailyverse", changeFrequency: "daily", priority: 0.84 },
  { path: "/hi/examverse", changeFrequency: "weekly", priority: 0.84 },
  { path: "/hi/languageverse", changeFrequency: "weekly", priority: 0.84 },
  { path: "/hi/salaryverse", changeFrequency: "weekly", priority: 0.86 },
  { path: "/hi/businessverse", changeFrequency: "weekly", priority: 0.84 },
  { path: "/hi/gameverse", changeFrequency: "weekly", priority: 0.72 },
  { path: "/hi/yojanaverse", changeFrequency: "weekly", priority: 0.82 },
  { path: "/hi/travelverse", changeFrequency: "weekly", priority: 0.78 },
  { path: "/hi/cyberverse", changeFrequency: "weekly", priority: 0.78 },
  { path: "/hi/jobs", changeFrequency: "daily", priority: 0.75 },
  { path: "/hi/jobs/govt", changeFrequency: "hourly", priority: 0.74 },
  { path: "/hi/jobs/private", changeFrequency: "daily", priority: 0.68 },
  { path: "/hi/finance", changeFrequency: "hourly", priority: 0.8 },
  { path: "/hi/moneyverse", changeFrequency: "daily", priority: 0.8 },
  { path: "/hi/goldverse", changeFrequency: "hourly", priority: 0.8 },
  { path: "/hi/cineverse", changeFrequency: "hourly", priority: 0.78 },
];

const localizedSitemapPaths = new Set(HI_STATIC_HUBS.map(({ path }) => path));

/** Prefer a translated address when the sitemap publishes that locale for the page. */
export function toolDirectoryHref(path: string, locale: AppLocale) {
  const english = stripLocalePrefix(path);
  const translated = withLocalePrefix(english, "hi");
  return locale === "hi" && localizedSitemapPaths.has(translated) ? translated : english;
}

const SITEMAP_DEFAULT_LASTMOD = new Date("2026-12-24T00:00:00.000Z");

function entry(
  path: string,
  opts: {
    lastModified?: Date;
    changeFrequency: SitemapFreq;
    priority: number;
  }
): MetadataRoute.Sitemap[0] {
  const effectiveDate =
    opts.lastModified && opts.lastModified.getTime() <= Date.now()
      ? opts.lastModified
      : SITEMAP_DEFAULT_LASTMOD;
  return {
    url: canonicalPageUrl(path || "/"),
    lastModified: effectiveDate.toISOString(),
    changeFrequency: opts.changeFrequency,
    priority: opts.priority,
  };
}

async function dynamicDbEntries(): Promise<MetadataRoute.Sitemap> {
  if (!isDatabaseConfigured()) return [];

  const blogs = await prisma.blog.findMany({
      where: {
        status: BlogStatus.PUBLISHED,
        author: {
          banned: false,
          email: {
            notIn: [
              "kanhanatureoil@gmail.com",
              "dpconsteel001@gmail.com",
              "tahira4213@gmail.com",
            ],
          },
        },
        slug: { not: { startsWith: "discover-" } },
        OR: [
          {
            readingTime: { gte: MIN_INDEXABLE_READING_MINUTES },
            OR: [{ metaKeywords: null }, { metaKeywords: { not: { contains: "ai-daily" } } }],
          },
          {
            metaKeywords: { contains: "toi-rewrite" },
            readingTime: { gte: MIN_NEWS_INDEXABLE_READING_MINUTES },
          },
        ],
      },
      select: {
        slug: true,
        canonicalUrl: true,
        readingTime: true,
        metaKeywords: true,
        publishedAt: true,
        updatedAt: true,
      },
      orderBy: { publishedAt: "desc" },
  });

  const indexableBlogs = blogs.filter((b) =>
    isIndexableArticle(b) &&
    blogCanonicalUrl(b.slug, b.canonicalUrl) === blogCanonicalUrl(b.slug)
  );

  const blogEntries: MetadataRoute.Sitemap = indexableBlogs.map((b) => {
    const isNews = isToiNewsBriefing(b.metaKeywords);
    return entry(`/blog/${b.slug}`, {
      lastModified: b.updatedAt ?? b.publishedAt,
      changeFrequency: isNews ? "hourly" : "weekly",
      priority: isNews ? 0.88 : 0.65,
    });
  });

  let hiBlogEntries: MetadataRoute.Sitemap = [];
  try {
    const hiPublished = await prisma.blogTranslation.findMany({
      where: {
        locale: "hi",
        status: "PUBLISHED",
        blog: { status: BlogStatus.PUBLISHED, author: { banned: false } },
      },
      select: {
        updatedAt: true,
        blog: {
          select: {
            slug: true,
            canonicalUrl: true,
            metaKeywords: true,
            readingTime: true,
          },
        },
      },
    });

    hiBlogEntries = hiPublished
      .filter(
        (t) =>
          t.blog?.slug &&
          blogCanonicalUrl(t.blog.slug, t.blog.canonicalUrl) === blogCanonicalUrl(t.blog.slug) &&
          isIndexableArticle({
            slug: t.blog.slug,
            readingTime: t.blog.readingTime,
            metaKeywords: t.blog.metaKeywords,
          })
      )
      .map((t) => {
        const isNews = isToiNewsBriefing(t.blog.metaKeywords);
        return entry(`/hi/blog/${t.blog.slug}`, {
          lastModified: t.updatedAt,
          changeFrequency: isNews ? "hourly" : "weekly",
          priority: isNews ? 0.86 : 0.62,
        });
      });
  } catch {
    /* table may not exist until migrate */
  }

  const profileGroups = await prisma.blog.groupBy({
    by: ["authorId"],
    where: { status: BlogStatus.PUBLISHED },
    _count: { _all: true },
  });
  const eligibleAuthorIds = profileGroups
    .filter((g) => isIndexableProfile(g._count._all))
    .map((g) => g.authorId)
    .slice(0, 200);

  let profileEntries: MetadataRoute.Sitemap = [];
  if (eligibleAuthorIds.length) {
    const authors = await prisma.user.findMany({
      where: { id: { in: eligibleAuthorIds }, banned: false },
      select: { username: true },
    });
    profileEntries = authors
      .filter((a) => a.username)
      .map((a) =>
        entry(`/profile/${a.username}`, {
          changeFrequency: "weekly",
          priority: 0.45,
        })
      );
  }

  return [...blogEntries, ...hiBlogEntries, ...profileEntries];
}

function dedupeSitemap(entries: MetadataRoute.Sitemap): MetadataRoute.Sitemap {
  const byUrl = new Map<string, MetadataRoute.Sitemap[0]>();
  for (const item of entries) {
    const prev = byUrl.get(item.url);
    if (!prev || (item.priority ?? 0) > (prev.priority ?? 0)) {
      byUrl.set(item.url, item);
    }
  }
  return [...byUrl.values()];
}

const TOOL_SITEMAP_PATH = /^\/(?:tools|jobs\/tools|goldverse|moneyverse|huid-verification|documentverse|dailyverse|examverse|languageverse|salaryverse|businessverse|gameverse|yojanaverse|travelverse|cyberverse|shaadiverse)(?:\/|$)/;

async function buildStaticSitemapEntries(toolsOnly: boolean) {
  const [flags, redirectSources] = await Promise.all([
    getToolFlags(),
    getSitemapRedirectSources().catch(() => new Set<string>()),
  ]);
  const staticEntries: MetadataRoute.Sitemap = [...STATIC_PAGES, ...HI_STATIC_HUBS]
    .filter((page) => {
      const toolPath = stripLocalePrefix(page.path || "/");
      const isToolUrl =
        TOOL_SITEMAP_PATH.test(toolPath) &&
        !["/moneyverse/bank-statement-analyzer", "/moneyverse/screenshot-scan"].includes(toolPath);
      if (toolsOnly && !isToolUrl) return false;
      if (!toolsOnly && isToolUrl) return false;
      if (isRedirectedPath(toolPath) || redirectSources.has(toolPath)) return false;
      if (toolPath.startsWith("/tools/") || toolPath === JOB_TOOLS_PATH || toolPath.startsWith(`${JOB_TOOLS_PATH}/`) ||
          toolPath === GOLD_TOOLS_PATH || toolPath.startsWith(`${GOLD_TOOLS_PATH}/`)) {
        const info = hubAndSlugFromPath(toolPath);
        return isToolActiveInFlags(flags, info.hub, info.slug);
      }
      return true;
    })
    .map((page) =>
      entry(page.path, {
        changeFrequency: page.changeFrequency,
        priority: page.priority,
        lastModified: page.lastModified ? new Date(page.lastModified) : undefined,
      })
    );
  return { staticEntries, redirectSources };
}

export async function buildToolsSitemapEntries(): Promise<MetadataRoute.Sitemap> {
  const { staticEntries } = await buildStaticSitemapEntries(true);
  return dedupeSitemap(staticEntries);
}

export async function buildSitemapEntries(): Promise<MetadataRoute.Sitemap> {
  const [{ staticEntries, redirectSources }, categoryBlogs] = await Promise.all([
    buildStaticSitemapEntries(false),
    getCategoryListingBlogs(),
  ]);
  const listedCategories = new Set(categoryBlogs.map((blog) => blog.category));
  const staticPaths = new Set(STATIC_PAGES.map((p) => p.path || "/"));

  const categoryEntries: MetadataRoute.Sitemap = CATEGORIES.filter(
    (c) => listedCategories.has(c.slug) && !staticPaths.has(categoryPageHref(c.slug))
  ).map((c) =>
    entry(categoryPageHref(c.slug), {
      changeFrequency: "daily",
      priority: 0.7,
    })
  );

  let dbEntries: MetadataRoute.Sitemap = [];
  try {
    dbEntries = await dynamicDbEntries();
  } catch {
    // Sitemap must not 500 when DB is briefly unavailable.
  }

  let movieEntries: MetadataRoute.Sitemap = [];
  try {
    const movies = await getCineverseMovieSitemapEntries();
    movieEntries = movies
      .filter((m) => !isRedirectedPath(m.path))
      .map((m) =>
        entry(m.path, {
          changeFrequency: "weekly",
          priority: 0.72,
        })
      );
  } catch {
    // TMDB optional — sitemap still returns blogs/static.
  }

  const fallbackBlogs: MetadataRoute.Sitemap = isDatabaseConfigured() ? [] : BLOGS.filter((b) =>
    isIndexableArticle({ slug: b.slug, readingTime: b.readingTime })
  ).map((b) =>
    entry(`/blog/${b.slug}`, {
      lastModified: new Date(b.publishedAt),
      changeFrequency: "weekly",
      priority: 0.6,
    })
  );

  const entries = [
    ...staticEntries,
    ...categoryEntries,
    ...dbEntries,
    ...fallbackBlogs,
    ...movieEntries,
  ];
  return dedupeSitemap(entries.filter(({ url }) => {
    const path = stripLocalePrefix(new URL(url).pathname);
    return !isRedirectedPath(path) && !redirectSources.has(path);
  }));
}
