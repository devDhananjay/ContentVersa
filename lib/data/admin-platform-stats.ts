import { RevenueSource } from "@prisma/client";
import { unstable_cache } from "next/cache";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";

export type PlatformAnalyticsData = {
  available: boolean;
  trackingSince?: string;
  dau: number;
  dauDelta: number | null;
  articles: number;
  articlesDelta: number | null;
  pageViews: number;
  pageViewsDelta: number | null;
  countries: number;
  countriesDelta: number | null;
  weeklyTraffic: { label: string; value: number }[];
};

export type RevenueBreakdownRow = {
  source: string;
  amount: number;
  label: string;
};

export type PlatformRevenueData = {
  available: boolean;
  otherCurrencyRecords: number;
  currency: string;
  mrr: number;
  mrrDelta: number | null;
  arr: number;
  arrDelta: number | null;
  payouts: number;
  payoutsDelta: number | null;
  activeSubs: number;
  activeSubsDelta: number | null;
  breakdown: RevenueBreakdownRow[];
};

const REVENUE_LABELS: Record<RevenueSource, string> = {
  SUBSCRIPTION: "Subscriptions",
  SPONSORED: "Sponsored articles",
  ADS: "Ads (Google)",
  TIP: "Tips",
  AFFILIATE: "Affiliate",
  PAID_CONTENT: "Paid content",
  NEWSLETTER: "Newsletter",
};

function pctDelta(current: number, previous: number): number | null {
  if (previous <= 0) return null;
  return Math.round(((current - previous) / previous) * 100);
}

function daysAgo(n: number): Date {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d;
}

function decimalToNumber(value: { toNumber?: () => number } | number | null | undefined): number {
  if (value == null) return 0;
  if (typeof value === "number") return value;
  if (typeof value.toNumber === "function") return value.toNumber();
  return Number(value) || 0;
}

const EMPTY_ANALYTICS: PlatformAnalyticsData = {
  available: false,
  dau: 0,
  dauDelta: 0,
  articles: 0,
  articlesDelta: 0,
  pageViews: 0,
  pageViewsDelta: 0,
  countries: 0,
  countriesDelta: 0,
  weeklyTraffic: Array.from({ length: 12 }, (_, i) => ({ label: `W${i + 1}`, value: 0 })),
};

const EMPTY_REVENUE: PlatformRevenueData = {
  available: false,
  otherCurrencyRecords: 0,
  currency: "INR",
  mrr: 0,
  mrrDelta: 0,
  arr: 0,
  arrDelta: 0,
  payouts: 0,
  payoutsDelta: 0,
  activeSubs: 0,
  activeSubsDelta: 0,
  breakdown: [
    { source: "SUBSCRIPTION", label: "Subscriptions", amount: 0 },
    { source: "SPONSORED", label: "Sponsored articles", amount: 0 },
    { source: "ADS", label: "Ads (Google)", amount: 0 },
    { source: "TIP", label: "Tips", amount: 0 },
  ],
};

type PlatformAnalyticsTotals = {
  trackingSince: Date | null;
  dau: number;
  dauPrevious: number;
  articles: number;
  articlesNewMonth: number;
  articlesNewPrevMonth: number;
  pageViews: number;
  readsWeek: number;
  readsPrevWeek: number;
  countries: number;
  usersMonth: number;
  usersPrevMonth: number;
  traffic: number[];
};

