import { NextResponse } from "next/server";
import { flattenSearchHits, searchSite } from "@/lib/search/site-search";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const query = (new URL(request.url).searchParams.get("q")?.trim() ?? "").slice(0, 80);
  if (query.length < 2) {
    return NextResponse.json({ query, hits: [] });
  }
  const result = await searchSite(query);
  return NextResponse.json({
    query: result.query,
    total: result.total,
    hits: flattenSearchHits(result, 8),
  });
}
