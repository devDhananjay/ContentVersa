"use client";

import Link from "next/link";
import { Tv, Circle } from "lucide-react";
import { useLiveScores } from "@/components/sports/live-scores-provider";
import { cricketMatchHref } from "@/lib/sports/public-presentation";
import { getMatchScoreSummary } from "@/lib/sports/transformers";
import { getTeamBadge } from "@/lib/sports/team-badge";

export function CricketStrip() {
  const lists = useLiveScores()?.lists;
  const matches = lists ? [...lists.live.slice(0, 12), ...lists.upcoming.slice(0, 4), ...lists.recent.slice(0, 4)].map((match) => {
    const scores = getMatchScoreSummary(match);
    return {
      ...match, href: cricketMatchHref(match),
      team1: { name: match.team1.shortName, fullName: match.team1.name, score: scores.team1 === "—" ? undefined : scores.team1 },
      team2: { name: match.team2.shortName, fullName: match.team2.name, score: scores.team2 === "—" ? undefined : scores.team2 },
    };
  }) : [];

  if (!matches.length) return null;

  const loop = [...matches, ...matches];

  return (
    <section
      id="cricket-strip"
      className="scroll-mt-20 border-b border-border/40 bg-blue-500/5"
    >
      <div className="container py-3 md:py-4">
        <div className="flex items-center gap-3">
          <Link
            href="/sports"
            className="flex shrink-0 items-center gap-1.5 rounded-full bg-blue-100 px-3 py-1 text-[11px] font-bold uppercase tracking-widest text-slate-800 dark:bg-[#223653] dark:text-blue-50"
          >
            <Tv className="h-3.5 w-3.5" />
            Cricket
          </Link>

          <div className="relative h-12 min-w-0 flex-1 overflow-hidden [contain:paint] [isolation:isolate]">
            <div className="pointer-events-none absolute inset-y-0 left-0 z-[1] w-8 bg-gradient-to-r from-background to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 z-[1] w-8 bg-gradient-to-l from-background to-transparent" />

            <div className="absolute inset-0 overflow-hidden">
            <div className="flex h-full w-max items-center gap-3 animate-marquee-cricket hover:[animation-play-state:paused]">
              {loop.map((m, i) => {
                const badge1 = getTeamBadge(m.team1.fullName, m.team1.name);
                const badge2 = getTeamBadge(m.team2.fullName, m.team2.name);
                return (
                  <Link
                    key={`${m.id}-${i}`}
                    href={m.href}
                    className={`inline-flex shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-[11px] leading-none transition-colors ${badge1.cardClass}`}
                  >
                    {m.isLive && (
                      <Circle className="h-1.5 w-1.5 fill-red-500 text-red-500 animate-pulse" />
                    )}
                    <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                      <span aria-hidden className="text-xs leading-none">{badge1.icon}</span>
                      <span>{m.team1.name}</span>
                    </span>
                    {m.team1.score && (
                      <span className="text-muted-foreground">{m.team1.score}</span>
                    )}
                    <span className="text-[10px] text-muted-foreground/70">vs</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-foreground">
                      <span aria-hidden className="text-xs leading-none">{badge2.icon}</span>
                      <span>{m.team2.name}</span>
                    </span>
                    {m.team2.score && (
                      <span className="text-muted-foreground">{m.team2.score}</span>
                    )}
                    <span className="max-w-[150px] truncate border-l border-border/50 pl-1.5 text-[10px] text-muted-foreground">
                      {m.status}
                    </span>
                  </Link>
                );
              })}
            </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
