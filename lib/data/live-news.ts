/**
 * Home "Live News" — TOI RSS headlines + matched ContentVerse briefings.
 */

import { getNewsRecommendationCategory } from "@/lib/seo/content-recommendations";
import { unstable_cache } from "next/cache";
import { prisma, isDatabaseConfigured, safeDbQuery } from "@/lib/prisma";
import {
  fetchToiRssHeadlines,
  TOI_RSS_FEEDS,
  toiSourceKey,
  type ToiRssItem,
} from "@/lib/seo/toi-rss";
import { getNewsEditorialCover, getNewsSourceUrl } from "@/lib/seo/news-editorial-cover";
import { toiNonReportingBriefingFilters, toiReportingArticleId } from "@/lib/seo/toi-article-fetch";
import { getCricketRssNews } from "@/lib/sports/espn-news";
import { tokenizeSearch } from "@/lib/search/smart-match";

export type LiveNewsCard = {
  id: string;
  title: string;
  href: string;
  excerpt: string;
  categoryLabel: string;
  feedLabel: string;
  /** Stable filter key: entertainment | india | business | cricket | … | briefing */
  feedKey: string;
  topicCategory?: string;
  publishedAt: string;
  hasBriefing: boolean;
  isExternal: boolean;
  imageUrl?: string | null;
};

export type NewsDeskPayload = {
  items: LiveNewsCard[];
  /** Top trending keywords derived from recent briefing titles */
  trendingKeywords: string[];
  filters: { key: string; label: string; count: number }[];
  total: number;
  sinceHours: number;
};

const FEED_LABELS: Record<string, string> = {
  entertainment: "Entertainment",
  latest: "Latest",
  top: "Top stories",
  india: "India",
  lifestyle: "Lifestyle",
  cricket: "Cricket",
  business: "Business",
  sports: "Sports",
  world: "World",
};

function feedLabel(key: string): string {
  return FEED_LABELS[key] ?? key;
}

type ToiBlogRow = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  coverImage: string | null;
  metaKeywords: string | null;
  publishedAt: Date | null;
  createdAt: Date;
  category: { name: string; slug: string } | null;
};

async function loadToiBriefings(
  limit: number,
  options?: { sinceHours?: number }
): Promise<ToiBlogRow[]> {
  if (!isDatabaseConfigured()) return [];
  const since =
    options?.sinceHours && options.sinceHours > 0
      ? new Date(Date.now() - options.sinceHours * 3_600_000)
      : undefined;
  return safeDbQuery([] as ToiBlogRow[], () =>
    prisma.blog.findMany({
      where: {
        status: "PUBLISHED",
        author: { banned: false },
        metaKeywords: { contains: "toi-rewrite" },
        NOT: toiNonReportingBriefingFilters,
        ...(since
          ? {
              OR: [
                { publishedAt: { gte: since } },
                { publishedAt: null, createdAt: { gte: since } },
              ],
            }
          : {}),
      },
      orderBy: [{ publishedAt: "desc" }, { createdAt: "desc" }],
      take: limit,
      select: {
        id: true,
        slug: true,
        title: true,
        excerpt: true,
        coverImage: true,
        metaKeywords: true,
        publishedAt: true,
        createdAt: true,
        category: { select: { name: true, slug: true } },
      },
    }),
    "live-news"
  );
}

function sourceKeyFromKeywords(meta: string | null): string | null {
  if (!meta) return null;
  const m = meta.match(/\btoi:[a-f0-9]{16}\b/i);
  return m?.[0]?.toLowerCase() ?? null;
}

function feedKeyFromKeywords(meta: string | null): string | null {
  if (!meta) return null;
  const m = meta.match(/\btoi-feed:([a-z0-9_-]+)\b/i);
  return m?.[1]?.toLowerCase() ?? null;
}

/** Generic / calendar noise — never show as "trending". */
const TREND_NOISE = new Set([
  "october",
  "november",
  "december",
  "january",
  "february",
  "march",
  "april",
  "may",
  "june",
  "july",
  "august",
  "september",
  "monday",
  "tuesday",
  "wednesday",
  "thursday",
  "friday",
  "saturday",
  "sunday",
  "today",
  "family",
  "film",
  "movie",
  "films",
  "movies",
  "video",
  "report",
  "update",
  "live",
  "news",
  "india",
  "indian",
  "delhi",
  "mumbai",
  "after",
  "before",
  "about",
  "with",
  "from",
  "says",
  "said",
  "year",
  "years",
  "days",
  "week",
  "weeks",
  "court",
  "case",
  "police",
]);

/**
 * Prefer full people / topic phrases (kept together), longest first.
 * Matched case-insensitively inside titles.
 */
