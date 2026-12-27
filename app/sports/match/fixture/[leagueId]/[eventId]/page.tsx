import { notFound } from "next/navigation";
import { PageBack } from "@/components/site/page-back";
import { LiveFixtureScorecard } from "@/components/sports/live-fixture-scorecard";
import { buildMetadata } from "@/lib/seo";
import { getEspnMatchDetail } from "@/lib/sports/espn-match-detail";
import { publicSportsMatch } from "@/lib/sports/public-presentation";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ leagueId: string; eventId: string }> };

async function loadMatch(params: Props["params"]) {
  const { leagueId, eventId } = await params;
  return getEspnMatchDetail(Number(leagueId), Number(eventId));
}

export async function generateMetadata({ params }: Props) {
  const detail = await loadMatch(params);
  const title = detail
    ? `${detail.match.team1.shortName} vs ${detail.match.team2.shortName} scorecard`
    : "Cricket scorecard";
  return buildMetadata({ title, noIndex: true });
}

export default async function CricketScorecard({ params }: Props) {
  const detail = await loadMatch(params);
  if (!detail) notFound();

  return (
    <div className="container max-w-5xl space-y-6 py-6 sm:space-y-8 sm:py-10">
      <PageBack href="/sports" label="Sports" />
      <LiveFixtureScorecard initial={{ match: publicSportsMatch(detail.match), innings: detail.innings }} />
    </div>
  );
}
