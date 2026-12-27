import Link from "next/link";
import type { ReactNode } from "react";
import {
  AlertCircle, CalendarDays, ChevronLeft, ArrowRight, Eye, FileText, Info, Layers, Users,
  type LucideIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { trafficModuleName } from "@/lib/analytics/public-traffic-path";
import { getAdminPublicTraffic } from "@/lib/data/admin-public-traffic";
import { formatAdminDate } from "@/lib/admin/list-filters";
import { RecommendationReport } from "./recommendation-report";
import { PublicTrafficFilters } from "./public-traffic-filters";

const REPORT_PATH = "/admin/page-visits";
const DAY_MS = 86_400_000;
const dateIst = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" });
const dateLabel = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "UTC" });
const count = new Intl.NumberFormat("en-IN");

function parseDate(value: string) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return null;
  const day = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(day.getTime()) || day.toISOString().slice(0, 10) !== value) return null;
  return new Date(`${value}T00:00:00+05:30`);
}

function TrafficTable({ heading, label, rows, empty, icon: Icon }: {
  heading: string;
  label: string;
  rows: Array<{ key: string; label: ReactNode; views: number; visitors: number }>;
  empty: string;
  icon: LucideIcon;
}) {
  return (
    <section className="min-w-0 space-y-2.5">
      <h2 className="flex items-center gap-2 font-display text-xl font-bold">
        <span className="grid size-8 shrink-0 place-items-center rounded-xl border border-[#efdfc6] bg-[#faf0df] text-[#8c5a20] dark:border-white/10 dark:bg-[#f0c992]/10 dark:text-[#efc995]" aria-hidden="true">
          <Icon className="size-4" />
        </span>
        <span>{heading}</span>
      </h2>
      {rows.length ? (
        <div className="overflow-x-auto rounded-2xl border border-[#e5d9c7] bg-card shadow-sm dark:border-white/10">
          <table className="w-full text-left text-sm" aria-label={heading}>
            <thead className="bg-muted/40 text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-3">{label}</th>
                <th scope="col" className="whitespace-nowrap px-4 py-3 text-right">Page views</th>
                <th scope="col" className="whitespace-nowrap px-4 py-3 text-right">Visitors</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {rows.map((row) => (
                <tr key={row.key} className="transition-colors hover:bg-muted/25">
                  <th scope="row" className="break-all px-4 py-3 font-medium">{row.label}</th>
                  <td className="px-4 py-3 text-right tabular-nums">{count.format(row.views)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{count.format(row.visitors)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p className="rounded-2xl border border-[#e5d9c7] bg-card p-4 text-sm text-muted-foreground dark:border-white/10">{empty}</p>}
    </section>
  );
}

export async function PublicTrafficReport({ params }: { params: Record<string, string | string[] | undefined> }) {
  const now = Date.now();
  const today = dateIst.format(now);
  const yesterday = dateIst.format(now - DAY_MS);
  const weekStart = dateIst.format(now - 6 * DAY_MS);
  const tenDaysStart = dateIst.format(now - 9 * DAY_MS);
  const to = typeof params.to === "string" && params.to ? params.to : today;
  const from = typeof params.from === "string" && params.from ? params.from : tenDaysStart;
  const start = parseDate(from);
  const end = parseDate(to);
  const invalid = !start || !end || from > to || to > today || end.getTime() - start.getTime() >= 366 * DAY_MS;
  const selectedModule = typeof params.module === "string" && /^[a-z0-9-]{1,80}$/i.test(params.module) ? params.module : "";
  const pageQuery = typeof params.q === "string" ? params.q.trim() : "";
  const pageQueryLower = pageQuery.toLowerCase();
  const candidate = typeof params.page === "string" ? Number(params.page) : 1;
  const page = Number.isSafeInteger(candidate) && candidate >= 1 && candidate <= 100_000 ? candidate : 1;
  const until = end && new Date(end.getTime() + DAY_MS);
  const report = !invalid && start && until
    ? await getAdminPublicTraffic(start, until, selectedModule, page)
    : null;

  function link(changes: Record<string, string>) {
    const query = new URLSearchParams({ from, to, module: selectedModule, ...changes });
    for (const [key, value] of query) {
      if (!value) query.delete(key);
    }
    return `${REPORT_PATH}?${query}`;
  }

  const since = report?.trackingSince;
  const partial = since && start && start < since;
  const beforeTracking = since && until && until <= since;
  const appliedRange = !invalid && start && end ? dateLabel.formatRange(new Date(from), new Date(to)) : null;
  const presets = [
    { label: "Yesterday", start: yesterday, end: yesterday },
    { label: "Today", start: today, end: today },
    { label: "Last 7 days", start: weekStart, end: today },
    { label: "Last 10 days", start: tenDaysStart, end: today },
  ].map((preset) => ({
    label: preset.label,
    href: link({ from: preset.start, to: preset.end }),
    active: from === preset.start && to === preset.end,
  }));

  return (
    <div className="space-y-6">
      <PublicTrafficFilters key={`${from}/${to}/${selectedModule}/${pageQuery}`}
        from={from} to={to} today={today} selectedModule={selectedModule} query={pageQuery}
        modules={(report?.modules ?? []).filter((m) => m.label).map((m) => ({ slug: m.label!, name: trafficModuleName(m.label!) }))}
        presets={presets} />
      {appliedRange && <p className="text-sm text-muted-foreground" role="status">Showing {appliedRange} (IST)</p>}

      {invalid ? (
        <p role="alert" className="text-sm text-destructive">Choose a valid date range of up to 366 days ending on or before today.</p>
      ) : !report ? (
        <p role="alert" className="text-sm text-muted-foreground">Traffic report could not be loaded. Try applying the filters again.</p>
      ) : beforeTracking || !since ? (
        <div className="space-y-2 rounded-xl border bg-card p-4 text-sm">
          <p className="font-medium">Public traffic is unavailable for these dates.</p>
          <p className="text-muted-foreground">
            {since ? `The first public page view was recorded on ${formatAdminDate(since)} IST.`
              : "The site has yet to record its first public page view."}
          </p>
          <Link href={`${REPORT_PATH}?${new URLSearchParams({ view: "activity", from, to })}`}
            className="font-medium text-primary underline">Check signed-in activity for these dates</Link>
        </div>
      ) : (
          <>
            <div className="space-y-3">
              {selectedModule && (
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  <span>Showing <strong>{trafficModuleName(selectedModule)}</strong></span>
                  <Link href={link({ module: "" })} className="text-primary underline">Show all modules</Link>
                </div>
              )}
              <dl className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#e5d9c7] bg-card p-5 shadow-sm dark:border-white/10">
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">Total page views</dt>
                    <dd className="mt-1 text-3xl font-bold tabular-nums">{count.format(report.total.views)}</dd>
                  </div>
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-[#efdfc6] bg-[#faf0df] text-[#8c5a20] dark:border-white/10 dark:bg-[#f0c992]/10 dark:text-[#efc995]" aria-hidden="true">
                    <Eye className="size-5" />
                  </span>
                </div>
                <div className="flex items-center justify-between gap-4 rounded-2xl border border-[#e5d9c7] bg-card p-5 shadow-sm dark:border-white/10">
                  <div>
                    <dt className="text-sm font-medium text-muted-foreground">Unique visitors</dt>
                    <dd className="mt-1 text-3xl font-bold tabular-nums">{count.format(report.total.visitors)}</dd>
                  </div>
                  <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-[#efdfc6] bg-[#faf0df] text-[#8c5a20] dark:border-white/10 dark:bg-[#f0c992]/10 dark:text-[#efc995]" aria-hidden="true">
                    <Users className="size-5" />
                  </span>
                </div>
              </dl>
              {partial && (
                <p className="flex items-start gap-2 rounded-xl border border-[#e5d9c7] bg-muted/40 px-3.5 py-2.5 text-sm dark:border-white/10">
                  <Info className="mt-0.5 size-4 shrink-0 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
                  <span>Partial date range. The first public page view was recorded on {formatAdminDate(since)} IST. The totals cover recorded traffic from that point onward.</span>
                </p>
              )}
              {report.total.views === 0 && (
                <p className="flex items-center gap-2 text-sm text-muted-foreground">
                  <AlertCircle className="size-4 shrink-0" aria-hidden="true" />
                  No public page views were recorded for these filters.
                </p>
              )}
              <p className="text-sm text-muted-foreground">Includes guests. Each browser counts once in the selected period. Repeat page opens count as separate views.</p>
            </div>

            <div className="grid gap-6 xl:grid-cols-2">
              <TrafficTable heading="Traffic by module" label="Module" icon={Layers} empty="No module traffic recorded for these dates."
                rows={report.modules.map((row) => ({
                  ...row,
                  key: row.label ?? "",
                  label: <Link href={link({ module: row.label ?? "" })} className="text-primary hover:underline"
                    aria-current={selectedModule === row.label ? "true" : undefined}>
                    {trafficModuleName(row.label ?? "")}
                  </Link>,
                }))} />
              <TrafficTable heading="Traffic by day" label="Date (IST)" icon={CalendarDays} empty="No daily traffic recorded for these dates."
                rows={report.days.map((row) => ({
                  ...row,
                  key: row.label ?? "",
                  label: dateLabel.format(new Date(row.label ?? "")),
                }))} />
            </div>

            <RecommendationReport from={from} to={to} />

            <TrafficTable heading="Pages by views" label="Page" icon={FileText} empty="No page traffic recorded for these filters."
              rows={report.pages
                .filter((row) => !pageQueryLower || (row.label ?? "").toLowerCase().includes(pageQueryLower))
                .map((row) => ({
                  ...row, key: row.label ?? "", label: <span className="font-mono text-xs">{row.label}</span>,
                }))} />
            {(page > 1 || report.hasMore) && (
              <nav aria-label="Traffic page results" className="flex items-center gap-3 text-sm">
                {page > 1 && (
                  <Button asChild variant="outline" size="sm" className="gap-1">
                    <Link href={link({ page: String(page - 1) })}><ChevronLeft className="size-4" aria-hidden="true" />Previous</Link>
                  </Button>
                )}
                <span>Page {page}</span>
                {report.hasMore && (
                  <Button asChild variant="outline" size="sm" className="gap-1">
                    <Link href={link({ page: String(page + 1) })}>Next<ArrowRight className="size-4" aria-hidden="true" /></Link>
                  </Button>
                )}
              </nav>
            )}
          </>
        )}
    </div>
  );
}