const loadPlatformAnalytics = unstable_cache(async (): Promise<PlatformAnalyticsData> => {
  const [totals] = await prisma.$queryRaw<PlatformAnalyticsTotals[]>`
    WITH events AS MATERIALIZED (
      SELECT "visitedAt", "visitorKey"
      FROM "SitePageView" WHERE "visitedAt" >= now() - interval '84 days'
    ), recent AS (
      SELECT count(DISTINCT "visitorKey") FILTER (WHERE "visitedAt" >= now() - interval '24 hours')::int AS dau,
        count(DISTINCT "visitorKey") FILTER (WHERE "visitedAt" >= now() - interval '48 hours' AND "visitedAt" < now() - interval '24 hours')::int AS "dauPrevious",
        count(*) FILTER (WHERE "visitedAt" >= now() - interval '30 days')::int AS "pageViews",
        count(*) FILTER (WHERE "visitedAt" >= now() - interval '60 days' AND "visitedAt" < now() - interval '30 days')::int AS "readsPrevWeek"
      FROM events
    ), weekly AS (
      SELECT floor(extract(epoch FROM (now() - "visitedAt")) / 604800)::int AS bucket, count(*)::int AS views
      FROM events GROUP BY 1
    )
    SELECT recent.*,
      (SELECT min("visitedAt") FROM "SitePageView") AS "trackingSince",
      (SELECT count(*)::int FROM "Blog" WHERE status = 'PUBLISHED') AS articles,
      (SELECT count(*)::int FROM "Blog" WHERE status = 'PUBLISHED' AND "publishedAt" >= now() - interval '30 days') AS "articlesNewMonth",
      (SELECT count(*)::int FROM "Blog" WHERE status = 'PUBLISHED' AND "publishedAt" >= now() - interval '60 days' AND "publishedAt" < now() - interval '30 days') AS "articlesNewPrevMonth",
      (SELECT count(*)::int FROM "User" WHERE "createdAt" >= now() - interval '30 days') AS countries,
      (SELECT count(*)::int FROM "User" WHERE "createdAt" >= now() - interval '60 days' AND "createdAt" < now() - interval '30 days') AS "usersPrevMonth",
      (SELECT array_agg(COALESCE(weekly.views, 0) ORDER BY weeks.bucket DESC)
        FROM generate_series(0, 11) AS weeks(bucket) LEFT JOIN weekly USING (bucket)) AS traffic
    FROM recent
  `;
  return {
    available: true,
    trackingSince: totals.trackingSince?.toISOString(),
    dau: totals.dau, dauDelta: pctDelta(totals.dau, totals.dauPrevious),
    articles: totals.articles, articlesDelta: pctDelta(totals.articlesNewMonth, totals.articlesNewPrevMonth),
    pageViews: totals.pageViews, pageViewsDelta: pctDelta(totals.pageViews, totals.readsPrevWeek),
    countries: totals.countries, countriesDelta: pctDelta(totals.countries, totals.usersPrevMonth),
    weeklyTraffic: totals.traffic.map((value, index) => ({ label: index === 11 ? "Latest" : `${11 - index}w ago`, value })),
  };
}, ["admin-platform-analytics-v3"], { revalidate: 120 });

export async function getPlatformAnalytics(): Promise<PlatformAnalyticsData> {
  if (!isDatabaseConfigured()) return EMPTY_ANALYTICS;
  try {
    return await loadPlatformAnalytics();
  } catch (err) {
    console.error("[platform analytics]", err);
    return EMPTY_ANALYTICS;
  }
}

async function sumRevenue(
  since: Date,
  until: Date | undefined,
  source?: RevenueSource
): Promise<number> {
  const result = await prisma.revenue.aggregate({
    where: {
      currency: "INR",
      ...(source ? { source } : {}),
      createdAt: until ? { gte: since, lt: until } : { gte: since },
    },
    _sum: { amount: true },
  });
  return decimalToNumber(result._sum.amount);
}

async function sumPayouts(since: Date, until?: Date): Promise<number> {
  const result = await prisma.payoutRequest.aggregate({
    where: {
      currency: "INR",
      status: { in: ["COMPLETED", "PAID", "APPROVED", "SUCCESS"] },
      createdAt: until ? { gte: since, lt: until } : { gte: since },
    },
    _sum: { amount: true },
  });
  return decimalToNumber(result._sum.amount);
}

export type ToolIntelligenceRow = {
  slug: string;
  opens: number;
  starts: number;
  completions: number;
  failures: number;
  downloads: number;
  avgDurationMs: number;
};

