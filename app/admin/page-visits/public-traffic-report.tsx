import Link from "next/link";
import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { trafficModuleName } from "@/lib/analytics/public-traffic-path";
import { getAdminPublicTraffic } from "@/lib/data/admin-public-traffic";
import { formatAdminDate } from "@/lib/admin/list-filters";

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

function TrafficTable({ heading, label, rows, empty }: {
  heading: string;
  label: string;
  rows: Array<{ key: string; label: ReactNode; views: number; visitors: number }>;
  empty: string;
}) {
  return (
    <section className="min-w-0 space-y-2">
      <h2 className="font-display text-xl font-bold">{heading}</h2>
      {rows.length ? (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full text-left text-sm" aria-label={heading}>
            <thead className="bg-muted/40 text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-3">{label}</th>
                <th scope="col" className="whitespace-nowrap px-4 py-3 text-right">Page views</th>
                <th scope="col" className="whitespace-nowrap px-4 py-3 text-right">Visitors</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((row) => (
                <tr key={row.key}>
                  <th scope="row" className="break-all px-4 py-3 font-medium">{row.label}</th>
                  <td className="px-4 py-3 text-right tabular-nums">{count.format(row.views)}</td>
                  <td className="px-4 py-3 text-right tabular-nums">{count.format(row.visitors)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : <p className="rounded-xl border bg-card p-4 text-sm text-muted-foreground">{empty}</p>}
    </section>
  );
}

export async function PublicTrafficReport({ params }: { params: Record<string, string | string[] | undefined> }) {
  const today = dateIst.format();
  const to = typeof params.to === "string" && params.to ? params.to : today;
  const from = typeof params.from === "string" && params.from ? params.from : to;
  const start = parseDate(from);
  const end = parseDate(to);
  const invalid = !start || !end || start > end || end.getTime() - start.getTime() >= 366 * DAY_MS;
  const selectedModule = typeof params.module === "string" && /^[a-z0-9-]{1,80}$/i.test(params.module) ? params.module : "";
  const candidate = typeof params.page === "string" ? Number(params.page) : 1;
  const page = Number.isSafeInteger(candidate) && candidate >= 1 && candidate <= 100_000 ? candidate : 1;
  const report = !invalid && start && end
    ? await getAdminPublicTraffic(start, new Date(end.getTime() + DAY_MS), selectedModule, page)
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

  return (
    <div className="space-y-6">
      <form action={REPORT_PATH} method="get" className="flex flex-wrap items-end gap-3">
        {selectedModule && <input type="hidden" name="module" value={selectedModule} />}
        <label className="space-y-1 text-sm font-medium">
          <span>From date (IST)</span>
          <Input type="date" name="from" defaultValue={from} required />
        </label>
        <label className="space-y-1 text-sm font-medium">
          <span>To date (IST)</span>
          <Input type="date" name="to" defaultValue={to} required />
        </label>
        <Button type="submit" className="h-11">Apply filters</Button>
        <Button asChild variant="ghost" className="h-11">
          <Link href={link({ from: today, to: today })}>Today</Link>
        </Button>
        <Button asChild variant="ghost" className="h-11">
          <Link href={link({ from: dateIst.format(new Date(Date.now() - 6 * DAY_MS)), to: today })}>Last 7 days</Link>
        </Button>
      </form>

      {invalid ? <p role="alert" className="text-sm text-destructive">Choose a valid date range of up to 366 days.</p> :
        !report ? <p role="alert" className="text-sm text-muted-foreground">Traffic report could not be loaded. Try refreshing.</p> : (
          <>
            <div className="space-y-3">
              {selectedModule && (
                <div className="flex flex-wrap items-center gap-3 text-sm">
                  <span>Showing <strong>{trafficModuleName(selectedModule)}</strong></span>
                  <Link href={link({ module: "" })} className="text-primary underline">Show all modules</Link>
                </div>
              )}
              <dl className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border bg-card p-4">
                  <dt className="text-sm text-muted-foreground">Total page views</dt>
                  <dd className="mt-1 text-3xl font-bold tabular-nums">{count.format(report.total.views)}</dd>
                </div>
                <div className="rounded-xl border bg-card p-4">
                  <dt className="text-sm text-muted-foreground">Unique visitors</dt>
                  <dd className="mt-1 text-3xl font-bold tabular-nums">{count.format(report.total.visitors)}</dd>
                </div>
              </dl>
              <p className="text-sm text-muted-foreground">
                Includes guests. Each browser is counted once in the selected period. Repeat page opens count as separate views.
                {partial && ` Public page tracking began ${formatAdminDate(since)} IST. Earlier traffic is unavailable in this report.`}
                {!since && " This report will populate as the site records public page views."}
              </p>
            </div>

            <div className="grid gap-6 xl:grid-cols-2">
              <TrafficTable heading="Traffic by module" label="Module" empty="No module traffic recorded for these dates."
                rows={report.modules.map((row) => ({
                  ...row,
                  key: row.label ?? "",
                  label: <Link href={link({ module: row.label ?? "" })} className="text-primary hover:underline"
                    aria-current={selectedModule === row.label ? "true" : undefined}>
                    {trafficModuleName(row.label ?? "")}
                  </Link>,
                }))} />
              <TrafficTable heading="Traffic by day" label="Date (IST)" empty="No daily traffic recorded for these dates."
                rows={report.days.map((row) => ({
                  ...row,
                  key: row.label ?? "",
                  label: dateLabel.format(new Date(row.label ?? "")),
                }))} />
            </div>

            <TrafficTable heading="Pages by views" label="Page" empty="No page traffic recorded for these filters."
              rows={report.pages.map((row) => ({
                ...row, key: row.label ?? "", label: <span className="font-mono text-xs">{row.label}</span>,
              }))} />
            {(page > 1 || report.hasMore) && (
              <nav aria-label="Traffic page results" className="flex items-center gap-3 text-sm">
                {page > 1 && <Button asChild variant="outline" size="sm"><Link href={link({ page: String(page - 1) })}>Previous</Link></Button>}
                <span>Page {page}</span>
                {report.hasMore && <Button asChild variant="outline" size="sm"><Link href={link({ page: String(page + 1) })}>Next</Link></Button>}
              </nav>
            )}
          </>
        )}
    </div>
  );
}
