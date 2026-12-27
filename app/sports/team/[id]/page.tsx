import { redirect } from "next/navigation";
import Image from "next/image";
import Link from "next/link";
import { PageBack } from "@/components/site/page-back";
import type { Metadata } from "next";
import { BandAd } from "@/components/ads/band-ad";
import { HubAdSense } from "@/components/ads/hub-adsense";
import { SportsNav } from "@/components/sports/sports-nav";
import { TeamDetailTabs } from "@/components/sports/team-detail-tabs";
import {
  getTeamById,
  getTeamPlayers,
  getTeamResults,
  getTeamSchedule,
} from "@/lib/sports/data";
import { cricketTeamArtwork } from "@/lib/sports/team-artwork";
import { buildMetadata } from "@/lib/seo";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { getDictionary, t } from "@/lib/i18n/get-dictionary";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const team = await getTeamById(Number(id));
  if (!team) return buildMetadata({ title: "Team", noIndex: true });
  return buildMetadata({
    title: team.name,
    description: `${team.name} cricket team — squad, schedule and results.`,
    path: `/sports/team/${id}`,
    noIndex: true,
  });
}

export default async function TeamPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const teamId = Number(id);
  if (!Number.isFinite(teamId)) redirect("/sports/teams");

  const [team, players, schedule, results] = await Promise.all([
    getTeamById(teamId),
    getTeamPlayers(teamId),
    getTeamSchedule(teamId),
    getTeamResults(teamId),
  ]);

  if (!team) redirect("/sports/teams");

  const img = cricketTeamArtwork(team)?.src;
  const locale = await getRequestLocale();
  const dict = getDictionary(locale);

  return (
    <div className="container py-8 md:py-12">
      <PageBack
        href="/sports/teams"
        label={t(dict, "hubs.sportsNavTeams")}
        className="mb-6"
      />

      <SportsNav />

      <div className="rounded-3xl border bg-card p-6 md:p-8 mb-8 flex flex-col sm:flex-row items-center gap-6">
        <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-full bg-muted">
          {img ? (
            <Image
              src={img}
              alt={team.shortName}
              fill
              sizes="96px"
              className="object-contain p-1"
              unoptimized
            />
          ) : (
            <div className="flex h-full w-full items-center justify-center text-2xl font-bold">
              {team.shortName}
            </div>
          )}
        </div>
        <div className="text-center sm:text-left">
          <h1 className="font-display text-3xl md:text-4xl font-extrabold">
            {team.name}
          </h1>
          <p className="text-muted-foreground mt-1">
            {team.countryName ?? team.shortName} · International
          </p>
          <Link href={`/sports/players?team=${team.id}`} className="mt-3 inline-block text-sm font-semibold underline underline-offset-4">
            Find {team.name} players
          </Link>
        </div>
      </div>

      <TeamDetailTabs
        players={players}
        squadLabel={team.logoUrl ? "Recent squad players" : "Squad"}
        schedule={schedule}
        results={results}
      />

      <BandAd slotKey="horizontal" className="mt-8" />
      <HubAdSense className="!px-0" />
    </div>
  );
}
