import { AdminPageGuide } from "@/components/admin/page-guide";
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import { isAdminRole } from "@/lib/auth/roles";
import { Users2, FileText, Eye, Globe, CheckCircle2, AlertTriangle, Search, Download, BarChart3, Wrench } from "lucide-react";
import { StatCard } from "@/components/dashboard/stat-card";
import { TrafficChart } from "@/components/admin/traffic-chart";
import { getPlatformAnalytics, getToolIntelligenceSummary } from "@/lib/data/admin-platform-stats";
import { getVersieMetrics } from "@/lib/versie/metrics";
import { formatNumber } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function AdminAnalyticsPage() {
  const session = await getCurrentUser();
  if (!session) redirect("/auth/sign-in?next=/admin/analytics");
  if (!isAdminRole(session.role)) redirect("/dashboard?error=admin_required");

  return (
    <div className="container py-8 max-w-6xl">
      <div className="mb-8 flex items-start gap-3.5 rounded-[1.5rem] border border-[#e5d9c7] bg-gradient-to-r from-[hsl(var(--saffron)/0.14)] via-[#faf7f1] to-card p-5 shadow-sm sm:p-6 dark:border-white/10 dark:via-card">
        <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#20212b] text-[#f4c98d] shadow-md dark:bg-[#f0c992] dark:text-[#20212b]" aria-hidden="true">
          <BarChart3 className="size-5" />
        </span>
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#94601f] dark:text-[#e8bf87]">
            Platform analytics
          </p>
          <h1 className="font-display text-2xl md:text-3xl font-extrabold tracking-tight">
            Traffic &amp; tool usage
          </h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            Growth, traffic and content performance at the platform level.
          </p>
        </div>
      </div>

      <AdminPageGuide summary="Use traffic to understand audience growth and tool events to spot usability problems." steps={[{"title": "Visitors", "description": "Distinct browser visitor IDs in the stated period; one person can use several browsers."}, {"title": "Page views", "description": "Recorded public page loads, including guests. Repeat views are counted."}, {"title": "Tool events", "description": "Starts, completions and failures are events, not unique people."}]} links={[{"href": "/admin/page-visits", "label": "Traffic by page & module"}, {"href": "/admin/notifications", "label": "Push delivery report"}]} />
      <Suspense fallback={<p role="status" className="rounded-2xl border bg-card p-6 text-sm text-muted-foreground">Loading platform traffic…</p>}>
        <PlatformTraffic />
      </Suspense>
      <Suspense fallback={null}><VersieUsage /></Suspense>
      <Suspense fallback={<p role="status" className="mt-12 rounded-2xl border bg-card p-6 text-sm text-muted-foreground">Loading tool activity…</p>}>
        <ToolIntelligence />
      </Suspense>
    </div>
  );
}

async function PlatformTraffic() {
  const stats = await getPlatformAnalytics();
  if (!stats.available) return <p role="alert" className="rounded-xl border p-5">Traffic data could not be loaded. Refresh to retry; these are not zero-traffic results.</p>;
  return (
    <>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-10">
        <StatCard
          statusLabel="Recorded"
          label="Visitors · last 24 hours"
          value={formatNumber(stats.dau)}
          delta={stats.dauDelta}
          icon={<Users2 className="h-5 w-5" />}
          color="from-neon-blue to-neon-cyan"
          index={0}
        />
        <StatCard
          statusLabel="Recorded"
          label="Published articles"
          value={formatNumber(stats.articles)}
          icon={<FileText className="h-5 w-5" />}
          color="from-neon-purple to-neon-pink"
          index={1}
        />
        <StatCard
          statusLabel="Recorded"
          label="Public page views · 30 days"
          value={formatNumber(stats.pageViews)}
          delta={stats.pageViewsDelta}
          icon={<Eye className="h-5 w-5" />}
          color="from-neon-orange to-neon-pink"
          index={2}
        />
        <StatCard
          statusLabel="Recorded"
          label="New accounts · 30 days"
          value={formatNumber(stats.countries)}
          delta={stats.countriesDelta}
          icon={<Globe className="h-5 w-5" />}
          color="from-emerald-500 to-teal-500"
          index={3}
        />
      </div>
      <p className="mb-4 text-sm text-muted-foreground">Visitors include guests and signed-in browsers. Percentage changes compare the previous equal period when that period has data. Article count is the current published total. Traffic refreshes from the database at most every 2 minutes.</p>
      {stats.trackingSince && <p className="mb-4 text-sm text-muted-foreground">Public page-view tracking started {new Date(stats.trackingSince).toLocaleDateString("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium" })}. Earlier visits are not included in this chart.</p>}
      <TrafficChart weeks={stats.weeklyTraffic} />

    </>
  );
}

async function ToolIntelligence() {
  const toolStats = await getToolIntelligenceSummary(14);
  return (
    <section className="mt-12 space-y-6" aria-labelledby="tool-intel-heading">
      <div>
        <h2 id="tool-intel-heading" className="font-display text-2xl font-bold tracking-tight">
          Tool activity (last 14 days)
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
                  <th className="text-left px-4 py-2.5 font-medium">Tool identifier</th>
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
  );
}

async function VersieUsage() {
  const metrics = await getVersieMetrics();
  if (!metrics) return null;
  const values = [
    ["Requests", metrics.requests], ["Voice questions", metrics.dictated],
    ["Calculator runs", metrics.executions], ["Unavailable or interrupted", metrics.unavailable],
    ["Average response (ms)", metrics.averageMs], ["Gemini tokens", metrics.tokens],
  ] as const;
  return (
    <section className="mt-10 space-y-4 rounded-2xl border bg-card p-5" aria-label="Versie usage">
      <h2 className="text-lg font-semibold">Versie AI · last 7 UTC days</h2>
      <dl className="grid grid-cols-2 gap-4 text-sm sm:grid-cols-3">
        {values.map(([label, value]) => <div key={label}><dt className="text-muted-foreground">{label}</dt><dd className="font-semibold">{formatNumber(value)}</dd></div>)}
      </dl>
      {metrics.topLinks.length > 0 && (
        <div className="text-sm">
          <h3 className="font-semibold">Most recommended tool pages</h3>
          <ul className="mt-1 space-y-1">{metrics.topLinks.map(({ path, count }) => <li key={path}>{path} · {formatNumber(count)}</li>)}</ul>
        </div>
      )}
    </section>
  );
}
