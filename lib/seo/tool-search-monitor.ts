import "server-only";
import { unstable_cache } from "next/cache";
import { readSettingJson } from "@/lib/admin/expansion-store";
import {
  isSearchConsoleConfigured,
  querySearchConsole,
  searchConsoleProperty,
  searchReportWindow,
  type SearchRange,
  type SearchRow,
} from "@/lib/analytics/search-console";
import { buildToolsSitemapEntries } from "@/lib/data/sitemap-urls";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { SITE } from "@/lib/seo";
import { getTopToolQueries, type ToolSearchQuery } from "@/lib/seo/tool-query-coverage";

const REPORT_KEY = "seo.tools.search-monitor.v1";
const ROW_LIMIT = 5_000;
const MIN_WEEKLY_IMPRESSIONS = 20;
const MIN_IMPRESSION_GAIN = 10;

type Metrics = Omit<SearchRow, "keys">;
type ToolMetrics = Metrics & { path: string };
type ToolCoverage = {
  path: string;
  metrics: Metrics | null;
  previousMetrics?: Metrics | null;
  queries?: ToolSearchQuery[];
};

type Opportunity = ToolMetrics & {
  query: string;
  previousImpressions: number | null;
  reason: "rising" | "new" | "low-ctr";
};

type SearchReport = {
  property: string;
  generatedAt: string;
  site: Metrics | null;
  period: ReturnType<typeof searchReportWindow>;
  previousPeriod?: SearchRange;
  trendPeriod: ReturnType<typeof searchReportWindow>;
  comparisonPeriod: ReturnType<typeof searchReportWindow>;
  pages: ToolMetrics[];
  opportunities: Opportunity[];
  eligiblePages?: number;
  pagesWithData?: number;
  coverage?: ToolCoverage[];
  queryDataAvailable?: boolean;
};

export async function getToolSearchMonitorReport() {
  const report = await readSettingJson<SearchReport | null>(REPORT_KEY, null);
  return report?.property === searchConsoleProperty() ? report : null;
}

function escapedRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

