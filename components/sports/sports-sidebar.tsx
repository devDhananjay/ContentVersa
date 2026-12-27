"use client";

import Link from "next/link";
import { cricketMatchFormat, cricketMatchHref } from "@/lib/sports/public-presentation";
import Image from "next/image";
import { ArrowRight, CalendarDays, Clock3, Shield } from "lucide-react";
import type {
  PlayerRanking,
  PointsTableRow,
  RankingFormat,
  SportMatch,
  TrendingPlayer,
} from "@/lib/sports/types";
import { cricketTeamArtwork } from "@/lib/sports/team-artwork";
import { IccRankings } from "@/components/sports/icc-rankings";
import { TrendingPlayers } from "@/components/sports/trending-players";
import { PointsTable } from "@/components/sports/points-table";
import { MrecAd } from "@/components/ads/mrec-ad";
import { useDictionary } from "@/components/i18n/use-dictionary";
import { useLiveScores } from "./live-scores-provider";

interface SportsSidebarProps {
  upcoming: SportMatch[];
  rankingsByFormat: Partial<Record<RankingFormat, PlayerRanking[]>>;
  trendingPlayers: TrendingPlayer[];
  pointsTable: PointsTableRow[];
  pointsTableSeriesName?: string;
}

const fixtureDay = new Intl.DateTimeFormat("en-IN", {
  weekday: "short", day: "numeric", month: "short", timeZone: "Asia/Kolkata",
});
const fixtureTime = new Intl.DateTimeFormat("en-IN", {
  hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata",
});

function FixtureTeam({ team }: { team: SportMatch["team1"] }) {
  const artwork = cricketTeamArtwork(team);
  return (
    <span className="flex min-w-0 flex-col items-center gap-1.5 text-center">
      <span className="grid h-9 w-12 place-items-center overflow-hidden rounded-md border border-border/80 bg-muted">
        {artwork ? (
          <Image
            src={artwork.src}
            width={48}
            height={36}
            alt=""
            className={artwork.kind === "crest" ? "h-full w-full object-contain p-0.5" : "h-full w-full object-contain"}
            unoptimized
          />
        ) : <Shield aria-hidden className="size-4 text-muted-foreground" />}
      </span>
      <span className="text-sm font-extrabold leading-none text-foreground">{team.shortName}</span>
      <span className="max-w-full truncate text-[11px] text-muted-foreground" title={team.name}>{team.name}</span>
    </span>
  );
}

function FixtureCard({ match }: { match: SportMatch }) {
  const start = Date.parse(match.startDate);
  const hasDate = Number.isFinite(start);
  const format = cricketMatchFormat(match);
  return (
    <Link
      href={cricketMatchHref(match)}
      className="group block rounded-2xl border border-border/80 bg-background px-3 py-3 transition-colors hover:border-blue-600/40 hover:bg-blue-500/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
    >
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-xs font-medium text-muted-foreground" title={match.seriesName}>{match.seriesName}</span>
        <span className="flex shrink-0 items-center gap-1.5">
          <span className="rounded-full bg-blue-700/10 px-2 py-0.5 text-[10px] font-bold text-blue-800 dark:text-blue-300">{format}</span>
          <ArrowRight className="size-3.5 text-muted-foreground transition-[color,transform] group-hover:text-blue-700 motion-safe:group-hover:translate-x-0.5 dark:group-hover:text-blue-300" aria-hidden />
        </span>
      </div>
      <div className="my-3 grid grid-cols-[1fr_auto_1fr] items-center gap-2">
        <FixtureTeam team={match.team1} />
        <span className="text-xs font-medium text-muted-foreground">vs</span>
        <FixtureTeam team={match.team2} />
      </div>
      <div className="flex items-center justify-center gap-1.5 border-t border-border/70 pt-2.5 text-xs font-medium text-muted-foreground">
        <Clock3 className="size-3.5 shrink-0" aria-hidden />
        {hasDate ? (
          <time dateTime={match.startDate} className="tabular-nums">
            {fixtureDay.format(start)} · {fixtureTime.format(start)} IST
          </time>
        ) : <span>{match.status || "Time to be announced"}</span>}
      </div>
    </Link>
  );
}

export function SportsSidebar({
  upcoming,
  rankingsByFormat,
  trendingPlayers,
  pointsTable,
  pointsTableSeriesName,
}: SportsSidebarProps) {
  const { t } = useDictionary();
  const miniUpcoming = (useLiveScores()?.lists.upcoming ?? upcoming).slice(0, 5);

  return (
    <aside className="space-y-6">
      <div className="rounded-2xl border bg-card p-4">
        <div className="flex items-center gap-2 mb-4">
          <CalendarDays className="size-4 text-blue-700 dark:text-blue-300" aria-hidden />
          <h3 className="font-display font-bold">Upcoming Fixtures</h3>
        </div>
        {miniUpcoming.length ? (
          <ul className="space-y-2.5">
            {miniUpcoming.map((match) => (
              <li key={match.id}>
                <FixtureCard match={match} />
              </li>
            ))}
          </ul>
        ) : (
          <p className="text-sm text-muted-foreground">{t("hubs.sportsNoFixtures")}</p>
        )}
      </div>

      <IccRankings rankingsByFormat={rankingsByFormat} />

      <MrecAd slotKey="sidebar" className="my-0" />

      <TrendingPlayers players={trendingPlayers} />

      <PointsTable rows={pointsTable} seriesName={pointsTableSeriesName} />
    </aside>
  );
}
