import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import { isSearchConsoleConfigured, searchConsoleProperty } from "@/lib/analytics/search-console";
import { getToolSearchMonitorReport } from "@/lib/seo/tool-search-monitor";
import { SearchReportRefresh } from "./search-report-refresh";

const count = new Intl.NumberFormat("en-IN");
const percent = new Intl.NumberFormat("en-IN", { style: "percent", maximumFractionDigits: 2 });
const position = new Intl.NumberFormat("en-IN", { maximumFractionDigits: 1 });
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

export async function SearchReport() {
  const configured = isSearchConsoleConfigured();
  const property = searchConsoleProperty();
  const report = await getToolSearchMonitorReport();
  const consoleUrl = `https://search.google.com/search-console/performance/search-analytics?${new URLSearchParams({
    resource_id: property,
  })}`;

  return (
    <section aria-labelledby="search-report-title" className="space-y-5 rounded-2xl border bg-card p-4 sm:p-6">
      <header className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="search-report-title" className="font-display text-2xl font-bold">Google Search performance</h2>
          <p className="mt-1 break-all text-sm text-muted-foreground">{property}</p>
          {report && (
            <p className="mt-1 text-xs text-muted-foreground">
              {dateRange(report.period)} · Refreshed {syncDate.format(new Date(report.generatedAt))} IST
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="outline" size="sm">
            <a href={consoleUrl} target="_blank" rel="noreferrer">
              Search Console <ExternalLink className="ml-1.5 size-3.5" />
            </a>
          </Button>
          {configured && <SearchReportRefresh />}
        </div>
      </header>

      {!configured && (
        <p className="rounded-lg bg-muted/40 p-3 text-sm">
          Connect Search Console with a service account that has access to this property.
          {report && " Showing the last saved report."}
        </p>
      )}
      {configured && !report && (
        <p className="text-sm text-muted-foreground">Run the first report with Refresh report.</p>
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
          {!report.site && <p className="text-sm text-muted-foreground">Google returned no site-wide data for this period.</p>}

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

          <div className="space-y-2">
            <h3 className="font-semibold">Tool SEO opportunities</h3>
            <p className="text-xs text-muted-foreground">
              {dateRange(report.trendPeriod)} compared with {dateRange(report.comparisonPeriod)}.
              These are queries Google reported for ContentVerse tools.
            </p>
            {report.opportunities.length === 0 ? (
              <p className="text-sm text-muted-foreground">No queries qualified for review in this run.</p>
            ) : (
              <ul className="divide-y rounded-xl border">
                {report.opportunities.map((item) => (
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
        </>
      )}
    </section>
  );
}
