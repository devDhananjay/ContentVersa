/**
 * Site-wide search across tools, guides, schemes, jobs, hubs, and published articles.
 */

import { BlogStatus, type Prisma } from "@prisma/client";
import { prisma, isDatabaseConfigured, safeDbQuery } from "@/lib/prisma";
import {
  GUIDE_ARTICLES,
  GUIDE_SECTIONS,
  guideArticlePath,
  guideSectionPath,
} from "@/lib/guides/registry";
import { GOVT_CATEGORIES } from "@/lib/jobs/constants";
import { readSarkariCache } from "@/lib/jobs/sarkari-disk-cache";
import { getUnifiedToolCatalog, searchToolCatalog } from "@/lib/tools/catalog";
import { getSiteSearchIndex } from "@/lib/search/site-index";
import {
  alternateCatalogQueries,
  expandSearchTerms,
  scoreSearchHaystack,
  tokenizeSearch,
} from "@/lib/search/smart-match";

export type SiteSearchHit = {
  type: "blog" | "guide" | "tool" | "hub" | "scheme" | "job" | "page";
  title: string;
  description: string;
  href: string;
  badge?: string;
};

type ScoredHit = SiteSearchHit & { score: number };

function publicHit(hit: SiteSearchHit): SiteSearchHit {
  return {
    type: hit.type,
    title: hit.title,
    description: hit.description,
    href: hit.href,
    badge: hit.badge,
  };
}

function hitScore(hit: SiteSearchHit, query: string, haystack?: string): number {
  return scoreSearchHaystack(haystack ?? `${hit.title} ${hit.description} ${hit.badge ?? ""}`, query);
}

async function searchBlogsDb(q: string, limit: number): Promise<ScoredHit[]> {
  if (!isDatabaseConfigured()) return [];
  const terms = expandSearchTerms(tokenizeSearch(q)).slice(0, 8);
  if (!terms.length) return [];

  return (
    (await safeDbQuery([], async () => {
      const or: Prisma.BlogWhereInput[] = terms.flatMap((term) => [
        { title: { contains: term, mode: "insensitive" } },
        { excerpt: { contains: term, mode: "insensitive" } },
        { slug: { contains: term, mode: "insensitive" } },
        { metaKeywords: { contains: term, mode: "insensitive" } },
        { metaTitle: { contains: term, mode: "insensitive" } },
        { metaDescription: { contains: term, mode: "insensitive" } },
        { tags: { some: { tag: { name: { contains: term, mode: "insensitive" } } } } },
      ]);

      const rows = await prisma.blog.findMany({
        where: {
          status: BlogStatus.PUBLISHED,
          slug: { not: { startsWith: "discover-" } },
          OR: or,
        },
        select: {
          title: true,
          slug: true,
          excerpt: true,
          metaKeywords: true,
        },
        orderBy: { publishedAt: "desc" },
        take: Math.max(limit * 4, 40),
      });

      return rows
        .map((row) => {
          const hay = `${row.title} ${row.excerpt || ""} ${row.slug} ${row.metaKeywords || ""}`;
          return {
            hit: {
              type: "blog" as const,
              title: row.title,
              description: (row.excerpt || "").slice(0, 160),
              href: `/blog/${row.slug}`,
              badge: "Article",
            },
            score: scoreSearchHaystack(hay, q),
          };
        })
        .filter((row) => row.score > 0)
        .sort((a, b) => b.score - a.score)
        .slice(0, limit)
        .map((row) => ({ ...row.hit, score: row.score }));
    }, "site-search-blogs")) ?? []
  );
}

function searchGuides(q: string, limit: number): ScoredHit[] {
  const articleHits = GUIDE_ARTICLES.map((article) => ({
    hit: {
      type: "guide" as const,
      title: article.title,
      description: article.description.slice(0, 160),
      href: guideArticlePath(article),
      badge: "Guide",
    },
    score: scoreSearchHaystack(
      `${article.title} ${article.shortTitle} ${article.description} ${article.keywords.join(" ")} ${article.slug}`,
      q,
    ),
  })).filter((row) => row.score > 0);

  const sectionHits = GUIDE_SECTIONS.map((section) => ({
    hit: {
      type: "guide" as const,
      title: section.title,
      description: section.description.slice(0, 160),
      href: guideSectionPath(section.slug),
      badge: "Guide section",
    },
    score: scoreSearchHaystack(
      `${section.title} ${section.shortTitle} ${section.description} ${section.keywords.join(" ")} ${section.slug}`,
      q,
    ),
  })).filter((row) => row.score > 0);

  return [...articleHits, ...sectionHits]
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((row) => ({ ...row.hit, score: row.score }));
}

