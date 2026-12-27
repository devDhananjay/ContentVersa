"use client";

import { ArrowRight } from "lucide-react";
import { LocaleLink } from "@/components/i18n/locale-link";
import { cricketMatchHref } from "@/lib/sports/public-presentation";
import { getMatchScoreSummary } from "@/lib/sports/transformers";
import type { SportMatch } from "@/lib/sports/types";
import { CricketTeamMark } from "./cricket-team-mark";
import { useSyncedMatch } from "./live-scores-provider";

const time = new Intl.DateTimeFormat("en-IN", {
  hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Asia/Kolkata",
});

export function CalendarMatchRow({ match: initial }: { match: SportMatch }) {
  const match = useSyncedMatch(initial);
  const href = cricketMatchHref(match);
  const scores = getMatchScoreSummary(match);
  const hasScore = scores.team1 !== "—" || scores.team2 !== "—";

  return (
    <LocaleLink href={href} className="group block rounded-xl border border-border bg-background p-3 transition hover:border-blue-700/40 hover:bg-blue-700/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs text-muted-foreground">{match.seriesName || match.matchDesc}</p>
          <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1.5 text-sm font-bold">
            <span className="inline-flex items-center gap-1.5"><CricketTeamMark name={match.team1.name} />{match.team1.name}</span>
            <span className="text-xs font-medium text-muted-foreground">vs</span>
            <span className="inline-flex items-center gap-1.5"><CricketTeamMark name={match.team2.name} />{match.team2.name}</span>
          </div>
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          {match.format && <span className="rounded-full bg-muted px-2 py-0.5 text-xs font-semibold">{match.format}</span>}
          <ArrowRight className="size-4 text-muted-foreground transition-[color,transform] group-hover:text-blue-700 motion-safe:group-hover:translate-x-0.5 dark:group-hover:text-blue-300" aria-hidden />
        </div>
      </div>
      {hasScore && (
        <p className="mt-2 text-xs font-semibold tabular-nums">
          {match.team1.shortName} {scores.team1} · {match.team2.shortName} {scores.team2}
        </p>
      )}
      <p className="mt-2 text-xs text-muted-foreground">
        {match.isLive || match.state === "Complete" ? (
          match.status || (match.isLive ? "Live" : "Complete")
        ) : (
          <><time dateTime={match.startDate}>{time.format(new Date(match.startDate))} IST</time>{match.venue?.ground && ` · ${match.venue.ground}`}</>
        )}
      </p>
    </LocaleLink>
  );
}
