import { NextResponse } from "next/server";
import { getCricketMatchList } from "@/lib/sports/data";
import { getMatchScoreSummary } from "@/lib/sports/transformers";

export const dynamic = "force-dynamic";

export async function GET() {
  const [live, upcoming, recent] = await Promise.all([
    getCricketMatchList("live").catch(() => []),
    getCricketMatchList("upcoming").catch(() => []),
    getCricketMatchList("recent").catch(() => []),
  ]);
  const matches = [...live.slice(0, 12), ...upcoming.slice(0, 4), ...recent.slice(0, 4)];
  return NextResponse.json(matches.map((match) => {
    const scores = getMatchScoreSummary(match);
    return {
      id: String(match.id),
      title: `${match.team1.shortName} vs ${match.team2.shortName}`,
      status: match.status || match.stateTitle,
      team1: { name: match.team1.shortName, score: scores.team1 === "—" ? undefined : scores.team1 },
      team2: { name: match.team2.shortName, score: scores.team2 === "—" ? undefined : scores.team2 },
      isLive: match.isLive,
      href: match.href ?? `/sports/match/${match.id}`,
    };
  }), {
    headers: { "Cache-Control": "no-store" },
  });
}
