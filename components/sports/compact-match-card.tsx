import Link from "next/link";
import { cricketMatchFormat, cricketMatchHref } from "@/lib/sports/public-presentation";
import { ArrowRight } from "lucide-react";
import { getMatchScoreSummary } from "@/lib/sports/transformers";
import type { SportMatch } from "@/lib/sports/types";
import { cn } from "@/lib/utils";
import { ScoreTeam } from "./score-team";

export function CompactMatchCard({ match, fluid = false }: { match: SportMatch; fluid?: boolean }) {
  const scores = getMatchScoreSummary(match);
  const format = cricketMatchFormat(match);

  return (
    <Link
      href={cricketMatchHref(match)}
      prefetch={false}
      aria-label={`${match.team1.shortName} vs ${match.team2.shortName} scorecard`}
      className={cn(
        "group flex shrink-0 snap-start flex-col overflow-hidden rounded-xl border border-blue-200 bg-gradient-to-br from-card to-blue-50 text-foreground shadow-sm",
        "transition duration-200 hover:border-blue-400 hover:shadow-[0_8px_18px_-12px_#334e78] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 dark:border-blue-400/25 dark:to-blue-500/10 dark:hover:border-blue-400/60",
        fluid ? "w-full" : "w-[min(220px,78vw)]"
      )}
    >
      <div className="flex items-center justify-between gap-1.5 border-b border-blue-900/10 bg-blue-200/40 px-2 py-1 dark:border-blue-400/15 dark:bg-blue-400/10">
        <span className="truncate text-[11px] font-semibold leading-tight" title={[match.seriesName, match.matchDesc].filter(Boolean).join(" · ")}>{match.seriesName || match.matchDesc}</span>
        <span className={cn(
          "max-w-[40%] shrink-0 truncate rounded-md px-1.5 py-0.5 text-[9px] font-semibold leading-tight",
          match.isLive ? "flex items-center gap-1 bg-red-500/15 text-red-700 dark:text-red-300" : "bg-background/80 text-muted-foreground"
        )}>
          {match.isLive && <span aria-hidden className="size-1 rounded-full bg-red-500 motion-safe:animate-pulse" />}
          {match.isLive ? "LIVE" : match.stateTitle || match.state}
        </span>
      </div>
      <div className="flex flex-1 flex-col gap-0.5 px-2 py-1">
        <ScoreTeam team={match.team1} score={scores.team1} />
        <ScoreTeam team={match.team2} score={scores.team2} />
      </div>
      <div className="flex items-center gap-1.5 border-t border-border/60 px-2 py-0.5">
        {format && <span className="shrink-0 text-[9px] font-semibold text-muted-foreground">{format}</span>}
        <span className="min-w-0 flex-1 truncate text-[10px] font-medium leading-tight" title={match.status || match.stateTitle}>{match.status || match.stateTitle}</span>
        <span className="grid size-5 shrink-0 place-items-center rounded-md bg-blue-900/10 text-blue-900 dark:bg-blue-400/15 dark:text-blue-200">
          <ArrowRight aria-hidden className="size-3 motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:translate-x-1 motion-safe:group-focus-visible:translate-x-1" />
        </span>
      </div>
    </Link>
  );
}