const KNOWN_TREND_PHRASES = [
  "tiger shroff",
  "salman khan",
  "shahrukh khan",
  "shah rukh khan",
  "deepika padukone",
  "ranveer singh",
  "alia bhatt",
  "katrina kaif",
  "rashmika mandanna",
  "rajinikanth",
  "allu arjun",
  "rahul gandhi",
  "narendra modi",
  "amit shah",
  "virat kohli",
  "rohit sharma",
  "ms dhoni",
  "shreyas iyer",
  "lawrence bishnoi",
  "priyanka chopra",
  "nick jonas",
  "ajay devgn",
  "tabu",
  "vijay deverakonda",
  "jailer 2",
  "box office",
  "world cup",
  "asian para games",
  "jio ipo",
  "donald trump",
  "elon musk",
].sort((a, b) => b.length - a.length);

function titleCasePhrase(phrase: string): string {
  return phrase
    .split(/\s+/)
    .map((w) => {
      if (/^[0-9]/.test(w)) return w.toUpperCase();
      if (w.length <= 2 && w === w.toLowerCase()) return w.toUpperCase();
      return w.charAt(0).toUpperCase() + w.slice(1);
    })
    .join(" ");
}

function isNoisePhrase(phrase: string): boolean {
  const parts = phrase.toLowerCase().split(/\s+/).filter(Boolean);
  if (!parts.length) return true;
  if (parts.every((p) => TREND_NOISE.has(p))) return true;
  if (parts.length === 1 && TREND_NOISE.has(parts[0]!)) return true;
  return false;
}

/**
 * Top trending chips: multi-word names/topics first (e.g. "Tiger Shroff"),
 * not broken tokens like "Tiger" + "Shroff".
 */
export function extractTrendingKeywords(
  titles: string[],
  topN = 5
): string[] {
  const counts = new Map<string, number>();

  const bump = (raw: string, weight = 1) => {
    const key = raw.toLowerCase().replace(/\s+/g, " ").trim();
    if (key.length < 3 || isNoisePhrase(key)) return;
    counts.set(key, (counts.get(key) ?? 0) + weight);
  };

  for (const title of titles) {
    const lower = title.toLowerCase();
    const seenInTitle = new Set<string>();

    for (const phrase of KNOWN_TREND_PHRASES) {
      if (!lower.includes(phrase) || seenInTitle.has(phrase)) continue;
      seenInTitle.add(phrase);
      bump(phrase, 3);
    }

    // Proper-case runs: "Tiger Shroff", "James Dyson Award" (2–3 tokens)
    const properRuns = title.matchAll(
      /\b([A-Z][a-z]+(?:\s+[A-Z][a-z]+){1,2})\b/g
    );
    for (const m of properRuns) {
      const phrase = (m[1] || "").toLowerCase();
      if (seenInTitle.has(phrase) || isNoisePhrase(phrase)) continue;
      // Skip if already counted as part of a longer known phrase
      if (
        [...seenInTitle].some(
          (s) => s.includes(phrase) && s.length > phrase.length
        )
      ) {
        continue;
      }
      seenInTitle.add(phrase);
      bump(phrase, phrase.split(" ").length >= 2 ? 2 : 1);
    }
  }

  // Drop single-token entries when a multi-word phrase containing them ranks higher
  const ranked = [...counts.entries()].sort(
    (a, b) =>
      b[1] - a[1] ||
      b[0].split(" ").length - a[0].split(" ").length ||
      a[0].localeCompare(b[0])
  );

  const picked: string[] = [];
  for (const [phrase] of ranked) {
    if (picked.length >= topN) break;
    const tokens = phrase.split(" ");
    if (
      tokens.length === 1 &&
      picked.some((p) => p.toLowerCase().split(" ").includes(phrase))
    ) {
      continue;
    }
    if (
      tokens.length >= 2 &&
      picked.some((p) => phrase.includes(p.toLowerCase()) && p.includes(" "))
    ) {
      // Prefer already-picked longer/similar; skip near-duplicates
      continue;
    }
    picked.push(titleCasePhrase(phrase));
  }

  return picked;
}

function buildDeskFilters(items: LiveNewsCard[]) {
  const counts = new Map<string, number>();
  for (const item of items) {
    const key = item.feedKey || "other";
    counts.set(key, (counts.get(key) ?? 0) + 1);
    if (item.topicCategory && item.topicCategory !== key) {
      counts.set(item.topicCategory, (counts.get(item.topicCategory) ?? 0) + 1);
    }
  }
  const filters = [...counts.entries()]
    .map(([key, count]) => ({
      key,
      label: key === "briefing" ? "Briefing" : feedLabel(key),
      count,
    }))
    .sort((a, b) => b.count - a.count);
  return [{ key: "all", label: "All", count: items.length }, ...filters];
}

