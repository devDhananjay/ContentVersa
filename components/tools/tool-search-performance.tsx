import { Suspense } from "react";
import { BarChart3, ExternalLink } from "lucide-react";
import { getToolSearchPerformance } from "@/lib/analytics/search-console";
import { getCurrentUser } from "@/lib/auth";
import { isAdminUser } from "@/lib/auth/roles";

const count = new Intl.NumberFormat("en-IN");
const percent = new Intl.NumberFormat("en-IN", { style: "percent", maximumFractionDigits: 2 });
const date = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "UTC" });

export function ToolSearchPerformance({ path }: { path: string }) {
  return (
    <Suspense fallback={null}>
      <ToolSearchReport path={path} />
    </Suspense>
  );
}

async function ToolSearchReport({ path }: { path: string }) {
  if (!isAdminUser(await getCurrentUser())) return null;

  const { link, stats, source, startDate, endDate } = await getToolSearchPerformance(path);
  const metrics = stats ? [
    { label: "Google impressions", value: count.format(stats.impressions) },
    { label: "Search clicks", value: count.format(stats.clicks) },
    { label: "CTR", value: stats.impressions ? percent.format(stats.clicks / stats.impressions) : "—" },
  ] : [];
  const unavailable = {
    "no-data": "Google returned no rows for this URL in the selected period.",
    unavailable: "Search Console metrics are temporarily unavailable.",
    unconfigured: "Open the URL report in Search Console. Connect the reporting API to show counts here.",
    snapshot: "This URL has no row in the saved report. Open Search Console for its full history.",
    live: "",
  }[source];

  return (
    <aside aria-label="Tool search performance" className="space-y-3 rounded-xl border border-border/70 bg-muted/30 px-4 py-3">
      <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-2">
        <div>
          <div className="flex items-center gap-2 text-sm font-semibold">
            <BarChart3 className="size-4 text-primary" aria-hidden="true" />
            Google Search performance
          </div>
          {(stats || source === "no-data" || source === "snapshot") && (
            <p className="mt-1 text-xs text-muted-foreground">
              {date.formatRange(new Date(startDate), new Date(endDate))}
              {source === "snapshot" ? " · Saved report" : ""}
            </p>
          )}
        </div>
        <a href={link} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-8 items-center gap-1.5 text-xs font-medium text-primary hover:underline">
          Open in Search Console
          <ExternalLink className="size-3.5" aria-hidden="true" />
        </a>
      </div>
      {stats ? (
        <dl className="grid grid-cols-3 gap-3">
          {metrics.map(({ label, value }) => (
            <div key={label}>
              <dt className="text-xs text-muted-foreground">{label}</dt>
              <dd className="font-semibold tabular-nums">{value}</dd>
            </div>
          ))}
        </dl>
      ) : <p className="text-xs text-muted-foreground">{unavailable}</p>}
    </aside>
  );
}
