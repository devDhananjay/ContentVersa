import type { SearchRow } from "@/lib/analytics/search-console";

export type ToolSearchQuery = Pick<SearchRow, "clicks" | "impressions" | "ctr" | "position"> & {
  query: string;
};

export function getTopToolQueries(rows: readonly SearchRow[], allowed: ReadonlyMap<string, string>) {
  const queriesByPath = new Map<string, ToolSearchQuery[]>();
  for (const { keys, clicks, impressions, ctr, position } of rows) {
    const [url, query] = keys;
    const path = allowed.get(url);
    if (!path || !query?.trim() || impressions < 1) continue;
    const queries = queriesByPath.get(path) ?? [];
    queries.push({ query: query.trim(), clicks, impressions, ctr, position });
    queriesByPath.set(path, queries);
  }

  for (const [path, queries] of queriesByPath) {
    queries.sort((a, b) => b.impressions - a.impressions || b.clicks - a.clicks || a.query.localeCompare(b.query));
    const seen = new Set<string>();
    const shortlist = queries.filter(({ query }) => {
      const key = query.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    }).slice(0, 3);
    queriesByPath.set(path, shortlist);
  }
  return queriesByPath;
}
