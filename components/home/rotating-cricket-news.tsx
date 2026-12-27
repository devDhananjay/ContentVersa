"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronLeft, Newspaper, Pause, Play } from "lucide-react";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useDictionary } from "@/components/i18n/use-dictionary";
import { CricketNewsCard } from "@/components/sports/cricket-news-card";
import type { CricketNewsItem } from "@/lib/sports/types";

const controlClass = "grid size-9 place-items-center rounded-full border bg-card text-foreground hover:border-primary/50";

export function RotatingCricketNews({ initialItems }: { initialItems: CricketNewsItem[] }) {
  const { t } = useDictionary();
  const [items, setItems] = useState(initialItems);
  const track = useRef<HTMLDivElement>(null);
  const [paused, setPaused] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const count = items.length;
  const scroll = (direction: number, wrap = false) => {
    const row = track.current;
    if (!row || row.children.length < 2) return;
    const [first, second] = Array.from(row.children) as HTMLElement[];
    const step = second.offsetLeft - first.offsetLeft;
    const end = row.scrollWidth - row.clientWidth;
    if (wrap && row.scrollLeft >= end - 2) {
      row.scrollTo({ left: 0, behavior: "instant" });
      return;
    }
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    row.scrollBy({ left: direction * step, behavior: motion ? "instant" : "smooth" });
  };

  useEffect(() => {
    const timer = window.setInterval(async () => {
      if (document.visibilityState === "hidden") return;
      try {
        const response = await fetch("/api/sports/news?limit=12");
        if (!response.ok) return;
        const { data } = await response.json();
        if (Array.isArray(data) && data.length) setItems(data);
      } catch {
        // Keep the visible headlines until the feed responds.
      }
    }, 300_000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    if (count < 2 || paused || hovered || focused) return;
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const timer = window.setInterval(() => {
      if (!reducedMotion.matches && document.visibilityState === "visible") {
        scroll(1, true);
      }
    }, 5_000);
    return () => window.clearInterval(timer);
  }, [count, paused, hovered, focused]);

  if (!count) return null;

  return (
    <section
      aria-labelledby="home-cricket-news"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => setHovered(false)}
      onFocus={() => setFocused(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
      }}
    >
      <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
        <h3 id="home-cricket-news" className="flex items-center gap-2 font-display text-lg font-bold">
          <Newspaper className="size-4 shrink-0 text-[#94601f] dark:text-[#e8bf87]" aria-hidden="true" />
          <span>{t("home.cricketNewsTitle")}</span>
        </h3>
        <div className="flex flex-wrap items-center gap-1.5">
          {count > 1 && (
            <>
              <button type="button" className={controlClass} aria-label={t("home.cricketNewsPrevious")} onClick={() => scroll(-1)}>
                <ChevronLeft className="size-4" aria-hidden />
              </button>
              <button type="button" className={`${controlClass} motion-reduce:hidden`} aria-label={t(paused ? "home.cricketNewsResume" : "home.cricketNewsPause")} onClick={() => setPaused(!paused)}>
                {paused ? <Play className="size-4" aria-hidden /> : <Pause className="size-4" aria-hidden />}
              </button>
              <button type="button" className={controlClass} aria-label={t("home.cricketNewsNext")} onClick={() => scroll(1)}>
                <ArrowRight className="size-4" aria-hidden />
              </button>
            </>
          )}
          <LocaleLink href="/sports#cricket-news" className="inline-flex min-h-9 items-center gap-1 px-1.5 text-xs font-semibold text-primary hover:underline">
            {t("home.cricketNewsAll")} <ArrowRight className="size-3.5" aria-hidden />
          </LocaleLink>
        </div>
      </div>
      <div
        ref={track}
        className="relative flex gap-2.5 overflow-x-auto pb-1 scrollbar-hide snap-x snap-mandatory"
      >
        {items.map((item) => (
          <CricketNewsCard
            key={item.id}
            item={item}
            variant="compact"
            className="min-h-[4.25rem] w-[min(15rem,78vw)] sm:w-[calc((100%_-_0.625rem)/2)] lg:w-[calc((100%_-_1.25rem)/3)]"
          />
        ))}
      </div>
    </section>
  );
}
