import { prisma, isDatabaseConfigured } from "@/lib/prisma";
import type { CricketNewsDetail, CricketNewsItem } from "./types";

export const SPORTS_NEWS_ARTICLE_PREFIX = "sports:news:article:";

const SPORTS_NEWS_REPORT_PREFIX = "sports:news:report:";

type StoredCricketArticle = CricketNewsDetail & {
  sourceUrl?: string;
};

export async function persistCricketNewsItems(items: CricketNewsItem[]): Promise<CricketNewsItem[]> {
  if (!items.length || !isDatabaseConfigured()) return [];

  try {
    const saved = await Promise.all(
      items.slice(0, 40).map(async (item) => {
        const numericId = Math.abs(item.id);
        if (!Number.isSafeInteger(numericId) || numericId <= 0 || !item.headline ||
            !Number.isFinite(Date.parse(item.publishedAt))) return null;
        const cacheKey = `${SPORTS_NEWS_ARTICLE_PREFIX}${numericId}`;
        const existing = await prisma.sportsApiCache.findUnique({
          where: { cacheKey },
          select: { payload: true },
        });
        const prev = existing?.payload as Partial<StoredCricketArticle> | null;
        const content =
          Array.isArray(prev?.content) && prev.content.length > 0
            ? prev.content
            : item.intro
              ? [item.intro]
              : [item.headline];

        const payload: StoredCricketArticle = {
          id: numericId,
          headline: item.headline,
          intro: item.intro || prev?.intro || "",
          context: item.context || prev?.context,
          storyType: item.storyType || prev?.storyType || "Cricket",
          imageUrl: item.imageUrl || prev?.imageUrl,
          publishedAt: item.publishedAt,
          source: item.source || prev?.source,
          sourceUrl: item.href?.startsWith("http") ? item.href : prev?.sourceUrl,
          content,
        };

        const record = await prisma.sportsApiCache.upsert({
          where: { cacheKey },
          create: {
            cacheKey,
            endpoint: "sports-news-article",
            payload: payload as object,
            syncedAt: new Date(),
          },
          update: {
            payload: payload as object,
          },
          select: { syncedAt: true },
        });
        const { content: _content, sourceUrl: _sourceUrl, ...brief } = payload;
        return { ...brief, addedAt: record.syncedAt.toISOString() };
      })
    );
    return saved.filter((item) => item !== null);
  } catch (err) {
    console.error("[sports news-db] persist failed", err);
    return [];
  }
}

export async function persistCricketNewsReport(detail: CricketNewsDetail, sourceUrl?: string) {
  const cacheKey = `${SPORTS_NEWS_REPORT_PREFIX}${detail.id}`;
  const payload = { ...detail, sourceUrl } as object;
  await prisma.sportsApiCache.createMany({
    data: [{ cacheKey, endpoint: "sports-news-report", payload, syncedAt: new Date() }],
    skipDuplicates: true,
  });
}

export async function getStoredCricketNewsReports(limit = 30): Promise<CricketNewsItem[]> {
  if (!isDatabaseConfigured()) return [];
  const rows = await prisma.sportsApiCache.findMany({
    where: { endpoint: "sports-news-report" },
    orderBy: { syncedAt: "desc" },
    take: Math.max(200, limit),
    select: { payload: true, syncedAt: true },
  });
  return rows.flatMap(({ payload, syncedAt }) => {
    const data = payload as Partial<StoredCricketArticle> | null;
    if (!isPublishedReport(data)) return [];
    const { id, headline, intro = "", context, storyType, imageUrl, publishedAt } = data;
    return [{ id, headline, intro, context, storyType, imageUrl, publishedAt, addedAt: syncedAt.toISOString() }];
  }).sort((a, b) => b.addedAt.localeCompare(a.addedAt) || b.publishedAt.localeCompare(a.publishedAt)).slice(0, limit);
}

function isPublishedReport(data: Partial<StoredCricketArticle> | null | undefined): data is StoredCricketArticle {
  return Boolean(data && Number.isSafeInteger(data.id) && Number(data.id) > 0 && data.headline?.trim() &&
    Number.isFinite(Date.parse(data.publishedAt ?? "")) && Date.parse(data.publishedAt ?? "") <= Date.now() &&
    Array.isArray(data.content) && data.content.length >= 2 &&
    data.content.every((paragraph) => typeof paragraph === "string" && paragraph.trim()));
}

export async function getStoredCricketNewsReportIds(ids: number[]) {
  const rows = await prisma.sportsApiCache.findMany({
    where: { cacheKey: { in: ids.map((id) => `${SPORTS_NEWS_REPORT_PREFIX}${id}`) } },
    select: { cacheKey: true },
  });
  return new Set(rows.map(({ cacheKey }) => Number(cacheKey.slice(SPORTS_NEWS_REPORT_PREFIX.length))));
}

export async function getStoredCricketNewsList(limit = 30): Promise<CricketNewsItem[]> {
  if (!isDatabaseConfigured()) return [];
  try {
    const rows = await prisma.sportsApiCache.findMany({
      where: { cacheKey: { startsWith: SPORTS_NEWS_ARTICLE_PREFIX } },
      orderBy: { updatedAt: "desc" },
      take: limit,
      select: { payload: true, syncedAt: true },
    });
    const items: CricketNewsItem[] = [];
    for (const row of rows) {
      const data = row.payload as Partial<StoredCricketArticle> | null;
      if (!data?.id || !data.headline || !data.publishedAt) continue;
      items.push({
        id: Math.abs(data.id),
        headline: data.headline,
        intro: data.intro ?? "",
        context: data.context,
        storyType: data.storyType,
        imageUrl: data.imageUrl,
        publishedAt: data.publishedAt,
        addedAt: row.syncedAt.toISOString(),
        source: data.source,
      });
    }
    return items.sort((a, b) => b.publishedAt.localeCompare(a.publishedAt));
  } catch (err) {
    console.error("[sports news-db] list failed", err);
    return [];
  }
}

export async function getStoredCricketNewsById(
  id: number
): Promise<StoredCricketArticle | null> {
  if (!Number.isFinite(id) || id <= 0 || !isDatabaseConfigured()) return null;
  try {
    const keys = [SPORTS_NEWS_REPORT_PREFIX, SPORTS_NEWS_ARTICLE_PREFIX].map((prefix) => `${prefix}${id}`);
    const rows = await prisma.sportsApiCache.findMany({
      where: { cacheKey: { in: keys } },
      select: { cacheKey: true, payload: true, syncedAt: true },
    });
    for (const key of keys) {
      const record = rows.find(({ cacheKey }) => cacheKey === key);
      const data = record?.payload as StoredCricketArticle | undefined;
      if (!record || !data?.headline || !Number.isFinite(Date.parse(data.publishedAt))) continue;
      if (key === keys[0] && !isPublishedReport(data)) continue;
      const { id: articleId, headline, intro, context, storyType, imageUrl, publishedAt, source, matchHref, content } = data;
      const fullStory = key === keys[0];
      return { id: articleId, headline, intro, context, storyType, imageUrl, publishedAt, addedAt: record.syncedAt.toISOString(), source, matchHref, fullStory, content: fullStory ? content : [intro || headline] };
    }
    return null;
  } catch (err) {
    console.error("[sports news-db] read failed", id, err);
    return null;
  }
}
