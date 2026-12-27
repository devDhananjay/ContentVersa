"use client";

import { useEffect, useState } from "react";
import { ArrowRight, X } from "lucide-react";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useLocale } from "@/components/i18n/use-dictionary";
import { CricketTeamMark } from "@/components/sports/cricket-team-mark";
import { useLiveScores } from "@/components/sports/live-scores-provider";
import { cricketMatchHref } from "@/lib/sports/public-presentation";
import { getMatchScoreSummary } from "@/lib/sports/transformers";
import { cn } from "@/lib/utils";

const dismissedKey = "cv.cricket.dismissed";

export function IndiaLiveScore() {
  const scores = useLiveScores();
  const hi = useLocale() === "hi";
  const match = scores?.lists.live.find(({ team1, team2 }) =>
    [team1, team2].some(({ name }) => /^india(?: women)?$/i.test(name.trim())),
  );
  const matchKey = match && cricketMatchHref(match);
  const [dismissed, setDismissed] = useState<string>();
  const [scrolled, setScrolled] = useState(false);
  const visible = Boolean(matchKey && dismissed !== undefined && dismissed !== matchKey);

  useEffect(() => {
    try { setDismissed(localStorage.getItem(dismissedKey) ?? ""); }
    catch { setDismissed(""); }
  }, []);

  useEffect(() => {
    if (!visible) return;
    const update = () => setScrolled(window.scrollY >= 120);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [visible]);

  if (!match || !matchKey || dismissed === undefined || dismissed === matchKey) return null;

  const summary = getMatchScoreSummary(match);
  const teams = [{ ...match.team1, score: summary.team1 }, { ...match.team2, score: summary.team2 }];
  const scoredTeams = teams.filter(({ score }) => score !== "—" && score !== "");
  const batting = teams.find(({ id }) => id === match.battingTeamId) ??
    (scoredTeams.length === 1 ? scoredTeams[0] : undefined);
  const liveLabel = hi ? "लाइव" : "LIVE";
  return (
    <aside aria-label={hi ? "भारत का लाइव स्कोर" : "India live score"} data-floating-obstacle data-compact={scrolled}
      className={cn("fixed bottom-[calc(8.5rem+env(safe-area-inset-bottom,0px))] left-[max(0.75rem,env(safe-area-inset-left,0px))] z-[41] overflow-hidden rounded-lg border border-blue-200 bg-blue-100 text-slate-900 shadow-md dark:border-blue-400/30 dark:bg-[#223653] dark:text-blue-50 print:hidden md:bottom-6 md:left-6", scrolled ? "w-[6.5rem]" : "w-[8.25rem]")}>
      <LocaleLink href={matchKey} prefetch={false} className="group block px-2 py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 dark:focus-visible:ring-blue-300">
        <span className="mb-0.5 flex min-h-4 items-center gap-1 pr-5 text-[9px] font-bold leading-tight tracking-wide text-current">
          <span className="size-1 shrink-0 rounded-full bg-red-900" aria-hidden="true" />
          <span className={scrolled && batting ? "sr-only" : undefined}>{liveLabel}</span>
          {scrolled && batting && (
            <>
              <CricketTeamMark name={batting.name} className="h-2.5 w-3.5 rounded-sm border-white/15 bg-white/10" />
              <span>{batting.shortName}</span>
            </>
          )}
          {!scrolled && <ArrowRight className="ml-auto size-3 text-current motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:translate-x-1 motion-safe:group-focus-visible:translate-x-1" aria-hidden="true" />}
        </span>
        {scrolled ? (
          <span className="flex min-h-5 items-start justify-between gap-1">
            <span className="text-xs font-bold leading-tight tabular-nums" title={batting?.score}>
              {batting ? batting.score.split(" & ").at(-1)?.split(" (")[0] : `${teams[0].shortName} vs ${teams[1].shortName}`}
            </span>
            <ArrowRight className="mt-0.5 size-3 shrink-0 text-current motion-safe:transition-transform motion-safe:duration-200 motion-safe:group-hover:translate-x-1 motion-safe:group-focus-visible:translate-x-1" aria-hidden="true" />
          </span>
        ) : (
          <span className="grid gap-0.5">
            {[batting, ...teams.filter((team) => team !== batting)].filter((team) => team != null).map(({ id, name, shortName, score }) => (
              <span key={id} className={cn("grid grid-cols-[auto_1fr] items-start gap-1.5 rounded px-1 py-0.5 text-[10px] font-semibold leading-tight tabular-nums", id === batting?.id && "bg-blue-200/65 dark:bg-white/10")}>
                <span className="flex items-center gap-1">
                  <CricketTeamMark name={name} className="h-2.5 w-3.5 rounded-sm border-white/15 bg-white/10" />
                  {shortName}
                </span>
                <span className="min-w-0 text-right text-current" title={score}>{score.replace(/ \([^)]*\)/g, "")}</span>
              </span>
            ))}
          </span>
        )}
      </LocaleLink>
      <button type="button" aria-label={hi ? "लाइव स्कोर छिपाएँ" : "Dismiss India live score"}
        className="absolute right-0 top-0 grid size-7 place-items-center rounded-bl-md text-current transition-colors hover:bg-blue-200/70 dark:hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 dark:focus-visible:ring-blue-300"
        onClick={() => {
          setDismissed(matchKey);
          try { localStorage.setItem(dismissedKey, matchKey); } catch { /* Keep dismissal for this visit. */ }
        }}>
        <X className="size-3.5" aria-hidden="true" />
      </button>
    </aside>
  );
}
