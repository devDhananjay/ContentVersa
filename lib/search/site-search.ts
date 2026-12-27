/**
 * Site-wide search across tools, guides, schemes, jobs, hubs, and published articles.
 */

import { BlogStatus, TranslationStatus, type Prisma } from "@prisma/client";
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
import { SPORTS_CACHE } from "@/lib/sports/cache-keys";
import { espnDirectoryPlayers, getEspnDirectory } from "@/lib/sports/espn-directory";
import { getLiveScoreSnapshot } from "@/lib/sports/live-score-db";
import { getStoredCricketNewsReports } from "@/lib/sports/news-db";
import { cricketMatchHref } from "@/lib/sports/public-presentation";
import { parseMatchesResponse, parseNewsIndex, parseSeriesList, parseTeamsList, parseTrendingPlayers } from "@/lib/sports/transformers";
import { searchTmdbFilmAndCast } from "@/lib/cineverse/tmdb-hub";
import { searchFinanceStocks } from "@/lib/finance/stock-search";
import type { AppLocale } from "@/lib/i18n/config";
import { getSiteSearchIndex } from "@/lib/search/site-index";
import {
  alternateCatalogQueries,
  expandSearchTerms,
  normalizeSearchText,
  scoreSearchHaystack,
  tokenizeSearch,
} from "@/lib/search/smart-match";

export type SiteSearchHit = {
  type: "blog" | "guide" | "tool" | "hub" | "scheme" | "job" | "page" | "movie" | "stock" | "sport" | "reel";
  title: string;
  description: string;
  href: string;
  badge?: string;
  locale?: AppLocale;
};

type ScoredHit = SiteSearchHit & { score: number };

function publicHit(hit: SiteSearchHit): SiteSearchHit {
  return {
    type: hit.type,
    title: hit.title,
    description: hit.description,
    href: hit.href,
    badge: hit.badge,
    locale: hit.locale,
  };
}

