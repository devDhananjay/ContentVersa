import Link from "next/link";
import { Button } from "@/components/ui/button";
import { FilterButton } from "@/components/ui/filter-button";
import { Input } from "@/components/ui/input";
import { isSearchConsoleConfigured, searchConsoleProperty, searchReportWindow } from "@/lib/analytics/search-console";
import { getSearchPerformanceForRange, getToolSearchMonitorReport } from "@/lib/seo/tool-search-monitor";
import { parseSearchReportRange, SEARCH_PRESETS, SEARCH_REPORT_PATH } from "@/lib/seo/search-report-range";
import { SearchReportRefresh } from "./search-report-refresh";

const count = new Intl.NumberFormat("en-IN");
const percent = new Intl.NumberFormat("en-IN", { style: "percent", maximumFractionDigits: 2 });
const position = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 });
const positionChange = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1, signDisplay: "exceptZero" });
const totalChange = new Intl.NumberFormat("en-IN", { signDisplay: "exceptZero" });

function SearchChange({ delta, kind }: { delta: number; kind: "count" | "position" }) {
  const display = (kind === "position" ? positionChange : totalChange).format(delta);
  return <span className="block whitespace-nowrap text-xs text-muted-foreground">{display} vs prior</span>;
}
const reportDate = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "UTC" });
const syncDate = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata" });
const cell = "px-4 py-3";
const review = {
  rising: { label: "Rising impressions", action: "Check whether the tool or its instructions answer this query." },
  new: { label: "New in this report", action: "Check relevance and add an example or FAQ if it helps users." },
  "low-ctr": { label: "Low CTR", action: "Review the page title and description against this query." },
};

function dateRange({ startDate, endDate }: { startDate: string; endDate: string }) {
  return reportDate.formatRange(new Date(startDate), new Date(endDate));
}

