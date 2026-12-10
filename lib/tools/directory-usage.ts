import "server-only";
import { unstable_cache } from "next/cache";
import { isDatabaseConfigured, prisma, safeDbQuery } from "@/lib/prisma";
import { directoryTools } from "./directory";

const readPopularTools = unstable_cache(async () => {
  const paths = directoryTools.flatMap(({ path }) => [path, `/hi${path}`]);
  const rows = await prisma.userPageVisit.groupBy({
    by: ["path"],
    where: { path: { in: paths }, visitedAt: { gte: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000) } },
    _count: { _all: true },
  });
  const totals = new Map<string, number>();
  for (const row of rows) {
    const path = row.path.replace(/^\/hi(?=\/)/, "");
    totals.set(path, (totals.get(path) ?? 0) + row._count._all);
  }
  return [...totals.entries()].sort(([pathA, countA], [pathB, countB]) => countB - countA || pathA.localeCompare(pathB))
    .slice(0, 5).map(([path]) => path);
}, ["tool-directory-popular-v1"], { revalidate: 900 });

export async function getPopularTools() {
  return isDatabaseConfigured() ? safeDbQuery([], readPopularTools, "tool directory visits") : [];
}
