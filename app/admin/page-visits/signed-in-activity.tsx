import Link from "next/link";
import { Calendar, ChevronLeft, ChevronRight, Clock, Filter, Link2, RotateCcw, User, UserCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatAdminDate } from "@/lib/admin/list-filters";
import { isDatabaseConfigured, prisma, safeDbQuery } from "@/lib/prisma";

const VISITS_PATH = "/admin/page-visits";
const PAGE_SIZE = 50;

function parseIstDate(value: string, endOfDay = false): Date | undefined {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return undefined;
  const utcDate = new Date(`${value}T00:00:00Z`);
  if (Number.isNaN(utcDate.getTime()) || utcDate.toISOString().slice(0, 10) !== value) {
    return undefined;
  }
  const time = endOfDay ? "23:59:59.999" : "00:00:00";
  return new Date(`${value}T${time}+05:30`);
}

export async function SignedInActivity({ params }: { params: Record<string, string | string[] | undefined> }) {
  const from = typeof params.from === "string" ? params.from : "";
  const to = typeof params.to === "string" ? params.to : "";
  const start = parseIstDate(from);
  const end = parseIstDate(to, true);
  const invalidRange = (from && !start) || (to && !end) || (start && end && start > end);
  const requestedPage = Number(params.page);
  const page = Number.isSafeInteger(requestedPage) && requestedPage >= 1 &&
    requestedPage <= Math.floor(2_147_483_647 / PAGE_SIZE) ? requestedPage : 1;

  const visits = !invalidRange && isDatabaseConfigured()
    ? await safeDbQuery(null, () => prisma.userPageVisit.findMany({
      where: start || end ? { visitedAt: { gte: start, lte: end } } : undefined,
      orderBy: [{ visitedAt: "desc" }, { id: "desc" }],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE + 1,
      select: {
        id: true,
        path: true,
        visitedAt: true,
        user: { select: { id: true, name: true, username: true } },
      },
    }), "admin-page-visits")
    : null;
  const rows = visits?.slice(0, PAGE_SIZE) ?? [];

  function pageLink(nextPage: number) {
    const query = new URLSearchParams({ view: "activity", page: String(nextPage) });
    if (from) query.set("from", from);
    if (to) query.set("to", to);
    return `${VISITS_PATH}?${query}`;
  }

  return (
    <div className="space-y-6">
      <header className="flex items-center gap-3">
        <span className="grid size-10 shrink-0 place-items-center rounded-xl border border-[#efdfc6] bg-[#faf0df] text-[#8c5a20] dark:border-white/10 dark:bg-[#f0c992]/10 dark:text-[#efc995]" aria-hidden="true">
          <UserCheck className="size-5" />
        </span>
        <div>
          <h2 className="font-display text-2xl font-bold">Signed-in activity</h2>
          <p className="text-sm text-muted-foreground">
            Pages visited by signed-in users, newest first. Dates and times are in IST.
          </p>
        </div>
      </header>

      <form action={VISITS_PATH} method="get" className="flex flex-wrap items-end gap-3 rounded-2xl border border-[#e5d9c7] bg-card p-4 shadow-sm dark:border-white/10">
        <input type="hidden" name="view" value="activity" />
        <label className="space-y-1 text-sm font-medium">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="size-3.5 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
            From date
          </span>
          <Input type="date" name="from" defaultValue={start ? from : ""} />
        </label>
        <label className="space-y-1 text-sm font-medium">
          <span className="inline-flex items-center gap-1.5">
            <Calendar className="size-3.5 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
            To date
          </span>
          <Input type="date" name="to" defaultValue={end ? to : ""} />
        </label>
        <Button type="submit" className="h-11 gap-1.5">
          <Filter className="size-4" aria-hidden="true" />
          Apply filters
        </Button>
        {(from || to) && (
          <Button asChild variant="ghost" className="h-11 gap-1.5">
            <Link href={`${VISITS_PATH}?view=activity`}>
              <RotateCcw className="size-4" aria-hidden="true" />
              Clear filters
            </Link>
          </Button>
        )}
      </form>

      {invalidRange ? (
        <p role="alert" className="text-sm text-destructive">
          Enter valid dates. The from date must be on or before the to date.
        </p>
      ) : !visits ? (
        <p role="alert" className="text-sm text-muted-foreground">
          Page visits could not be loaded. Try refreshing this page.
        </p>
      ) : rows.length === 0 ? (
        <p className="rounded-2xl border border-[#e5d9c7] bg-card p-5 text-sm text-muted-foreground dark:border-white/10">
          {from || to ? "No page visits found in this date range." : "No page visits found."}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-[#e5d9c7] bg-card shadow-sm dark:border-white/10">
          <table className="w-full min-w-[36rem] text-left text-sm" aria-label="Page visit history">
            <thead className="border-b bg-muted/40 text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-3">
                  <span className="inline-flex items-center gap-1.5"><User className="size-3.5" aria-hidden="true" />User</span>
                </th>
                <th scope="col" className="px-4 py-3">
                  <span className="inline-flex items-center gap-1.5"><Link2 className="size-3.5" aria-hidden="true" />Page</span>
                </th>
                <th scope="col" className="px-4 py-3">
                  <span className="inline-flex items-center gap-1.5"><Clock className="size-3.5" aria-hidden="true" />Visit time (IST)</span>
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/70">
              {rows.map((visit) => (
                <tr key={visit.id} className="transition-colors hover:bg-muted/25">
                  <td className="px-4 py-3">
                    <Link href={`/admin/users/${visit.user.id}`} className="font-medium hover:underline">
                      {visit.user.name || visit.user.username}
                    </Link>
                    <p className="text-xs text-muted-foreground">@{visit.user.username}</p>
                  </td>
                  <td className="min-w-40 break-all px-4 py-3 font-mono text-xs">{visit.path}</td>
                  <td className="whitespace-nowrap px-4 py-3">
                    <time dateTime={visit.visitedAt.toISOString()}>{formatAdminDate(visit.visitedAt)}</time>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {visits && (page > 1 || visits.length > PAGE_SIZE) && (
        <nav aria-label="Page visit pagination" className="flex flex-wrap items-center gap-3">
          {page > 1 && (
            <Button asChild variant="outline" size="sm" className="gap-1">
              <Link href={pageLink(page - 1)} prefetch={false}><ChevronLeft className="size-4" aria-hidden="true" />Previous</Link>
            </Button>
          )}
          <span className="text-sm text-muted-foreground">Page {page}</span>
          {visits.length > PAGE_SIZE && (
            <Button asChild variant="outline" size="sm" className="gap-1">
              <Link href={pageLink(page + 1)} prefetch={false}>Next<ChevronRight className="size-4" aria-hidden="true" /></Link>
            </Button>
          )}
        </nav>
      )}
    </div>
  );
}