export async function SearchReport({ params }: { params: Record<string, string | string[] | undefined> }) {
  const configured = isSearchConsoleConfigured();
  const property = searchConsoleProperty();
  const { period, valid, selected, today } = parseSearchReportRange(params);
  const [report, monitor] = await Promise.all([
    configured && valid ? getSearchPerformanceForRange(property, period).catch((error) => {
      console.error("[admin search performance]", error);
      return null;
    }) : null,
    getToolSearchMonitorReport(),
  ]);
  const preliminary = valid && period.endDate > searchReportWindow().endDate;
  const consoleUrl = `https://search.google.com/search-console/performance/search-analytics?${new URLSearchParams({
    resource_id: property,
  })}`;

  return (
    <section aria-labelledby="search-report-title" className="space-y-5 rounded-2xl border bg-card p-4 sm:p-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="search-report-title" className="font-display text-2xl font-bold">Google Search performance</h2>
          <p className="mt-1 break-all text-sm text-muted-foreground">{property}</p>
        </div>
        <SearchReportRefresh key={`${period.startDate}/${period.endDate}`}
          consoleUrl={consoleUrl} period={period} canRefresh={configured && valid} />
      </header>

      <div className="space-y-3">
        <nav aria-label="Search report date presets" className="flex flex-wrap items-center gap-2">
          {SEARCH_PRESETS.map(({ id, label }) => (
            <Button asChild key={id} variant={selected === id ? "default" : "outline"} size="sm">
              <Link href={id === "today" ? SEARCH_REPORT_PATH : `${SEARCH_REPORT_PATH}?range=${id}`}
                prefetch={false} aria-current={selected === id ? "page" : undefined}>{label}</Link>
            </Button>
          ))}
        </nav>
        <form key={`${period.startDate}/${period.endDate}`} action={SEARCH_REPORT_PATH} method="get"
          className="flex flex-wrap items-end gap-2">
          <label className="space-y-1 text-sm font-medium">
            <span>From date</span>
            <Input type="date" name="from" defaultValue={period.startDate} max={today} required />
          </label>
          <label className="space-y-1 text-sm font-medium">
            <span>To date</span>
            <Input type="date" name="to" defaultValue={period.endDate} max={today} required />
          </label>
          <FilterButton className="h-11">Apply custom range</FilterButton>
        </form>
        {valid && (
          <p className="text-xs text-muted-foreground">
            {dateRange(period)} · Search Console dates are in Pacific Time.
            {preliminary && " Recent data is preliminary and may arrive later."}
            {report && ` · Fetched ${syncDate.format(new Date(report.generatedAt))} IST`}
          </p>
        )}
      </div>

      {!valid && <p role="alert" className="text-sm text-destructive">Choose valid dates up to today, with a range of 366 days or less.</p>}
      {!configured && <p className="rounded-lg bg-muted/40 p-3 text-sm">Connect Search Console to fetch Google metrics.</p>}
      {configured && valid && !report && (
        <p role="alert" className="text-sm text-muted-foreground">
          Search Console could not load this date range. Use Refresh report to try again.
        </p>
      )}

      {report && (
        <>
          <dl className="grid grid-cols-2 gap-3 md:grid-cols-4" aria-label="Site-wide search metrics">
            {[
              { label: "Clicks", value: report.site && count.format(report.site.clicks) },
              { label: "Impressions", value: report.site && count.format(report.site.impressions) },
              { label: "CTR", value: report.site?.impressions ? percent.format(report.site.ctr) : null },
              { label: "Average position", value: report.site?.position ? position.format(report.site.position) : null },
            ].map(({ label, value }) => (
              <div key={label} className="rounded-xl border p-3">
                <dt className="text-sm text-muted-foreground">{label}</dt>
                <dd className="mt-1 text-xl font-semibold tabular-nums">{value ?? "—"}</dd>
              </div>
            ))}
          </dl>
          {!report.site && <p className="text-sm text-muted-foreground">Google has not reported site-wide data for these dates yet.</p>}

          <div className="space-y-2">
            <h3 className="font-semibold">Top tool pages by clicks</h3>
            {report.pages.length === 0 ? (
              <p className="text-sm text-muted-foreground">No tool page metrics were returned for this period.</p>
            ) : (
              <div className="overflow-x-auto rounded-xl border">
                <table className="w-full min-w-[38rem] text-left text-sm" aria-label="Top tool pages">
                  <thead className="bg-muted/40">
                    <tr>
                      {["Page", "Clicks", "Impressions", "CTR", "Avg. position"].map((label) => (
                        <th key={label} scope="col" className={cell}>{label}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {report.pages.map((page) => (
                      <tr key={page.path}>
                        <td className={cell}><Link className="break-all hover:underline" href={page.path} prefetch={false}>{page.path}</Link></td>
                        <td className={cell}>{count.format(page.clicks)}</td>
                        <td className={cell}>{count.format(page.impressions)}</td>
                        <td className={cell}>{page.impressions ? percent.format(page.ctr) : "—"}</td>
                        <td className={cell}>{page.position ? position.format(page.position) : "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </>
      )}

      {monitor?.coverage && (
        <details className="space-y-3 rounded-xl border p-4">
          <summary className="cursor-pointer font-semibold">
            Tool sitemap coverage · {count.format(monitor.coverage.length)} URLs
          </summary>
          <p className="text-xs text-muted-foreground">
            {dateRange(monitor.period)} · Google Search Console. Top reported queries are ordered by impressions and show their average positions.
            {monitor.previousPeriod && ` Changes compare with ${dateRange(monitor.previousPeriod)}. Lower position numbers are better.`}
            {monitor.queryDataAvailable === false && " Query data was unavailable during the last sync."}
          </p>
          <div className="max-h-96 overflow-auto rounded-lg border">
            <table className="w-full min-w-[52rem] text-left text-sm" aria-label="Tool sitemap coverage">
              <thead className="sticky top-0 bg-card">
                <tr>
                  {["Page", "Clicks", "Impressions", "CTR", "Avg. position", "Top reported queries"].map((label) => (
                    <th key={label} scope="col" className={cell}>{label}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y">
                {monitor.coverage.map(({ path, metrics, previousMetrics, queries }) => (
                  <tr key={path}>
                    <td className={cell}><Link className="break-all hover:underline" href={path} prefetch={false}>{path}</Link></td>
                    {metrics ? (
                      <>
                        <td className={cell}>
                          {count.format(metrics.clicks)}
                          {previousMetrics && <SearchChange delta={metrics.clicks - previousMetrics.clicks} kind="count" />}
                        </td>
                        <td className={cell}>
                          {count.format(metrics.impressions)}
                          {previousMetrics && <SearchChange delta={metrics.impressions - previousMetrics.impressions} kind="count" />}
                        </td>
                        <td className={cell}>{metrics.impressions ? percent.format(metrics.ctr) : "—"}</td>
                        <td className={cell}>
                          {metrics.position ? position.format(metrics.position) : "—"}
                          {metrics.position > 0 && previousMetrics && previousMetrics.position > 0 && (
                            <SearchChange delta={metrics.position - previousMetrics.position} kind="position" />
                          )}
                        </td>
                      </>
                    ) : (
                      <td className={`${cell} text-muted-foreground`} colSpan={4}>
                        {previousMetrics
                          ? `No row this period · ${count.format(previousMetrics.impressions)} prior impressions`
                          : "No Search Console data"}
                      </td>
                    )}
                    <td className={`${cell} min-w-56`}>
                      {queries?.length ? (
                        <ul className="space-y-1">
                          {queries.map((item) => (
                            <li key={item.query}>
                              <span className="break-words">{item.query}</span>
                              <span className="block text-xs text-muted-foreground">
                                {count.format(item.impressions)} impressions · position {position.format(item.position)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : <span aria-label="No query data">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      )}

      {monitor && (
        <div className="space-y-2">
          <h3 className="font-semibold">Tool SEO opportunities</h3>
          <p className="text-xs text-muted-foreground">
            {dateRange(monitor.trendPeriod)} compared with {dateRange(monitor.comparisonPeriod)}.
            Daily monitor at 7:00 AM IST. Last run {syncDate.format(new Date(monitor.generatedAt))} IST.
            {monitor.eligiblePages !== undefined && ` Google returned results for ${count.format(monitor.pagesWithData ?? 0)} of ${count.format(monitor.eligiblePages)} tool sitemap URLs in the monitor’s 28-day period.`}
          </p>
          {monitor.opportunities.length === 0 ? (
            <p className="text-sm text-muted-foreground">No queries qualified for review in this run.</p>
          ) : (
            <ul className="divide-y rounded-xl border">
              {monitor.opportunities.map((item) => (
                <li key={JSON.stringify([item.path, item.query])} className="space-y-1 p-3 text-sm">
                  <p className="break-words font-medium">{item.query}</p>
                  <Link href={item.path} prefetch={false} className="break-all text-primary hover:underline">{item.path}</Link>
                  <p className="text-muted-foreground">
                    {review[item.reason].label} · {count.format(item.impressions)} impressions
                    {item.previousImpressions !== null && ` (previously ${count.format(item.previousImpressions)})`}
                    {" · "}{count.format(item.clicks)} clicks · {percent.format(item.ctr)} CTR
                  </p>
                  <p>{review[item.reason].action}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </section>
  );
}