async function searchBlogsDb(q: string, limit: number, locale: AppLocale, includeBody: boolean, publicOnly = false): Promise<ScoredHit[]> {
  if (!isDatabaseConfigured()) return [];
  const termGroups = [...new Set(tokenizeSearch(q))].slice(0, 8).map((term) => expandSearchTerms([term]).slice(0, 5));
  const contains = (term: string) => ({ contains: term, mode: "insensitive" as const });
  const isPublicTranslation = { locale: "hi" as const, status: TranslationStatus.PUBLISHED };

  return safeDbQuery([], async () => {
    const english = termGroups.map((terms): Prisma.BlogWhereInput => ({
      OR: terms.flatMap((term): Prisma.BlogWhereInput[] => {
        const match = contains(term);
        return [
          { title: match }, { slug: match }, { excerpt: match },
          { metaTitle: match }, { metaDescription: match }, { metaKeywords: match },
          { tags: { some: { tag: { name: match } } } },
          ...(includeBody ? [{ isPremium: false, isPaid: false, content: match }] : []),
        ];
      }),
    }));
    const hindi = termGroups.map((terms): Prisma.BlogTranslationWhereInput => ({
      OR: terms.flatMap((term) => {
        const match = contains(term);
        return [{ title: match }, { excerpt: match }, { metaTitle: match }, { metaDescription: match }];
      }),
    }));
    const hindiMatch: Prisma.BlogWhereInput = {
      OR: [
        { translations: { some: { ...isPublicTranslation, AND: hindi } } },
        ...(includeBody ? [{
          isPremium: false,
          isPaid: false,
          translations: { some: {
            ...isPublicTranslation,
            AND: termGroups.map((terms, index) => ({ OR: [
              hindi[index],
              ...terms.map((term) => ({ content: contains(term) })),
            ] })),
          } },
        }] : []),
      ],
    };
    const where = { status: BlogStatus.PUBLISHED, slug: { not: { startsWith: "discover-" } },
      ...(publicOnly ? { isPaid: false, isPremium: false, author: { banned: false }, publishedAt: { lte: new Date() } } : {}),
    };
    const select = {
      title: true, slug: true, excerpt: true, metaKeywords: true, metaTitle: true, metaDescription: true,
      tags: { select: { tag: { select: { name: true } } } },
      translations: {
        where: isPublicTranslation,
        select: { title: true, excerpt: true, metaTitle: true, metaDescription: true },
      },
    } satisfies Prisma.BlogSelect;
    const [originals, translations] = await Promise.all([
      prisma.blog.findMany({ where: { ...where, AND: english }, select, orderBy: { publishedAt: "desc" }, take: limit * 5 }),
      prisma.blog.findMany({ where: { ...where, ...hindiMatch }, select, orderBy: { publishedAt: "desc" }, take: limit * 5 }),
    ]);
    const translationSlugs = new Set(translations.map(({ slug }) => slug));
    const originalSlugs = new Set(originals.map(({ slug }) => slug));

    return [...new Map([...originals, ...translations].map((row) => [row.slug, row])).values()]
      .map((row): ScoredHit => {
        const originalScore = scoreSearchHaystack(
          [row.title, row.excerpt, row.slug, row.metaTitle, row.metaDescription, row.metaKeywords, ...row.tags.map(({ tag }) => tag.name)].join(" "), q,
        );
        const hi = row.translations[0];
        const translatedScore = hi ? scoreSearchHaystack([hi.title, hi.excerpt, hi.metaTitle, hi.metaDescription].join(" "), q) : 0;
        const enScore = originalScore || (originalSlugs.has(row.slug) ? 10 : 0);
        const hiScore = translatedScore || (translationSlugs.has(row.slug) ? 10 : 0);
        const localized = hi && (hiScore > enScore || (locale === "hi" && enScore > 0)) ? hi : null;
        return {
          type: "blog",
          title: localized?.title ?? row.title,
          description: (localized ? localized.excerpt || localized.metaDescription || "" : row.excerpt || row.metaDescription || "").slice(0, 160),
          href: `/blog/${row.slug}`,
          locale: localized ? "hi" : "en",
          badge: row.metaKeywords?.includes("toi-rewrite") ? "News" : "Article",
          score: Math.max(enScore, hiScore),
        };
      })
      .filter((hit) => hit.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }, "site-search-blogs");
}

function searchGuides(q: string, limit: number, includeBody: boolean): ScoredHit[] {
  const terms = tokenizeSearch(q);
  const articleHits = GUIDE_ARTICLES.flatMap((article): ScoredHit[] => {
    const metadata = `${article.title} ${article.shortTitle} ${article.description} ${article.keywords.join(" ")} ${article.slug}`;
    let score = scoreSearchHaystack(metadata, q);
    if (!score && includeBody) {
      const body = normalizeSearchText(article.blocks.flatMap((block) => [
        block.heading, ...block.paragraphs, ...(block.bullets ?? []),
      ]).join(" "));
      if (terms.every((term) => body.includes(term))) score = 12;
    }
    return score ? [{
      type: "guide",
      title: article.title,
      description: article.description.slice(0, 160),
      href: guideArticlePath(article),
      badge: "Guide",
      score,
    }] : [];
  });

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

  return [...articleHits, ...sectionHits.map((row) => ({ ...row.hit, score: row.score }))]
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}

function searchTools(query: string, limit: number): ScoredHit[] {
  const catalog = getUnifiedToolCatalog();
  const direct = searchToolCatalog(query, limit, catalog);
  const expanded = direct.length >= Math.min(4, limit)
    ? []
    : alternateCatalogQueries(query).flatMap((variant) => searchToolCatalog(variant, limit, catalog));
  const directPaths = new Set(direct.map((tool) => tool.path));
  const expandedPaths = new Set(expanded.map((tool) => tool.path));

  const merged = catalog.flatMap((tool) => {
    const haystack = `${tool.name} ${tool.shortName} ${tool.description} ${tool.keywords.join(" ")} ${(tool.hindiAliases ?? []).join(" ")} ${tool.path}`;
    const score = scoreSearchHaystack(haystack, query);
    if (!score && !directPaths.has(tool.path) && !expandedPaths.has(tool.path)) return [];
    const titleMatch = scoreSearchHaystack(tool.name, query) > 0;
    const normalizedQuery = query.toLowerCase();
    const salaryCalculation =
      /(^|[^\p{L}])(salary|सैलरी|वेतन)(?![\p{L}])/u.test(normalizedQuery) &&
      /(^|[^\p{L}])(calculate|calculator|calculation|कैलकुलेटर)(?![\p{L}])/u.test(normalizedQuery) &&
      !/(^|[^\p{L}])(hike|increment|tax|offer|comparison|slip|बढ़ोतरी|टैक्स)(?![\p{L}])/u.test(normalizedQuery);
    const intentBoost = salaryCalculation && tool.path === "/tools/finance/ctc-salary-breakup" ? 100 : 0;
    return [{ tool, score: (score || 12) + (titleMatch ? 20 : 0) + intentBoost }];
  });

  return merged
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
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
  const normalized = normalizeSearchText(q);
  return getSiteSearchIndex()
    .filter((item) => types.includes(item.type))
    .map((item) => ({
      item,
      score: item.exactTerms?.some((term) => normalizeSearchText(term) === normalized)
        ? 150
        : scoreSearchHaystack(item.haystack, q),
    }))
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
    .slice(0, limit);
}

async function searchSports(q: string, assistant: boolean): Promise<ScoredHit[]> {
  if (!isDatabaseConfigured()) return [];
  const { live, recent, upcoming, news, teams, trendingPlayers, series } = SPORTS_CACHE;
  return safeDbQuery([], async () => {
    const [rows, directory, reports, snapshot] = await Promise.all([
      prisma.sportsApiCache.findMany({
        where: { cacheKey: { in: [live.key, recent.key, upcoming.key, news.key, teams.key, trendingPlayers.key, series.key] } },
        select: { cacheKey: true, payload: true },
      }),
      assistant ? getEspnDirectory().catch(() => null) : null,
      assistant ? getStoredCricketNewsReports(30).catch(() => []) : [],
      assistant ? getLiveScoreSnapshot().catch(() => null) : null,
    ]);
    const cached = new Map(rows.map(({ cacheKey, payload }) => [cacheKey, payload]));
    const candidates = [
      ...(directory ? espnDirectoryPlayers(directory) : []).map((player) => ({
        title: player.name, description: [player.role, player.intlTeam].filter(Boolean).join(" · "),
        href: `/sports/player/${player.id}`, badge: "Player",
      })),
      ...(directory?.teams ?? []).map(({ team }) => ({
        title: team.name, description: team.shortName, href: `/sports/team/${team.id}`, badge: "Team",
      })),
      ...reports.map((story) => ({
        title: story.headline, description: story.intro, href: `/sports/news/${story.id}`, badge: "Sports news",
      })),
      ...(snapshot ? [...snapshot.lists.live, ...snapshot.lists.upcoming, ...snapshot.lists.recent] : []).map((match) => ({
        title: `${match.team1.name} vs ${match.team2.name}`,
        description: `${match.matchDesc} · ${match.seriesName}`,
        href: cricketMatchHref(match), badge: "Match",
      })),
      ...[live, upcoming, recent].flatMap(({ key }) => parseMatchesResponse(cached.get(key)).map((match) => ({
        title: `${match.team1.name} vs ${match.team2.name}`,
        description: `${match.matchDesc} · ${match.seriesName}`,
        href: cricketMatchHref(match), badge: "Match",
      }))),
      ...parseNewsIndex(cached.get(news.key)).map((story) => ({
        title: story.headline, description: story.intro, href: `/sports/news/${Math.abs(story.id)}`, badge: "Sports news",
      })),
      ...parseTeamsList(cached.get(teams.key)).map((team) => ({
        title: team.name, description: team.shortName, href: `/sports/team/${team.id}`, badge: "Team",
      })),
      ...parseTrendingPlayers(cached.get(trendingPlayers.key)).map((player) => ({
        title: player.name, description: player.teamName, href: `/sports/player/${player.id}`, badge: "Player",
      })),
      ...parseSeriesList(cached.get(series.key)).map((item) => ({
        title: item.name, description: "Fixtures and results", href: `/sports/series/${item.id}`, badge: "Series",
      })),
    ];
    return uniqueHits(candidates.flatMap((item): ScoredHit[] => {
      const score = scoreSearchHaystack(`${item.title} ${item.description}`, q);
      return score ? [{ ...item, type: "sport", description: item.description.slice(0, 160), score }] : [];
    })).sort((a, b) => b.score - a.score).slice(0, 12);
  }, "site-search-sports");
}

async function searchReels(q: string): Promise<ScoredHit[]> {
  if (!isDatabaseConfigured()) return [];
  const terms = tokenizeSearch(q).slice(0, 8);
  return safeDbQuery([], async () => {
    const rows = await prisma.reel.findMany({
      where: { status: "PUBLISHED", author: { banned: false }, AND: terms.map((term) => ({ caption: { contains: term, mode: "insensitive" } })) },
      select: { id: true, caption: true, author: { select: { name: true } } },
      orderBy: { publishedAt: "desc" },
      take: 24,
    });
    return rows.map(({ id, caption, author }): ScoredHit => ({
      type: "reel", href: `/reels/${id}`, title: caption.trim().slice(0, 100) || author.name || "Reel",
      description: author.name ?? "", badge: "Reel", score: scoreSearchHaystack(caption, q) || 10,
    })).sort((a, b) => b.score - a.score).slice(0, 8);
  }, "site-search-reels");
}

async function searchAuthors(q: string): Promise<ScoredHit[]> {
  if (!isDatabaseConfigured()) return [];
  const terms = tokenizeSearch(q).slice(0, 5);
  return safeDbQuery([], async () => {
    const rows = await prisma.user.findMany({
      where: {
        banned: false,
        blogs: { some: { status: BlogStatus.PUBLISHED } },
        AND: terms.map((term) => ({
          OR: [{ name: { contains: term, mode: "insensitive" } }, { username: { contains: term, mode: "insensitive" } }],
        })),
      },
      select: { name: true, username: true },
      orderBy: { username: "asc" },
      take: 12,
    });
    return rows.flatMap(({ name, username }): ScoredHit[] => {
      const title = name || username;
      const score = scoreSearchHaystack(`${title} ${username}`, q);
      return score ? [{
        type: "page", title, href: `/profile/${encodeURIComponent(username)}`,
        description: `@${username}`, badge: "Author", score,
      }] : [];
    });
  }, "site-search-authors");
}

function uniqueHits<T extends SiteSearchHit>(hits: T[]): T[] {
  const seen = new Set<string>();
  const out: T[] = [];
  for (const hit of hits) {
    const key = hit.href;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(hit);
  }
  return out;
}

export type SiteSearchResult = {
  query: string;
  best: SiteSearchHit | null;
  ranked: SiteSearchHit[];
  total: number;
};

export const MAX_SITE_QUERY_LENGTH = 80;

function withSearchBudget<T>(work: Promise<T[]>, ms: number): Promise<T[]> {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => resolve([]), ms);
    work.then(resolve, reject).finally(() => clearTimeout(timer));
  });
}