async function getToolSearchScope() {
  const sitemap = await buildToolsSitemapEntries();
  const origin = new URL(SITE.url).origin;
  const allowed = new Map(sitemap.map(({ url }) => [url, new URL(url).pathname]));
  const roots = [...new Set([...allowed.values()].map((path) => path.replace(/^\/hi\//, "/").split("/")[1]))];
  const pageFilter = roots.length ? {
    operator: "includingRegex",
    expression: `^${escapedRegex(origin)}/(hi/)?(${roots.map(escapedRegex).join("|")})(/|$)`,
  } as const : undefined;
  return { allowed, pageFilter };
}

function toolPageMetrics(rows: SearchRow[], allowed: Map<string, string>): ToolMetrics[] {
  return rows.flatMap(({ keys, ...metrics }) => {
    const path = allowed.get(keys[0]);
    return path ? [{ ...metrics, path }] : [];
  });
}

export function searchMetricsTag(property: string, period: SearchRange) {
  return `seo-search:${property}:${period.startDate}:${period.endDate}`;
}

export async function getSearchPerformanceForRange(property: string, period: SearchRange) {
  const dataState = period.endDate > searchReportWindow().endDate ? "all" : "final";
  return unstable_cache(async () => {
    const { allowed, pageFilter } = await getToolSearchScope();
    const [siteRows, toolRows] = await Promise.all([
      querySearchConsole(property, { ...period, dataState, rowLimit: 1 }),
      pageFilter ? querySearchConsole(property, { ...period, dataState, pageFilter, dimensions: ["page"], rowLimit: ROW_LIMIT }) : [],
    ]);
    return {
      site: siteRows.at(0) ?? null,
      pages: toolPageMetrics(toolRows, allowed).slice(0, 25),
      generatedAt: new Date().toISOString(),
    };
  }, [searchMetricsTag(property, period), dataState], {
    revalidate: 600,
    tags: [searchMetricsTag(property, period)],
  })();
}

function findOpportunities(current: SearchRow[], prior: SearchRow[], allowed: Map<string, string>) {
  const previous = new Map(prior.map((row) => [JSON.stringify(row.keys), row.impressions]));
  const results: Opportunity[] = [];

  for (const { keys, ...metrics } of current) {
    const [url, query] = keys;
    const path = allowed.get(url);
    if (!path || !query || metrics.impressions < MIN_WEEKLY_IMPRESSIONS) continue;

    const previousImpressions = previous.get(JSON.stringify(keys)) ?? null;
    if (previousImpressions === null) {
      results.push({ ...metrics, path, query, previousImpressions, reason: "new" });
    } else if (
      metrics.impressions - previousImpressions >= MIN_IMPRESSION_GAIN &&
      metrics.impressions >= previousImpressions * 1.25
    ) {
      results.push({ ...metrics, path, query, previousImpressions, reason: "rising" });
    } else if (metrics.impressions >= 50 && metrics.position > 0 && metrics.position <= 10 && metrics.ctr < 0.02) {
      results.push({ ...metrics, path, query, previousImpressions, reason: "low-ctr" });
    }
  }

  // Keep high-signal results first and show at most two queries for any one page.
  results.sort((a, b) => {
    const priority = { rising: 0, "low-ctr": 1, new: 2 };
    return priority[a.reason] - priority[b.reason] ||
      (b.impressions - (b.previousImpressions ?? 0)) - (a.impressions - (a.previousImpressions ?? 0)) ||
      b.impressions - a.impressions;
  });
  const perPage = new Map<string, number>();
  return results.filter(({ path }) => {
    const count = perPage.get(path) ?? 0;
    perPage.set(path, count + 1);
    return count < 2;
  }).slice(0, 20);
}

export async function refreshToolSearchMonitor() {
  if (!isSearchConsoleConfigured()) return { status: "unconfigured" } as const;
  if (!isDatabaseConfigured()) return { status: "database-unavailable" } as const;

  const property = searchConsoleProperty();
  const { allowed, pageFilter } = await getToolSearchScope();
  if (!pageFilter) return { status: "no-tools" } as const;

  return prisma.$transaction(async (tx) => {
    const [lock] = await tx.$queryRaw<Array<{ locked: boolean }>>`
      SELECT pg_try_advisory_xact_lock(76381849) AS locked
    `;
    if (!lock?.locked) return { status: "running" } as const;

    const period = searchReportWindow();
    const previousPeriod = searchReportWindow(28, 28);
    const trendPeriod = searchReportWindow(7);
    const comparisonPeriod = searchReportWindow(7, 7);
    const [siteRows, toolRows, current, prior, queryRows, previousToolRows] = await Promise.all([
      querySearchConsole(property, { ...period, rowLimit: 1 }),
      querySearchConsole(property, { ...period, pageFilter, dimensions: ["page"], rowLimit: ROW_LIMIT }),
      querySearchConsole(property, { ...trendPeriod, pageFilter, dimensions: ["page", "query"], rowLimit: ROW_LIMIT }),
      querySearchConsole(property, { ...comparisonPeriod, pageFilter, dimensions: ["page", "query"], rowLimit: ROW_LIMIT }),
      querySearchConsole(property, { ...period, pageFilter, dimensions: ["page", "query"], rowLimit: ROW_LIMIT }).catch((error) => {
        console.error("[tool SEO query coverage]", error);
        return null;
      }),
      querySearchConsole(property, { ...previousPeriod, pageFilter, dimensions: ["page"], rowLimit: ROW_LIMIT }).catch((error) => {
        console.error("[tool SEO comparison coverage]", error);
        return null;
      }),
    ]);
    const matchingPages = toolPageMetrics(toolRows, allowed);
    const pagesByPath = new Map(matchingPages.map(({ path, ...metrics }) => [path, metrics]));
    const previousByPath = new Map(toolPageMetrics(previousToolRows ?? [], allowed)
      .map(({ path, ...metrics }) => [path, metrics]));
    const queriesByPath = getTopToolQueries(queryRows ?? [], allowed);
    const coverage = [...new Set([...pagesByPath.keys(), ...allowed.values()])].map((path) => ({
      path,
      metrics: pagesByPath.get(path) ?? null,
      previousMetrics: previousByPath.get(path) ?? null,
      queries: queriesByPath.get(path),
    }));
    const site = siteRows.at(0);
    const report: SearchReport = {
      property,
      generatedAt: new Date().toISOString(),
      site: site ? { impressions: site.impressions, clicks: site.clicks, ctr: site.ctr, position: site.position } : null,
      period,
      previousPeriod: previousToolRows === null ? undefined : previousPeriod,
      trendPeriod,
      comparisonPeriod,
      pages: matchingPages.slice(0, 25),
      coverage,
      queryDataAvailable: queryRows !== null,
      opportunities: findOpportunities(current, prior, allowed),
      eligiblePages: allowed.size,
      pagesWithData: matchingPages.length,
    };

    await tx.siteSetting.upsert({
      where: { key: REPORT_KEY },
      create: { key: REPORT_KEY, valueJson: report },
      update: { valueJson: report },
    });
    return {
      status: "updated",
      pages: coverage.length,
      pagesWithData: matchingPages.length,
      pagesWithQueries: queriesByPath.size,
      pagesWithPreviousMetrics: previousByPath.size,
      opportunities: report.opportunities.length,
    } as const;
  }, { timeout: 20_000 });
}
