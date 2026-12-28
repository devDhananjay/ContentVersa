"use client";

import { useEffect, useState } from "react";
import { ArrowRight, Pause, Play, X } from "lucide-react";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useLocale } from "@/components/i18n/use-dictionary";
import { CricketTeamMark } from "@/components/sports/cricket-team-mark";
import { useLiveMatches } from "@/components/sports/live-scores-provider";
import { getHomeLiveMatches, isIplMatch } from "@/lib/sports/home-matches";
import type { LiveMatchSeed } from "@/lib/sports/live-score-types";
import { cricketMatchHref } from "@/lib/sports/public-presentation";
import { getMatchScoreSummary } from "@/lib/sports/transformers";
import type { SportMatch } from "@/lib/sports/types";
import { cn } from "@/lib/utils";
import styles from "./home-live-score.module.css";

const dismissedKey = "cv.cricket.dismissed";
const rotationDelay = 5_000;
const whatsappGap = 6;

export function HomeLiveScore({ initial }: { initial: LiveMatchSeed | null }) {
  const live = useLiveMatches(initial);
  const hi = useLocale() === "hi";
  const [dismissed, setDismissed] = useState<string[]>();
  const [selected, setSelected] = useState<string>();
  const [scrolled, setScrolled] = useState(false);
  const [bottom, setBottom] = useState<number>();
  const [outgoing, setOutgoing] = useState<SportMatch>();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [paused, setPaused] = useState(false);
  const [reducedMotion, setReducedMotion] = useState(true);
  const matches = getHomeLiveMatches(live)
    .filter((match) => !dismissed?.includes(cricketMatchHref(match)));
  const index = Math.max(0, matches.findIndex((match) => cricketMatchHref(match) === selected));
  const match = matches[index];
  const matchKey = match && cricketMatchHref(match);
  const nextMatch = matches.length > 1 ? matches[(index + 1) % matches.length] : undefined;
  const nextKey = nextMatch && cricketMatchHref(nextMatch);
  const visible = Boolean(matchKey && dismissed !== undefined);

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => {
      setReducedMotion(preference.matches);
      if (preference.matches) setOutgoing(undefined);
    };
    update();
    preference.addEventListener("change", update);
    return () => preference.removeEventListener("change", update);
  }, []);

  useEffect(() => {
    try {
      const previous = localStorage.getItem(dismissedKey);
      const saved: unknown = previous?.startsWith("[") ? JSON.parse(previous) : previous ? [previous] : [];
      setDismissed(Array.isArray(saved) ? saved.filter((value): value is string => typeof value === "string") : []);
    } catch { setDismissed([]); }
  }, []);

  useEffect(() => {
    if (!visible) return;
    const update = () => setScrolled(window.scrollY >= 120);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [visible]);

  useEffect(() => {
    if (!visible) return;
    let whatsapp: HTMLElement | null = null;
    const update = () => {
      if (whatsapp) setBottom(window.innerHeight - whatsapp.getBoundingClientRect().top + whatsappGap);
    };
    const size = new ResizeObserver(update);
    const mount = new MutationObserver(connect);
    function connect() {
      whatsapp = document.querySelector<HTMLElement>("[data-sticky-whatsapp]");
      if (!whatsapp) return;
      mount.disconnect();
      size.observe(whatsapp);
      update();
    }
    connect();
    if (!whatsapp) mount.observe(document.body, { childList: true, subtree: true });
    window.addEventListener("resize", update);
    return () => {
      mount.disconnect();
      size.disconnect();
      window.removeEventListener("resize", update);
    };
  }, [visible]);

  useEffect(() => {
    if (!visible || !nextKey || !matchKey || reducedMotion || hovered || focused || paused) return;
    let timer: number;
    const schedule = () => {
      window.clearTimeout(timer);
      if (document.hidden) return;
      timer = window.setTimeout(() => setSelected(nextKey), rotationDelay);
    };
    schedule();
    document.addEventListener("visibilitychange", schedule);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", schedule);
    };
  }, [visible, matchKey, nextKey, reducedMotion, hovered, focused, paused]);

  // Keep the previous face mounted only during the turn. A live score update
  // changes the score content without starting another turn.
  const [previousKey, setPreviousKey] = useState(matchKey);
  if (matchKey !== previousKey) {
    setPreviousKey(matchKey);
    const previous = matches.find((candidate) => cricketMatchHref(candidate) === previousKey);
    setOutgoing(!reducedMotion && previous ? previous : undefined);
  }

  if (!match || !matchKey || dismissed === undefined) return null;

  return (
    <aside aria-label={hi ? "लाइव क्रिकेट स्कोर" : "Live cricket scores"} data-floating-obstacle data-compact={scrolled} style={{ bottom }}
      onPointerEnter={(event) => { if (event.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={() => setHovered(false)}
      onFocusCapture={() => setFocused(true)}
      onBlurCapture={(event) => { if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); }}
      className={cn("fixed z-[41] overflow-hidden rounded-lg border border-blue-200 bg-blue-100 text-slate-900 shadow-md dark:border-blue-400/30 dark:bg-[#223653] dark:text-blue-50 print:hidden",
        "bottom-[calc(8.75rem+env(safe-area-inset-bottom,0px))] left-[max(0.75rem,env(safe-area-inset-left,0px))] md:bottom-[calc(5rem+env(safe-area-inset-bottom,0px))] md:left-6",
        scrolled ? "w-[6.5rem]" : "w-[8.25rem]")}>
      <div className={styles.stage}>
        {outgoing && (
          <div aria-hidden="true" className={cn(styles.outgoing, "px-2 py-1.5")}>
            <ScoreFace match={outgoing} compact={scrolled} hi={hi} />
          </div>
        )}
        <LocaleLink key={matchKey} href={matchKey} prefetch={false}
          onAnimationEnd={() => setOutgoing(undefined)}
          className={cn("group relative block px-2 py-1.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 dark:focus-visible:ring-blue-300", outgoing && styles.incoming)}>
          <ScoreFace match={match} compact={scrolled} hi={hi} />
        </LocaleLink>
      </div>
      {nextKey && (
        <div className="flex border-t border-blue-200 dark:border-white/10">
          {!reducedMotion && (
            <button type="button" aria-label={paused ? (hi ? "अपने आप मैच बदलना शुरू करें" : "Resume match rotation") : (hi ? "अपने आप मैच बदलना रोकें" : "Pause match rotation")}
              className="grid min-h-7 w-8 shrink-0 place-items-center hover:bg-blue-200/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 dark:hover:bg-white/10 md:min-h-6 md:w-7"
              onClick={() => setPaused(!paused)}>
              {paused ? <Play className="size-3" aria-hidden="true" /> : <Pause className="size-3" aria-hidden="true" />}
            </button>
          )}
          <button type="button"
            aria-label={hi ? `अगला मैच, ${matches.length} में से ${index + 1}` : `Next live match, ${index + 1} of ${matches.length}`}
            className="flex min-h-7 min-w-0 flex-1 items-center justify-between px-2 text-[10px] font-semibold tabular-nums hover:bg-blue-200/70 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 dark:hover:bg-white/10 md:min-h-6"
            onClick={() => setSelected(nextKey)}
          >
            <span>{index + 1} / {matches.length}</span>
            <ArrowRight className="size-3" aria-hidden="true" />
          </button>
        </div>
      )}
      <button type="button" aria-label={hi ? "यह मैच छिपाएँ" : "Dismiss this live match"}
        className="absolute right-0 top-0 grid size-7 place-items-center rounded-bl-md text-current transition-colors hover:bg-blue-200/70 dark:hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-600 dark:focus-visible:ring-blue-300"
        onClick={() => {
          const next = [...dismissed, matchKey].slice(-100);
          setDismissed(next);
          setSelected(nextKey);
          try { localStorage.setItem(dismissedKey, JSON.stringify(next)); } catch { /* Keep dismissal for this visit. */ }
        }}>
        <X className="size-3.5" aria-hidden="true" />
      </button>
    </aside>
  );
}

function ScoreFace({ match, compact: scrolled, hi }: { match: SportMatch; compact: boolean; hi: boolean }) {
  const summary = getMatchScoreSummary(match);
  const teams = [{ ...match.team1, score: summary.team1 }, { ...match.team2, score: summary.team2 }];
  const scoredTeams = teams.filter(({ score }) => score !== "—" && score !== "");
  const batting = teams.find(({ id }) => id === match.battingTeamId) ??
    (scoredTeams.length === 1 ? scoredTeams[0] : undefined);
  const liveLabel = isIplMatch(match) ? (hi ? "IPL लाइव" : "IPL LIVE") : (hi ? "लाइव" : "LIVE");
  return (
    <>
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
    </>
  );
}
