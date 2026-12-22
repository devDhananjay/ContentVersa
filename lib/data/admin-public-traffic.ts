import "server-only";
import { Prisma } from "@prisma/client";
import { isDatabaseConfigured, prisma, safeDbQuery } from "@/lib/prisma";

type Counts = { views: number; visitors: number };
type TrafficRow = Counts & { kind: "total" | "module" | "page" | "day"; label: string | null };

export const TRAFFIC_PAGE_SIZE = 25;

export async function getAdminPublicTraffic(start: Date, until: Date, module: string, page: number) {
  if (!isDatabaseConfigured()) return null;
  return safeDbQuery(null, async () => {
    const moduleFilter = module ? Prisma.sql`WHERE module = ${module}` : Prisma.empty;
    const rows = await prisma.$queryRaw<TrafficRow[]>`
      WITH events AS MATERIALIZED (
        SELECT "path", "module", "visitorKey",
          to_char("visitedAt" + interval '5 hours 30 minutes', 'YYYY-MM-DD') AS day
        FROM "SitePageView"
        WHERE "visitedAt" >= ${start.toISOString()}::timestamp
          AND "visitedAt" < ${until.toISOString()}::timestamp
      ), scoped AS (
        SELECT * FROM events ${moduleFilter}
      ), totals AS (
        SELECT
          CASE WHEN GROUPING("path") = 0 THEN 'page' WHEN GROUPING(day) = 0 THEN 'day' ELSE 'total' END AS kind,
          COALESCE("path", day) AS label,
          COUNT(*)::int AS views, COUNT(DISTINCT "visitorKey")::int AS visitors
        FROM scoped
        GROUP BY GROUPING SETS ((), ("path"), (day))
      )
      SELECT * FROM (
        SELECT kind, label, views, visitors FROM totals WHERE kind <> 'page'
        UNION ALL
        (SELECT kind, label, views, visitors FROM totals WHERE kind = 'page'
          ORDER BY views DESC, label ASC LIMIT ${TRAFFIC_PAGE_SIZE + 1} OFFSET ${(page - 1) * TRAFFIC_PAGE_SIZE})
        UNION ALL
        SELECT 'module', module, COUNT(*)::int, COUNT(DISTINCT "visitorKey")::int
        FROM events GROUP BY module
      ) AS report
      ORDER BY views DESC, label ASC
    `;

    const first = await prisma.sitePageView.findFirst({ orderBy: { visitedAt: "asc" }, select: { visitedAt: true } });
    const pages = rows.filter((row) => row.kind === "page");
    return {
      total: rows.find((row) => row.kind === "total") ?? { views: 0, visitors: 0 },
      modules: rows.filter((row) => row.kind === "module"),
      days: rows.filter((row) => row.kind === "day").sort((a, b) => (b.label ?? "").localeCompare(a.label ?? "")),
      pages: pages.slice(0, TRAFFIC_PAGE_SIZE),
      hasMore: pages.length > TRAFFIC_PAGE_SIZE,
      trackingSince: first?.visitedAt,
    };
  }, "admin-public-traffic");
}
