"use client";

import Link from "next/link";
import { cricketMatchHref } from "@/lib/sports/public-presentation";
import { TickerMarquee } from "@/components/site/ticker-marquee";
import { getMatchScoreSummary } from "@/lib/sports/transformers";
import { useDictionary } from "@/components/i18n/use-dictionary";
import type { SportMatch } from "@/lib/sports/types";
import { LocaleLink } from "@/components/i18n/locale-link";
import { getTeamBadge } from "@/lib/sports/team-badge";
import type { LiveMatchSeed } from "@/lib/sports/live-score-types";
import { useLiveMatches } from "./live-scores-provider";

export function LiveMatchTicker({ initial }: { initial: LiveMatchSeed | null }) {
  const { t } = useDictionary();
  const live = useLiveMatches(initial);
  return (
    <div role="region" aria-label={t("home.hubLiveCricket")} className="flex h-9 min-w-0 items-center gap-2 rounded-xl border border-border/70 bg-background/75 px-1.5 sm:px-2">
      <LocaleLink href="/sports" prefetch={false} className="inline-flex shrink-0 items-center gap-1.5 border-r border-border pr-1.5 text-[10px] font-bold tracking-wide text-accent hover:underline sm:pr-2">
        <span aria-hidden className="cricket-tricolor-dot size-1.5 rounded-full" />
        {t("home.hubLiveCricket")}
      </LocaleLink>
      {live.length > 0 ? (
        <TickerMarquee speed={30}>
          {(duplicate) => live.map((match) => <TickerMatch key={match.id} match={match} duplicate={duplicate} />)}
        </TickerMarquee>
      ) : (
        <span className="min-w-0 truncate text-[11px] text-muted-foreground">
          {t("hubs.matchesEmptyLive")}
        </span>
      )}
    </div>
  );
}

function TickerMatch({ match, duplicate }: { match: SportMatch; duplicate: boolean }) {
  const summary = getMatchScoreSummary(match);
  const team1 = summary.team1;
  const team2 = summary.team2;
  const badge1 = getTeamBadge(match.team1.name, match.team1.shortName);
  const badge2 = getTeamBadge(match.team2.name, match.team2.shortName);

  return (
    <Link
      href={cricketMatchHref(match)}
      prefetch={false}
      tabIndex={duplicate ? -1 : undefined}
      className={`inline-flex h-6 shrink-0 items-center gap-1.5 rounded-md border px-2 text-[10px] leading-none transition-colors ${badge1.cardClass}`}
    >
      <span className="inline-flex items-center gap-1 font-semibold text-foreground">
        <span aria-hidden className="text-[11px] leading-none">{badge1.icon}</span>
        <span>{match.team1.shortName}{team1 && team1 !== "—" && ` ${team1}`}</span>
      </span>
      <span className="text-[9.5px] text-muted-foreground/80">vs</span>
      <span className="inline-flex items-center gap-1 font-semibold text-foreground">
        <span aria-hidden className="text-[11px] leading-none">{badge2.icon}</span>
        <span>{match.team2.shortName}{team2 && team2 !== "—" && ` ${team2}`}</span>
      </span>
      {match.status && (
        <span className="max-w-[10.5rem] truncate border-l border-border/50 pl-1.5 text-[9.5px] text-muted-foreground">
          {match.status}
        </span>
      )}
    </Link>
  );
}
