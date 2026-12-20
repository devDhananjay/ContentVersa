import { NextResponse } from "next/server";
import { flattenSearchHits, MAX_SITE_QUERY_LENGTH, searchMovieMatches, searchSite } from "@/lib/search/site-search";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const query = (params.get("q")?.trim() ?? "").slice(0, MAX_SITE_QUERY_LENGTH);
  if (query.length < 2) {
    return NextResponse.json({ query, hits: [] });
  }
  if (params.get("scope") === "movies") {
    try {
      const hits = await searchMovieMatches(query);
      return NextResponse.json({ query, total: hits.length, hits });
    } catch {
      return NextResponse.json({ query, hits: [] }, { status: 503 });
    }
  }
  const result = await searchSite(query, { locale: params.get("locale") === "hi" ? "hi" : "en", suggestions: true });
  return NextResponse.json({
    query: result.query,
    total: result.total,
    hits: flattenSearchHits(result, 8),
  });
}