function searchTools(query: string, limit: number): ScoredHit[] {
  const catalog = getUnifiedToolCatalog();
  const direct = searchToolCatalog(query, limit, catalog);
  const expanded = direct.length >= Math.min(4, limit)
    ? []
    : alternateCatalogQueries(query).flatMap((variant) => searchToolCatalog(variant, limit, catalog));
  const fuzzy = catalog
    .map((tool) => ({
      tool,
      score: scoreSearchHaystack(
        `${tool.name} ${tool.shortName} ${tool.description} ${tool.keywords.join(" ")} ${(tool.hindiAliases ?? []).join(" ")} ${tool.path}`,
        query,
      ),
    }))
    .filter((row) => row.score >= 18)
    .sort((a, b) => b.score - a.score)
    .map((row) => row.tool);

  const seen = new Set<string>();
  const merged = [];
  for (const tool of [...direct, ...expanded, ...fuzzy]) {
    if (seen.has(tool.path)) continue;
    const hay = `${tool.name} ${tool.shortName} ${tool.description} ${tool.keywords.join(" ")} ${(tool.hindiAliases ?? []).join(" ")}`;
    const score = hitScore(
      { type: "tool", title: tool.shortName || tool.name, description: tool.description, href: tool.path, badge: "Tool" },
      query,
      hay,
    );
    if (score <= 0 && !direct.includes(tool)) continue;
    seen.add(tool.path);
    merged.push({ tool, score: score || 12 });
    if (merged.length >= limit) break;
  }

  return merged
    .sort((a, b) => b.score - a.score)
    .map(({ tool, score }) => ({
      type: "tool" as const,
      title: tool.shortName || tool.name,
      description: tool.description.slice(0, 160),
      href: tool.path,
      badge: "Tool",
      score: score + 4,
    }));
}

function searchIndexed(q: string, types: SiteSearchHit["type"][], limit: number): ScoredHit[] {
  return getSiteSearchIndex()
    .filter((item) => types.includes(item.type))
    .map((item) => ({ item, score: scoreSearchHaystack(item.haystack, q) }))
    .filter((row) => row.score > 0)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((row) => ({ ...publicHit(row.item), score: row.score }));
}

function searchCachedGovtListings(q: string, limit: number): ScoredHit[] {
  const hits: ScoredHit[] = [];
  for (const category of GOVT_CATEGORIES) {
    const cached = readSarkariCache(category.id);
    for (const listing of cached?.data ?? []) {
      const score = scoreSearchHaystack(`${listing.title} ${category.label} sarkari naukri`, q);
      if (score <= 0) continue;
      hits.push({
        type: "job",
        title: listing.title,
        description: `${category.label}${listing.last_date ? ` · Last date ${listing.last_date}` : ""}`,
        href: `/jobs/govt?cat=${category.id}&q=${encodeURIComponent(listing.title.slice(0, 80))}`,
        badge: "Sarkari",
        score,
      });
    }
  }
  return hits
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    ;
}

function uniqueHits<T extends SiteSearchHit>(hits: T[]): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const hit of hits) {
    const key = `${hit.type}:${hit.href}:${hit.title}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(hit);
  }
  return out;
}

export type SiteSearchResult = {
  query: string;
  best: SiteSearchHit | null;
  blogs: SiteSearchHit[];
  guides: SiteSearchHit[];
  tools: SiteSearchHit[];
  hubs: SiteSearchHit[];
  schemes: SiteSearchHit[];
  jobs: SiteSearchHit[];
  pages: SiteSearchHit[];
  ranked: SiteSearchHit[];
  total: number;
};

export async function searchSite(query: string): Promise<SiteSearchResult> {
  const q = query.trim();
  const empty: SiteSearchResult = {
    query: q,
    best: null,
    blogs: [],
    guides: [],
    tools: [],
    hubs: [],
    schemes: [],
    jobs: [],
    pages: [],
    ranked: [],
    total: 0,
  };
  if (!q || q.length < 2) return empty;
  if (!tokenizeSearch(q).length) return empty;

  const [blogs, guides, tools, hubs, schemes, jobs, pages] = await Promise.all([
    searchBlogsDb(q, 12),
    Promise.resolve(searchGuides(q, 10)),
    Promise.resolve(searchTools(q, 16)),
    Promise.resolve(searchIndexed(q, ["hub"], 8)),
    Promise.resolve(searchIndexed(q, ["scheme"], 6)),
    Promise.resolve(uniqueHits([...searchCachedGovtListings(q, 6), ...searchIndexed(q, ["job"], 6)]).slice(0, 8)),
    Promise.resolve(searchIndexed(q, ["page"], 6)),
  ]);

  const occupied = new Set([...tools, ...guides, ...schemes, ...jobs, ...pages, ...blogs].map((hit) => hit.href));
  const uniqueHubs = hubs.filter((hit) => !occupied.has(hit.href));
  const rankedScored = uniqueHits([...tools, ...guides, ...schemes, ...jobs, ...uniqueHubs, ...pages, ...blogs])
    .sort((a, b) => b.score - a.score);
  const strip = (hits: ScoredHit[]) => hits.map(publicHit);

  return {
    query: q,
    best: rankedScored[0] ? publicHit(rankedScored[0]) : null,
    blogs: strip(blogs),
    guides: strip(guides),
    tools: strip(tools),
    hubs: strip(uniqueHubs),
    schemes: strip(schemes),
    jobs: strip(jobs),
    pages: strip(pages),
    ranked: strip(rankedScored),
    total: blogs.length + guides.length + tools.length + uniqueHubs.length + schemes.length + jobs.length + pages.length,
  };
}

export function flattenSearchHits(result: SiteSearchResult, limit = 8): SiteSearchHit[] {
  return uniqueHits(result.ranked.length ? result.ranked : [
    ...(result.best ? [result.best] : []),
    ...result.tools,
    ...result.guides,
    ...result.schemes,
    ...result.jobs,
    ...result.hubs,
    ...result.pages,
    ...result.blogs,
  ]).slice(0, limit);
}