export type ToolIntelligenceSummary = {
  daysIncluded: number;
  totalEvents: number;
  totalOpens: number;
  totalStarts: number;
  totalCompletions: number;
  totalFailures: number;
  totalDownloads: number;
  avgDurationMs: number;
  searches: number;
  zeroResultSearches: number;
  searchResultClicks: number;
  audienceClicks: number;
  topTools: ToolIntelligenceRow[];
};

const EMPTY_TOOL_INTELLIGENCE: ToolIntelligenceSummary = {
  daysIncluded: 0,
  totalEvents: 0,
  totalOpens: 0,
  totalStarts: 0,
  totalCompletions: 0,
  totalFailures: 0,
  totalDownloads: 0,
  avgDurationMs: 0,
  searches: 0,
  zeroResultSearches: 0,
  searchResultClicks: 0,
  audienceClicks: 0,
  topTools: [],
};

const loadToolIntelligence = unstable_cache(async (days: number): Promise<ToolIntelligenceSummary> => {
  const cutoff = new Date();
  cutoff.setDate(cutoff.getDate() - days);
  const cutoffKey = `analytics.tools.daily.${cutoff.toISOString().slice(0, 10)}`;

  const buckets = await prisma.siteSetting.findMany({
    where: {
      key: { startsWith: "analytics.tools.daily.", gte: cutoffKey },
    },
    select: { valueJson: true },
    orderBy: { key: "desc" },
    take: days + 1,
  });

  if (buckets.length === 0) return EMPTY_TOOL_INTELLIGENCE;

  let totalEvents = 0;
  let totalOpens = 0;
  let totalStarts = 0;
  let totalCompletions = 0;
  let totalFailures = 0;
  let totalDownloads = 0;
  let durationSum = 0;
  let durationSamples = 0;
  let searches = 0;
  let zeroResultSearches = 0;
  let searchResultClicks = 0;
  let audienceClicks = 0;

  const toolMap = new Map<
    string,
    { opens: number; starts: number; completions: number; failures: number; downloads: number; durationSum: number; samples: number }
  >();

  for (const row of buckets) {
    if (!row.valueJson || typeof row.valueJson !== "object" || Array.isArray(row.valueJson)) {
      continue;
    }
    try {
      const parsed = row.valueJson as {
        events?: Record<string, number>;
        tools?: Record<
          string,
          {
            opens?: number;
            starts?: number;
            completions?: number;
            failures?: number;
            downloads?: number;
            totalDurationMs?: number;
            durationSamples?: number;
          }
        >;
        searches?: number;
        zeroResultSearches?: number;
      };

      for (const [event, count] of Object.entries(parsed.events ?? {})) {
        if (typeof count !== "number") continue;
        totalEvents += count;
        if (event === "tool_start" || event === "tool_started") totalStarts += count;
        if (event === "search_result_clicked") searchResultClicks += count;
        if (event === "audience_entry_clicked") audienceClicks += count;
      }
      if (typeof parsed.searches === "number") searches += parsed.searches;
      if (typeof parsed.zeroResultSearches === "number") {
        zeroResultSearches += parsed.zeroResultSearches;
      }

      for (const [slug, metrics] of Object.entries(parsed.tools ?? {})) {
        const entry = toolMap.get(slug) ?? {
          opens: 0,
          starts: 0,
          completions: 0,
          failures: 0,
          downloads: 0,
          durationSum: 0,
          samples: 0,
        };
        const opens = metrics.opens ?? 0;
        const completions = metrics.completions ?? 0;
        const failures = metrics.failures ?? 0;
        const downloads = metrics.downloads ?? 0;
        const dSum = metrics.totalDurationMs ?? 0;
        const dSamples = metrics.durationSamples ?? 0;

        entry.opens += opens;
        entry.starts += metrics.starts ?? 0;
        entry.completions += completions;
        entry.failures += failures;
        entry.downloads += downloads;
        entry.durationSum += dSum;
        entry.samples += dSamples;

        totalOpens += opens;
        totalCompletions += completions;
        totalFailures += failures;
        totalDownloads += downloads;
        durationSum += dSum;
        durationSamples += dSamples;

        toolMap.set(slug, entry);
      }
    } catch {
      // Ignore malformed daily JSON bucket
    }
  }

  const topTools: ToolIntelligenceRow[] = Array.from(toolMap.entries())
    .map(([slug, m]) => ({
      slug,
      opens: m.opens,
      starts: m.starts,
      completions: m.completions,
      failures: m.failures,
      downloads: m.downloads,
      avgDurationMs: m.samples > 0 ? Math.round(m.durationSum / m.samples) : 0,
    }))
    .sort((a, b) => b.completions + b.opens - (a.completions + a.opens))
    .slice(0, 15);

  return {
    daysIncluded: buckets.length,
    totalEvents,
    totalOpens,
    totalStarts,
    totalCompletions,
    totalFailures,
    totalDownloads,
    avgDurationMs: durationSamples > 0 ? Math.round(durationSum / durationSamples) : 0,
    searches,
    zeroResultSearches,
    searchResultClicks,
    audienceClicks,
    topTools,
  };
}, ["admin-tool-intelligence-v2"], { revalidate: 120 });

