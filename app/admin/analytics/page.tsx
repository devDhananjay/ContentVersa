import { Users2, FileText, Eye, Globe, CheckCircle2, AlertTriangle, Search, Download } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { TrafficChart } from "@/components/admin/traffic-chart";
import { getPlatformAnalytics, getToolIntelligenceSummary } from "@/lib/data/admin-platform-stats";
import { formatNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const [stats, toolStats] = await Promise.all([
    getPlatformAnalytics(),
    getToolIntelligenceSummary(14),
  ]);

  return (
    <div className="container py-8 max-w-6xl">
      <div className="mb-8">
        <h1 className="font-display text-3xl md:text-4xl font-extrabold tracking-tight">
          Platform analytics
        </h1>
        <p className="text-muted-foreground mt-1">
          Growth, traffic and content performance at the platform level.
        </p>
      </div>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        <StatCard
          label="DAU"
          value={formatNumber(stats.dau)}
          delta={stats.dauDelta}
          icon={<Users2 className="h-5 w-5" />}
          color="from-neon-blue to-neon-cyan"
          index={0}
        />
        <StatCard
          label="Articles"
          value={formatNumber(stats.articles)}
          delta={stats.articlesDelta}
          icon={<FileText className="h-5 w-5" />}
          color="from-neon-purple to-neon-pink"
          index={1}
        />
        <StatCard
          label="Page views"
          value={formatNumber(stats.pageViews)}
          delta={stats.pageViewsDelta}
          icon={<Eye className="h-5 w-5" />}
          color="from-neon-orange to-neon-pink"
          index={2}
        />
        <StatCard
          label="Locations"
          value={formatNumber(stats.countries)}
          delta={stats.countriesDelta}
          icon={<Globe className="h-5 w-5" />}
          color="from-emerald-500 to-teal-500"
          index={3}
        />
      </div>
      <TrafficChart weeks={stats.weeklyTraffic} />

      <section className="mt-12 space-y-6" aria-labelledby="tool-intel-heading">
        <div>
          <h2 id="tool-intel-heading" className="font-display text-2xl font-bold tracking-tight">
            Tool intelligence (last 14 days)
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Counts are recorded events. Use session analytics for unique users and conversion rates.
          </p>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="rounded-2xl border bg-card p-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Tool completions</span>
              <CheckCircle2 className="h-4 w-4 text-emerald-500" />
            </div>
            <p className="mt-2 text-2xl font-bold">{formatNumber(toolStats.totalCompletions)}</p>
            <p className="text-xs text-muted-foreground mt-1">
              Starts: {formatNumber(toolStats.totalStarts)} · Avg recorded duration: {toolStats.avgDurationMs} ms
            </p>
          </div>
          <div className="rounded-2xl border bg-card p-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Downloads</span>
              <Download className="h-4 w-4 text-blue-500" />
            </div>
            <p className="mt-2 text-2xl font-bold">{formatNumber(toolStats.totalDownloads)}</p>
            <p className="text-xs text-muted-foreground mt-1">
              Opens tracked: {formatNumber(toolStats.totalOpens)}
            </p>
          </div>
          <div className="rounded-2xl border bg-card p-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Tool failures</span>
              <AlertTriangle className="h-4 w-4 text-amber-500" />
            </div>
            <p className="mt-2 text-2xl font-bold">{formatNumber(toolStats.totalFailures)}</p>
            <p className="text-xs text-muted-foreground mt-1">
              Audience shortcut clicks: {formatNumber(toolStats.audienceClicks)}
            </p>
          </div>
          <div className="rounded-2xl border bg-card p-4">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>Searches with results</span>
              <Search className="h-4 w-4 text-purple-500" />
            </div>
            <p className="mt-2 text-2xl font-bold">{formatNumber(toolStats.searches)}</p>
            <p className="text-xs text-muted-foreground mt-1">
              Zero-result searches: {formatNumber(toolStats.zeroResultSearches)}
            </p>
            <p className="text-xs text-muted-foreground">Result clicks: {formatNumber(toolStats.searchResultClicks)}</p>
          </div>
        </div>

        <div className="rounded-2xl border bg-card overflow-hidden">
          <div className="border-b px-4 py-3 flex items-center justify-between">
            <h3 className="text-sm font-semibold">Most active tools ({toolStats.daysIncluded} measured day buckets)</h3>
            <span className="text-xs text-muted-foreground">
              Total events: {formatNumber(toolStats.totalEvents)}
            </span>
          </div>
          {toolStats.topTools.length === 0 ? (
            <p className="p-6 text-sm text-muted-foreground">
              No measured server-side tool lifecycle events have been recorded yet in this environment.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/40 text-xs text-muted-foreground">
                  <tr>
                    <th className="text-left px-4 py-2.5 font-medium">Tool slug</th>
                    <th className="text-right px-4 py-2.5 font-medium">Opens</th>
                    <th className="text-right px-4 py-2.5 font-medium">Starts</th>
                    <th className="text-right px-4 py-2.5 font-medium">Completions</th>
                    <th className="text-right px-4 py-2.5 font-medium">Downloads</th>
                    <th className="text-right px-4 py-2.5 font-medium">Failures</th>
                    <th className="text-right px-4 py-2.5 font-medium">Avg ms</th>
                  </tr>
                </thead>
                <tbody className="divide-y">
                  {toolStats.topTools.map((row) => (
                    <tr key={row.slug}>
                      <td className="px-4 py-2.5 font-mono text-xs">{row.slug}</td>
                      <td className="px-4 py-2.5 text-right">{formatNumber(row.opens)}</td>
                      <td className="px-4 py-2.5 text-right">{formatNumber(row.starts)}</td>
                      <td className="px-4 py-2.5 text-right">{formatNumber(row.completions)}</td>
                      <td className="px-4 py-2.5 text-right">{formatNumber(row.downloads)}</td>
                      <td className="px-4 py-2.5 text-right">{formatNumber(row.failures)}</td>
                      <td className="px-4 py-2.5 text-right">{row.avgDurationMs}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