function buildCards(
  rss: ToiRssItem[],
  briefs: ToiBlogRow[],
  limit: number
): LiveNewsCard[] {
  const briefSourceKeys = new Set<string>();
  const cards: LiveNewsCard[] = [];

  for (const brief of briefs) {
    const sourceKey = sourceKeyFromKeywords(brief.metaKeywords);
    if (sourceKey) briefSourceKeys.add(sourceKey);
    const fk =
      feedKeyFromKeywords(brief.metaKeywords) ||
      brief.category?.slug ||
      "briefing";
    cards.push({
      id: brief.id,
      title: brief.title,
      href: `/blog/${brief.slug}`,
      excerpt: (brief.excerpt || "").slice(0, 140),
      categoryLabel: brief.category?.name ?? "India",
      feedLabel: feedLabel(fk),
      feedKey: fk,
      publishedAt:
        brief.publishedAt?.toISOString() || brief.createdAt.toISOString(),
      hasBriefing: true,
      isExternal: false,
      imageUrl: getNewsEditorialCover({ title: brief.title, category: brief.category?.slug, sourceUrl: getNewsSourceUrl(brief.metaKeywords), coverImage: brief.coverImage }),
    });
  }

  for (const item of rss) {
    if (!toiReportingArticleId(item.link)) continue;
    const key = toiSourceKey(item.link);
    if (briefSourceKeys.has(key)) continue;
    const publishedAt = item.publishedAt ?? "";
    cards.push({
      id: `rss-${key}`,
      title: item.title,
      href: "/news",
      excerpt: (
        item.description ||
        "Live headline — ContentVerse briefing updating shortly."
      ).slice(0, 140),
      categoryLabel: feedLabel(item.feedKey),
      feedLabel: feedLabel(item.feedKey),
      feedKey: item.feedKey,
      publishedAt: Number.isFinite(Date.parse(publishedAt)) ? publishedAt : "",
      hasBriefing: false,
      isExternal: false,
      imageUrl: getNewsEditorialCover({ title: item.title, sourceUrl: item.link, coverImage: item.imageUrl }),
    });
  }

  return cards
    .sort(
      (a, b) =>
        (Date.parse(b.publishedAt) || 0) - (Date.parse(a.publishedAt) || 0)
    )
    .slice(0, limit);
}

async function fetchLiveNewsUncached(
  limit: number,
  options?: { briefLimit?: number; sinceHours?: number; maxRss?: number }
): Promise<LiveNewsCard[]> {
  const briefLimit = options?.briefLimit ?? Math.max(limit, 12);
  const maxRss = options?.maxRss ?? Math.max(limit, 10);
  const [rss, briefs] = await Promise.all([
    fetchToiRssHeadlines({
      maxPerFeed: 4,
      maxTotal: maxRss,
    }).catch(() => [] as ToiRssItem[]),
    loadToiBriefings(briefLimit, { sinceHours: options?.sinceHours }),
  ]);

  if (rss.length === 0 && briefs.length === 0) {
    return [];
  }

  return buildCards(rss, briefs, limit);
}

/** Cached ~3 min so home stays snappy while still feeling live. */
export async function getLiveNewsForHome(limit = 8): Promise<LiveNewsCard[]> {
  const cached = unstable_cache(
    () => fetchLiveNewsUncached(limit),
    [`live-news-home-v8-${limit}`],
    { revalidate: 120, tags: ["live-news"] }
  );
  try {
    return await cached();
  } catch (err) {
    console.warn("[live-news] cache/fetch failed", err);
    return fetchLiveNewsUncached(limit).catch(() => []);
  }
}

const NEWS_DESK_MONTH_HOURS = 24 * 30;