export async function getToolIntelligenceSummary(days = 14): Promise<ToolIntelligenceSummary> {
  if (!isDatabaseConfigured()) return EMPTY_TOOL_INTELLIGENCE;
  try {
    return await loadToolIntelligence(days);
  } catch (err) {
    console.error("[tool intelligence]", err);
    return EMPTY_TOOL_INTELLIGENCE;
  }
}

export async function getPlatformRevenue(): Promise<PlatformRevenueData> {
  if (!isDatabaseConfigured()) return EMPTY_REVENUE;

  try {
    const monthAgo = daysAgo(30);
    const twoMonthsAgo = daysAgo(60);

    const [
      payouts,
      payoutsPrev,
      activeSubs,
      activeSubsPrev,
      breakdownRows,
      otherCurrencyRecords,
    ] = await Promise.all([
      sumPayouts(monthAgo),
      sumPayouts(twoMonthsAgo, monthAgo),
      prisma.categorySubscription.count(),
      prisma.categorySubscription.count({
        where: { createdAt: { lt: monthAgo } },
      }),
      prisma.revenue.groupBy({
        by: ["source"],
        where: { currency: "INR", createdAt: { gte: monthAgo } },
        _sum: { amount: true },
      }),
      prisma.revenue.count({ where: { currency: { not: "INR" }, createdAt: { gte: monthAgo } } }),
    ]);

    const breakdownMap = new Map(
      breakdownRows.map((row) => [row.source, decimalToNumber(row._sum.amount)])
    );

    const breakdown: RevenueBreakdownRow[] = (
      ["SUBSCRIPTION", "SPONSORED", "ADS", "TIP"] as RevenueSource[]
    ).map((source) => ({
      source,
      label: REVENUE_LABELS[source],
      amount: breakdownMap.get(source) ?? 0,
    }));

    for (const row of breakdownRows) {
      if (!breakdown.some((b) => b.source === row.source)) {
        breakdown.push({
          source: row.source,
          label: REVENUE_LABELS[row.source] ?? row.source,
          amount: decimalToNumber(row._sum.amount),
        });
      }
    }

    const totalMonth = breakdown.reduce((sum, row) => sum + row.amount, 0);
    const mrrValue = totalMonth;
    const mrrPrevValue = await sumRevenue(twoMonthsAgo, monthAgo);

    return {
      available: true,
      otherCurrencyRecords,
      currency: "INR",
      mrr: mrrValue,
      mrrDelta: pctDelta(mrrValue, mrrPrevValue),
      arr: mrrValue * 12,
      arrDelta: pctDelta(mrrValue * 12, mrrPrevValue * 12),
      payouts,
      payoutsDelta: pctDelta(payouts, payoutsPrev),
      activeSubs,
      activeSubsDelta: pctDelta(activeSubs, activeSubsPrev),
      breakdown: breakdown.sort((a, b) => b.amount - a.amount),
    };
  } catch (err) {
    console.error("[platform revenue]", err);
    return EMPTY_REVENUE;
  }
}
