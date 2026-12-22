import "server-only";
import { readSettingJson } from "@/lib/admin/expansion-store";
import {
  isSearchConsoleConfigured,
  querySearchConsole,
  searchConsoleProperty,
  searchReportWindow,
  type SearchRow,
} from "@/lib/analytics/search-console";
import { buildToolsSitemapEntries } from "@/lib/data/sitemap-urls";
import { isDatabaseConfigured, prisma } from "@/lib/prisma";
import { SITE } from "@/lib/seo";

const REPORT_KEY = "seo.tools.search-monitor.v1";
const ROW_LIMIT = 5_000;
const MIN_WEEKLY_IMPRESSIONS = 20;
const MIN_IMPRESSION_GAIN = 10;

type Metrics = Omit<SearchRow, "keys">;
type ToolMetrics = Metrics & { path: string };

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
  trendPeriod: ReturnType<typeof searchReportWindow>;
  comparisonPeriod: ReturnType<typeof searchReportWindow>;
  pages: ToolMetrics[];
  opportunities: Opportunity[];
};

export async function getToolSearchMonitorReport() {
  const report = await readSettingJson<SearchReport | null>(REPORT_KEY, null);
  return report?.property === searchConsoleProperty() ? report : null;
}

function escapedRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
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
  const sitemap = await buildToolsSitemapEntries();
  const origin = new URL(SITE.url).origin;
  const allowed = new Map(sitemap.map(({ url }) => [url, new URL(url).pathname]));
  const roots = [...new Set([...allowed.values()].map((path) => path.replace(/^\/hi\//, "/").split("/")[1]))];
  if (roots.length === 0) return { status: "no-tools" } as const;

  const pageFilter = {
    operator: "includingRegex",
    expression: `^${escapedRegex(origin)}/(hi/)?(${roots.map(escapedRegex).join("|")})(/|$)`,
  } as const;

  return prisma.$transaction(async (tx) => {
    const [lock] = await tx.$queryRaw<Array<{ locked: boolean }>>`
      SELECT pg_try_advisory_xact_lock(76381849) AS locked
    `;
    if (!lock?.locked) return { status: "running" } as const;

    const period = searchReportWindow();
    const trendPeriod = searchReportWindow(7);
    const comparisonPeriod = searchReportWindow(7, 7);
    const [siteRows, toolRows, current, prior] = await Promise.all([
      querySearchConsole(property, { ...period, rowLimit: 1 }),
      querySearchConsole(property, { ...period, pageFilter, dimensions: ["page"], rowLimit: ROW_LIMIT }),
      querySearchConsole(property, { ...trendPeriod, pageFilter, dimensions: ["page", "query"], rowLimit: ROW_LIMIT }),
      querySearchConsole(property, { ...comparisonPeriod, pageFilter, dimensions: ["page", "query"], rowLimit: ROW_LIMIT }),
    ]);
    const pages = toolRows.flatMap(({ keys, ...metrics }) => {
      const path = allowed.get(keys[0]);
      return path ? [{ ...metrics, path }] : [];
    }).slice(0, 25);
    const site = siteRows.at(0);
    const report: SearchReport = {
      property,
      generatedAt: new Date().toISOString(),
      site: site ? { impressions: site.impressions, clicks: site.clicks, ctr: site.ctr, position: site.position } : null,
      period,
      trendPeriod,
      comparisonPeriod,
      pages,
      opportunities: findOpportunities(current, prior, allowed),
    };

    await tx.siteSetting.upsert({
      where: { key: REPORT_KEY },
      create: { key: REPORT_KEY, valueJson: report },
      update: { valueJson: report },
    });
    return { status: "updated", pages: pages.length, opportunities: report.opportunities.length } as const;
  }, { timeout: 20_000 });
}
