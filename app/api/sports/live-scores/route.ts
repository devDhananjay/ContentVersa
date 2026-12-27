import { readLiveScoreSnapshot } from "@/lib/sports/live-score-db";
import { liveScoreFrame, liveScoreMatchPath } from "@/lib/sports/live-score-types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const snapshot = await readLiveScoreSnapshot();
  const match = liveScoreMatchPath(new URL(request.url).searchParams.get("match"));
  return Response.json(snapshot ? liveScoreFrame(snapshot, match) : { error: "Live scores are unavailable" }, {
    status: snapshot ? 200 : 503,
    headers: { "Cache-Control": "no-store" },
  });
}
