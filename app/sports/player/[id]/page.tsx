import { redirect } from "next/navigation";
import Link from "next/link";
import { PageBack } from "@/components/site/page-back";
import type { Metadata } from "next";
import { BandAd } from "@/components/ads/band-ad";
import { HubAdSense } from "@/components/ads/hub-adsense";
import { Badge } from "@/components/ui/badge";
import { PlayerStatsTableView } from "@/components/sports/player-stats-table";
import { PlayerAvatar } from "@/components/sports/player-avatar";
import { CricketNewsCard } from "@/components/sports/cricket-news-card";
import {
  getPlayerBattingStats,
  getPlayerBowlingStats,
  getPlayerNews,
  getPlayerProfile,
} from "@/lib/sports/data";
import { buildMetadata } from "@/lib/seo";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { getDictionary, t } from "@/lib/i18n/get-dictionary";
import { publicSportsImage } from "@/lib/sports/public-presentation";

export const dynamic = "force-dynamic";

const playerDate = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "UTC" });

function formatPlayerDate(value: string) {
  const time = Date.parse(value);
  return Number.isFinite(time) ? playerDate.format(time) : value;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const profile = await getPlayerProfile(Number(id));
  if (!profile) return buildMetadata({ title: "Player", noIndex: true });
  return buildMetadata({
    title: profile.name,
    description: `${profile.name} — ${profile.role ?? "Cricket player"} profile and stats.`,
    path: `/sports/player/${id}`,
    image: publicSportsImage(profile.imageUrl),
    noIndex: true,
  });
}

export default async function PlayerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const playerId = Number(id);
  if (!Number.isFinite(playerId)) redirect("/sports/players");

  const [profile, batting, bowling, news] = await Promise.all([
    getPlayerProfile(playerId),
    getPlayerBattingStats(playerId),
    getPlayerBowlingStats(playerId),
    getPlayerNews(playerId, 6),
  ]);

  if (!profile) redirect("/sports/players");

  const locale = await getRequestLocale();
  const dict = getDictionary(locale);

  const details = [
    { label: "Born", value: profile.dob && formatPlayerDate(profile.dob) },
    { label: "Birthplace", value: profile.birthPlace },
    { label: "Batting style", value: profile.battingStyle },
    { label: "Bowling style", value: profile.bowlingStyle },
    { label: "Teams", value: profile.teams },
    ...Object.entries(profile.debuts ?? {}).map(([format, date]) => ({
      label: `${format} debut`, value: formatPlayerDate(date),
    })),
  ].filter(({ value }) => value);

  return (
    <div className="container py-8 md:py-12 max-w-4xl">
      <PageBack
        href="/sports/players"
        label={t(dict, "hubs.sportsNavPlayers")}
        className="mb-6"
      />

      <div className="rounded-3xl border bg-card overflow-hidden mb-8">
        <div className="flex flex-col items-start gap-5 bg-blue-700/5 p-5 sm:flex-row sm:items-center md:p-8">
          <PlayerAvatar name={profile.name} imageUrl={profile.imageUrl} sizes="112px" className="size-28 rounded-2xl border text-3xl" />
          <div className="flex-1">
            <h1 className="font-display text-3xl md:text-4xl font-extrabold">
              {profile.fullName ?? profile.name}
            </h1>
            <div className="flex flex-wrap gap-2 mt-3">
              {profile.role && <Badge variant="neon">{profile.role}</Badge>}
              {profile.intlTeam && (
                profile.teamId ? (
                  <Link href={`/sports/team/${profile.teamId}`} className="rounded-full focus-visible:outline">
                    <Badge variant="outline">{profile.intlTeam}</Badge>
                  </Link>
                ) : <Badge variant="outline">{profile.intlTeam}</Badge>
              )}
            </div>
          </div>
        </div>

        {details.length > 0 && (
          <div className="border-t p-5 md:p-8">
            <h2 className="mb-4 font-display text-lg font-bold">Player details</h2>
            <dl className="grid grid-cols-1 gap-x-5 gap-y-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
              {details.map(({ label, value }) => (
                <div key={label}>
                  <dt className="text-muted-foreground">{label}</dt>
                  <dd className="mt-0.5 font-semibold">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        )}

        {profile.bio && (
          <div className="p-6 md:p-8 border-t">
            <h2 className="font-display font-bold mb-3">About</h2>
            <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-line line-clamp-[12]">
              {profile.bio}
            </p>
          </div>
        )}
      </div>

      <div className="space-y-6">
        <PlayerStatsTableView title="Batting Statistics" stats={batting} />
        <PlayerStatsTableView title="Bowling Statistics" stats={bowling} />
      </div>
      {(profile.sourceLabel || profile.photoCredit) && (
        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
          {profile.sourceLabel && profile.sourceUrl && (
            <a href={profile.sourceUrl} className="underline underline-offset-4">{profile.sourceLabel} career data</a>
          )}
          {profile.photoCredit && (
            <a href={profile.photoCredit.url} className="underline underline-offset-4">Photo by {profile.photoCredit.label}</a>
          )}
        </div>
      )}

      <BandAd slotKey="horizontal" className="mt-8" />
      <HubAdSense className="!px-0" />

      {news.length > 0 && (
        <section className="mt-12">
          <h2 className="font-display text-2xl font-extrabold mb-2">
            Related <span className="text-gradient">News</span>
          </h2>
          <p className="text-sm text-muted-foreground mb-6">
            Latest cricket headlines featuring {profile.name}
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            {news.map((item) => (
              <CricketNewsCard key={item.id} item={item} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