export async function searchMovieMatches(query: string): Promise<SiteSearchHit[]> {
  const q = query.trim().slice(0, MAX_SITE_QUERY_LENGTH);
  const normalized = normalizeSearchText(q);
  if (normalized.length < 4) return [];
  const matches = await searchTmdbFilmAndCast(q, AbortSignal.timeout(1050));
  const exactCast = matches.filter(({ castName }) => normalizeSearchText(castName) === normalized);
  const candidates = exactCast.length ? exactCast : matches;
  const ranked = candidates.flatMap(({ movie, castName }): ScoredHit[] => {
    const score = scoreSearchHaystack(castName || movie.title, q);
    if (score <= 0) return [];
    return [{
      type: "movie", title: movie.title, href: movie.href, badge: "Movie",
      description: castName ? `Featuring ${castName}${movie.releaseDate ? ` · ${movie.releaseDate.slice(0, 4)}` : ""}` : movie.overview.slice(0, 160),
      score,
    }];
  });
  return uniqueHits(ranked.sort((a, b) => b.score - a.score)).slice(0, 8).map(publicHit);
}

export async function searchSite(query: string, { locale = "en", suggestions = false, assistant = false, types = [] }: {
  locale?: AppLocale; suggestions?: boolean; assistant?: boolean; types?: SiteSearchHit["type"][];
} = {}): Promise<SiteSearchResult> {
  const q = query.trim().slice(0, MAX_SITE_QUERY_LENGTH);
  if (q.length < 2 || !tokenizeSearch(q).length) {
    return { query: q, best: null, ranked: [], total: 0 };
  }
  const includes = (type: SiteSearchHit["type"]) => !types.length || types.includes(type);
  const blogResults = includes("blog") ? searchBlogsDb(q, suggestions || assistant ? 8 : 24, locale, !suggestions, assistant) : Promise.resolve([]);
  const tools = includes("tool") ? searchTools(q, 24) : [];
  const indexedMovies = includes("movie") ? searchIndexed(q, ["movie"], 8) : [];
  const hasStrongMatch = Math.max(tools[0]?.score ?? 0, indexedMovies[0]?.score ?? 0) >= 80;
  const settleSource = <T,>(load: Promise<T[]>) => assistant ? withSearchBudget(load, types.length ? 3_200 : 2_200) : load;
  const lookupMovies = !suggestions && includes("movie") && (assistant ? types.includes("movie") : (tools[0]?.score ?? 0) < 80);
  const sources = Promise.all([
    suggestions ? withSearchBudget(blogResults, hasStrongMatch ? 75 : 275) : settleSource(blogResults),
    lookupMovies ? searchMovieMatches(q).catch(() => []) : [],
    !suggestions && includes("sport") ? settleSource(searchSports(q, assistant)) : [],
    !suggestions && includes("reel") ? settleSource(searchReels(q)) : [],
    !suggestions && includes("page") ? settleSource(searchAuthors(q)) : [],
  ]);
  const guides = includes("guide") ? [...searchGuides(q, 16, !suggestions), ...searchIndexed(q, ["guide"], 8)]
    .sort((a, b) => b.score - a.score) : [];
  const schemes = includes("scheme") ? searchIndexed(q, ["scheme"], 16) : [];
  const jobs = includes("job") ? uniqueHits([...searchCachedGovtListings(q, 12), ...searchIndexed(q, ["job"], 12)]
    .sort((a, b) => b.score - a.score)).slice(0, 16) : [];
  const stocks = includes("stock") ? searchFinanceStocks(q, 6).flatMap((stock): ScoredHit[] => {
    const score = scoreSearchHaystack(`${stock.label} ${stock.hint ?? ""}`, q);
    return score > 0 ? [{
      type: "stock", title: stock.label, description: stock.hint ?? "Market chart and stock quote",
      href: `/finance/stock/${encodeURIComponent(stock.label)}`, badge: "Stock", score,
    }] : [];
  }) : [];
  const [blogs, movies, sports, reels, authors] = await sources;
  const pages = includes("page") ? [...searchIndexed(q, ["page"], 14), ...authors] : [];
  const occupied = new Set([...tools, ...guides, ...schemes, ...jobs, ...pages, ...blogs].map((hit) => hit.href));
  const hubs = includes("hub") ? searchIndexed(q, ["hub"], 12).filter((hit) => !occupied.has(hit.href)) : [];
  const movieHits = [
    ...indexedMovies,
    ...movies.map((movie) => ({ ...movie, score: scoreSearchHaystack(movie.title, q) || 55 })),
  ];
  const rankedScored = uniqueHits([...tools, ...guides, ...schemes, ...jobs, ...hubs, ...pages, ...blogs, ...movieHits, ...stocks, ...sports, ...reels]
    .sort((a, b) => b.score - a.score));
  const ranked = rankedScored.map(publicHit);

  return { query: q, best: ranked[0] ?? null, ranked, total: ranked.length };
}

export function flattenSearchHits(result: SiteSearchResult, limit = 8): SiteSearchHit[] {
  return result.ranked.slice(0, limit);
}
