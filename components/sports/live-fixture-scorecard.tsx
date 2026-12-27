"use client";

import { CalendarDays, MapPin } from "lucide-react";
import { BandAd } from "@/components/ads/band-ad";
import { InningsBlock } from "./match-detail-tabs";
import { ScoreTeam } from "./score-team";
import { useLiveScores } from "./live-scores-provider";
import { cricketMatchFormat, cricketMatchHref } from "@/lib/sports/public-presentation";
import { getMatchScoreSummary } from "@/lib/sports/transformers";
import { LIVE_SCORE_MAX_AGE_MS, type LiveScoreDetail } from "@/lib/sports/live-score-types";

export function LiveFixtureScorecard({ initial }: { initial: LiveScoreDetail }) {
  const frame = useLiveScores();
  const updates = frame?.detail;
  const { match, innings } = updates && updates.match.href === cricketMatchHref(initial.match) ? updates : initial;
  const stale = match.isLive && frame && Date.now() - frame.updatedAt > LIVE_SCORE_MAX_AGE_MS;
  const title = `${match.team1.name} vs ${match.team2.name}`;
  const scores = getMatchScoreSummary(match);
  const start = Date.parse(match.startDate);
  const date = Number.isFinite(start) ? new Intl.DateTimeFormat("en-IN", {
    dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Kolkata",
  }).format(start) : "";

  return (
    <>
      <header data-scorecard-match={match.id} className="overflow-hidden rounded-3xl border border-blue-200 bg-blue-100 text-slate-900 shadow-sm dark:border-blue-400/20 dark:bg-[#192943] dark:text-blue-50">
        <div className="px-4 py-3.5 text-center sm:px-6 sm:py-5">
          <p className="text-sm font-medium text-current">{match.seriesName}</p>
          <h1 className="mt-1 font-display text-xl font-bold tracking-tight sm:text-2xl">{title}</h1>
          <div className="mt-2 flex flex-wrap items-center justify-center gap-2 text-xs text-current">
            <span>{[match.matchDesc, cricketMatchFormat(match)].filter(Boolean).join(" · ")}</span>
            <span className={match.isLive ? "rounded-full bg-red-700 px-2.5 py-1 font-bold text-white" : "rounded-full bg-white/60 dark:bg-white/10 px-2.5 py-1"}>
              {stale ? "Last synced score" : match.isLive ? "LIVE" : match.stateTitle || match.state}
            </span>
          </div>
          <div className="mx-auto mt-3 grid max-w-md grid-cols-2 divide-x divide-blue-200 dark:divide-blue-400/20 rounded-2xl border border-blue-200 dark:border-blue-400/20 bg-white/65 dark:bg-white/5 py-2.5 sm:py-3">
            <div className="min-w-0 px-2 sm:px-4"><ScoreTeam team={match.team1} score={scores.team1} large /></div>
            <div className="min-w-0 px-2 sm:px-4"><ScoreTeam team={match.team2} score={scores.team2} large /></div>
          </div>
          {match.status && <p className="mt-2 text-xs font-semibold sm:text-sm text-current">{match.status}</p>}
        </div>
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-blue-200 dark:border-blue-400/20 px-4 py-2 text-xs text-current sm:px-6">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2">
            {match.venue && <span className="inline-flex items-center gap-1.5"><MapPin aria-hidden className="size-3.5" />{match.venue.ground}</span>}
            {date && <time dateTime={match.startDate} className="inline-flex items-center gap-1.5"><CalendarDays aria-hidden className="size-3.5" />{date} IST</time>}
          </div>
        </div>
      </header>

      <section aria-labelledby="innings-heading" className="space-y-4">
        <h2 id="innings-heading" className="font-display text-2xl font-bold">Innings scorecard</h2>
        {innings.length
          ? innings.map((entry) => <InningsBlock key={entry.id} innings={entry} />)
          : <p className="rounded-xl border bg-card px-4 py-5 text-sm text-muted-foreground">Innings details will appear when they are available.</p>}
      </section>
      {innings.some((inning) => inning.batsmen.length > 0) && <BandAd slotKey="horizontal" placement="sports-after-innings" />}
    </>
  );
}