function newsDesk(metaKeywords?: string | null, category?: string | null): string | undefined {
  const source = getNewsSourceUrl(metaKeywords);
  const desk = source?.match(/^https:\/\/[^/]+\/([^/]+)\//)?.[1];
  return desk && desk !== "articleshow" ? desk : category === "lifestyle" ? undefined : category ?? undefined;
}

export async function getRelatedNewsBriefings(input: {
  slug: string;
  title: string;
  category?: string | null;
  metaKeywords?: string | null;
}) {
  const loadRecent = () => loadToiBriefings(180, { sinceHours: NEWS_DESK_MONTH_HOURS });
  const cachedRecent = unstable_cache(
    loadRecent,
    ["related-news-recent-v1"],
    { revalidate: 300, tags: ["live-news"] },
  );
  const briefings = await cachedRecent().catch(() => loadRecent().catch(() => []));
  const currentSource = sourceKeyFromKeywords(input.metaKeywords ?? null);
  const topic = newsDesk(input.metaKeywords, input.category);
  const terms = new Set(tokenizeSearch(input.title).filter((word) => word.length >= 4 && !/^\d+$/.test(word)));
  const ranked = briefings
    .filter((brief) => brief.slug !== input.slug && (!currentSource || currentSource !== sourceKeyFromKeywords(brief.metaKeywords)))
    .map((brief) => {
      const overlap = [...new Set(tokenizeSearch(brief.title))].filter((word) => terms.has(word)).length;
      const sameDesk = Boolean(topic && topic === newsDesk(brief.metaKeywords, brief.category?.slug));
      return { brief, score: overlap >= 2 || sameDesk ? overlap + Number(sameDesk) * 2 : 0 };
    })
    .sort((a, b) => b.score - a.score);
  const related = ranked.filter(({ score }) => score > 0);
  return {
    related: related.length > 0,
    articles: (related.length ? related : ranked).slice(0, 3).map(({ brief }) => ({
      slug: brief.slug,
      href: `/blog/${brief.slug}`,
      title: brief.title,
      excerpt: brief.excerpt,
    })),
  };
}

/**
 * Same trending chips as /news — derived from briefing titles (not Google Trends).
 * Cached so the home hero can reuse them without re-scanning the desk.
 */
export async function getNewsTrendingKeywords(topN = 5): Promise<string[]> {
  const cached = unstable_cache(
    async () => {
      const briefings = await loadToiBriefings(600, { sinceHours: NEWS_DESK_MONTH_HOURS });
      return extractTrendingKeywords(briefings.map((item) => item.title), topN);
    },
    [`news-trending-keywords-v3-${topN}`],
    { revalidate: 300, tags: ["live-news"] }
  );
  try {
    return await cached();
  } catch (err) {
    console.warn("[live-news] trending keywords failed", err);
    return [];
  }
}

/**
 * Full news desk for /news — last ~30 days of TOI briefings + live RSS,
 * with trending keywords and category filter counts for the UI.
 */
export async function getNewsDesk(limit = 600): Promise<NewsDeskPayload> {
  const sinceHours = NEWS_DESK_MONTH_HOURS;
  const [localCards, cricketHeadlines] = await Promise.all([
    fetchLiveNewsUncached(limit, {
      briefLimit: Math.max(limit, 600),
      sinceHours,
      maxRss: 24,
    }),
    getCricketRssNews(),
  ]);
  const cricketCards = cricketHeadlines.slice(0, 12).flatMap((item): LiveNewsCard[] =>
    item.href ? [{
      id: `cricket-${item.id}`,
      title: item.headline,
      href: item.href,
      excerpt: "",
      categoryLabel: "Cricket",
      feedLabel: "Cricket",
      feedKey: "cricket",
      imageUrl: item.imageUrl,
      publishedAt: item.publishedAt,
      hasBriefing: false,
      isExternal: true,
    }] : []
  );
  const cards = [...localCards, ...cricketCards]
    .sort((a, b) => Date.parse(b.publishedAt || "1970-01-01") - Date.parse(a.publishedAt || "1970-01-01"))
    .slice(0, limit);
  const rawItems = cards.map((card) => ({
    ...card,
    topicCategory: getNewsRecommendationCategory(card.title, card.excerpt),
  }));

  // Keep astrology/horoscope/tarot from flooding the top 24 cards on /news All.
  const isAstro = (c: { title: string; feedKey: string }) =>
    /\b(horoscope|tarot|numerology|rashifal|zodiac|panchang)\b/i.test(c.title) ||
    c.feedKey === "astrology";
  const topPrimary: typeof rawItems = [];
  const topAstro: typeof rawItems = [];
  const overflowAstro: typeof rawItems = [];
  for (const item of rawItems) {
    if (isAstro(item)) {
      if (topAstro.length < 2) topAstro.push(item);
      else overflowAstro.push(item);
    } else {
      topPrimary.push(item);
    }
  }
  const items = [...topPrimary.slice(0, 22), ...topAstro, ...topPrimary.slice(22), ...overflowAstro];
  const trendingKeywords = extractTrendingKeywords(
    items.filter((i) => i.hasBriefing).map((i) => i.title),
    5
  );
  return {
    items,
    trendingKeywords,
    filters: buildDeskFilters(items),
    total: items.length,
    sinceHours,
  };
}

export function liveNewsFeedKeys(): string[] {
  return TOI_RSS_FEEDS.map((f) => f.key);
}
