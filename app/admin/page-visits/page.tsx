import Link from "next/link";
import { redirect } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { formatAdminDate } from "@/lib/admin/list-filters";
import { getCurrentUser } from "@/lib/auth";
import { isAdminRole } from "@/lib/auth/roles";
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

export default async function AdminPageVisits({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const session = await getCurrentUser();
  if (!session) redirect(`/auth/sign-in?next=${VISITS_PATH}`);
  if (!isAdminRole(session.role)) redirect("/dashboard?error=admin_required");

  const params = await searchParams;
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
    const query = new URLSearchParams({ page: String(nextPage) });
    if (from) query.set("from", from);
    if (to) query.set("to", to);
    return `${VISITS_PATH}?${query}`;
  }

  return (
    <div className="container max-w-6xl space-y-6 py-8">
      <header>
        <h1 className="font-display text-3xl font-extrabold tracking-tight md:text-4xl">
          Page visits
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Pages visited by signed-in users, newest first. Dates and times are in IST.
        </p>
      </header>

      <form action={VISITS_PATH} method="get" className="flex flex-wrap items-end gap-3">
        <label className="space-y-1 text-sm font-medium">
          <span>From date</span>
          <Input type="date" name="from" defaultValue={start ? from : ""} />
        </label>
        <label className="space-y-1 text-sm font-medium">
          <span>To date</span>
          <Input type="date" name="to" defaultValue={end ? to : ""} />
        </label>
        <Button type="submit" className="h-11">Apply filters</Button>
        {(from || to) && (
          <Button asChild variant="ghost" className="h-11">
            <Link href={VISITS_PATH}>Clear filters</Link>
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
        <p className="rounded-xl border bg-card p-5 text-sm text-muted-foreground">
          {from || to ? "No page visits found in this date range." : "No page visits found."}
        </p>
      ) : (
        <div className="overflow-x-auto rounded-xl border bg-card">
          <table className="w-full min-w-[36rem] text-left text-sm" aria-label="Page visit history">
            <thead className="border-b bg-muted/40 text-muted-foreground">
              <tr>
                <th scope="col" className="px-4 py-3">User</th>
                <th scope="col" className="px-4 py-3">Page</th>
                <th scope="col" className="px-4 py-3">Visit time (IST)</th>
              </tr>
            </thead>
            <tbody className="divide-y">
              {rows.map((visit) => (
                <tr key={visit.id}>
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
            <Button asChild variant="outline" size="sm">
              <Link href={pageLink(page - 1)} prefetch={false}>Previous</Link>
            </Button>
          )}
          <span className="text-sm text-muted-foreground">Page {page}</span>
          {visits.length > PAGE_SIZE && (
            <Button asChild variant="outline" size="sm">
              <Link href={pageLink(page + 1)} prefetch={false}>Next</Link>
            </Button>
          )}
        </nav>
      )}
    </div>
  );
}
