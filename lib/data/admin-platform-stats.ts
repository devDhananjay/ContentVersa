import { BlogStatus, RevenueSource } from "@prisma/client";
import { prisma, isDatabaseConfigured } from "@/lib/prisma";

export type PlatformAnalyticsData = {
  dau: number;
  dauDelta: number;
  articles: number;
  articlesDelta: number;
  pageViews: number;
  pageViewsDelta: number;
  countries: number;
  countriesDelta: number;
  weeklyTraffic: { label: string; value: number }[];
};

export type RevenueBreakdownRow = {
  source: string;
  amount: number;
  label: string;
};

export type PlatformRevenueData = {
  currency: string;
  mrr: number;
  mrrDelta: number;
  arr: number;
  arrDelta: number;
  payouts: number;
  payoutsDelta: number;
  activeSubs: number;
  activeSubsDelta: number;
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

function pctDelta(current: number, previous: number): number {
  if (previous <= 0) return current > 0 ? 100 : 0;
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

async function countActiveVisitors(since: Date, until?: Date) {
  return prisma.siteVisitor.count({
    where: {
      lastSeen: until ? { gte: since, lt: until } : { gte: since },
    },
  });
}

async function getWeeklyTraffic(): Promise<{ label: string; value: number }[]> {
  const weeks: { label: string; value: number }[] = [];
  const now = new Date();

  for (let i = 11; i >= 0; i--) {
    const weekEnd = new Date(now);
    weekEnd.setHours(0, 0, 0, 0);
    weekEnd.setDate(weekEnd.getDate() - i * 7);
    const weekStart = new Date(weekEnd);
    weekStart.setDate(weekStart.getDate() - 7);

    const value = await prisma.siteVisitor.count({
      where: { lastSeen: { gte: weekStart, lt: weekEnd } },
    });

    weeks.push({ label: `W${12 - i}`, value });
  }

  return weeks;
}

async function countDistinctLocations(): Promise<number> {
  const rows = await prisma.profile.findMany({
    where: { location: { not: null } },
    select: { location: true },
    take: 5000,
  });
  const set = new Set(
    rows
      .map((r) => r.location?.trim().toLowerCase())
      .filter((v): v is string => Boolean(v && v.length > 1))
  );
  return set.size;
}

const EMPTY_ANALYTICS: PlatformAnalyticsData = {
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

export async function getPlatformAnalytics(): Promise<PlatformAnalyticsData> {
  if (!isDatabaseConfigured()) return EMPTY_ANALYTICS;

  try {
    const dayAgo = daysAgo(1);
    const twoDaysAgo = daysAgo(2);
    const weekAgo = daysAgo(7);
    const twoWeeksAgo = daysAgo(14);
    const monthAgo = daysAgo(30);
    const twoMonthsAgo = daysAgo(60);

    const [
      dau,
      dauPrev,
      articles,
      articlesNewMonth,
      articlesNewPrevMonth,
      blogViews,
      reelViews,
      readsWeek,
      readsPrevWeek,
      countries,
      usersMonth,
      usersPrevMonth,
      weeklyTraffic,
    ] = await Promise.all([
      countActiveVisitors(dayAgo),
      countActiveVisitors(twoDaysAgo, dayAgo),
      prisma.blog.count({ where: { status: BlogStatus.PUBLISHED } }),
      prisma.blog.count({
        where: { status: BlogStatus.PUBLISHED, publishedAt: { gte: monthAgo } },
      }),
      prisma.blog.count({
        where: {
          status: BlogStatus.PUBLISHED,
          publishedAt: { gte: twoMonthsAgo, lt: monthAgo },
        },
      }),
      prisma.blog.aggregate({ _sum: { views: true } }),
      prisma.reel.aggregate({ where: { status: "PUBLISHED" }, _sum: { views: true } }),
      prisma.readingHistory.count({ where: { readAt: { gte: weekAgo } } }),
      prisma.readingHistory.count({
        where: { readAt: { gte: twoWeeksAgo, lt: weekAgo } },
      }),
      countDistinctLocations(),
      prisma.user.count({ where: { createdAt: { gte: monthAgo } } }),
      prisma.user.count({
        where: { createdAt: { gte: twoMonthsAgo, lt: monthAgo } },
      }),
      getWeeklyTraffic(),
    ]);

    const pageViews = (blogViews._sum.views ?? 0) + (reelViews._sum.views ?? 0);

    return {
      dau,
      dauDelta: pctDelta(dau, dauPrev),
      articles,
      articlesDelta: pctDelta(articlesNewMonth, articlesNewPrevMonth),
      pageViews,
      pageViewsDelta: pctDelta(readsWeek, readsPrevWeek),
      countries,
      countriesDelta: pctDelta(usersMonth, usersPrevMonth),
      weeklyTraffic,
    };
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

export async function getToolIntelligenceSummary(days = 14): Promise<ToolIntelligenceSummary> {
  if (!isDatabaseConfigured()) return EMPTY_TOOL_INTELLIGENCE;

  try {
    const cutoff = new Date();
    cutoff.setDate(cutoff.getDate() - days);
    const cutoffKey = `analytics.tools.daily.${cutoff.toISOString().slice(0, 10)}`;

    const settings = await prisma.siteSetting.findMany({
      where: {
        key: { startsWith: "analytics.tools.daily." },
      },
      orderBy: { key: "desc" },
      take: Math.max(days, 30),
    });

    const filtered = settings.filter((row) => row.key >= cutoffKey);
    if (filtered.length === 0) return EMPTY_TOOL_INTELLIGENCE;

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

    for (const row of filtered) {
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
      daysIncluded: filtered.length,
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
      mrr,
      mrrPrev,
      payouts,
      payoutsPrev,
      activeSubs,
      activeSubsPrev,
      breakdownRows,
    ] = await Promise.all([
      sumRevenue(monthAgo, undefined, "SUBSCRIPTION"),
      sumRevenue(twoMonthsAgo, monthAgo, "SUBSCRIPTION"),
      sumPayouts(monthAgo),
      sumPayouts(twoMonthsAgo, monthAgo),
      prisma.categorySubscription.count(),
      prisma.categorySubscription.count({
        where: { createdAt: { lt: monthAgo } },
      }),
      prisma.revenue.groupBy({
        by: ["source"],
        where: { createdAt: { gte: monthAgo } },
        _sum: { amount: true },
      }),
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
    const mrrValue = mrr > 0 ? mrr : totalMonth;
    const mrrPrevValue =
      mrrPrev > 0 ? mrrPrev : await sumRevenue(twoMonthsAgo, monthAgo);

    return {
      currency: "INR",
      mrr: mrrValue,
      mrrDelta: pctDelta(mrrValue, mrrPrevValue),
      arr: mrrValue * 12,
      arrDelta: pctDelta(mrrValue * 12, mrrPrevValue * 12),
      payouts,
      payoutsDelta: pctDelta(payouts, payoutsPrev),
      activeSubs,
      activeSubsDelta: pctDelta(activeSubs - activeSubsPrev, activeSubsPrev),
      breakdown: breakdown.sort((a, b) => b.amount - a.amount),
    };
  } catch (err) {
    console.error("[platform revenue]", err);
    return EMPTY_REVENUE;
  }
}
