import { notFound, permanentRedirect } from "next/navigation";

export default async function LegacyScorecard({
  params,
}: {
  params: Promise<{ leagueId: string; eventId: string }>;
}) {
  const { leagueId, eventId } = await params;
  if (!/^\d+$/.test(leagueId) || !/^\d+$/.test(eventId)) notFound();
  permanentRedirect(`/sports/match/fixture/${leagueId}/${eventId}`);
}
