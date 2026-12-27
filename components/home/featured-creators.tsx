"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, BadgeCheck, Users } from "lucide-react";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { FollowButton } from "@/components/profile/follow-button";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useDictionary } from "@/components/i18n/use-dictionary";
import type { Author } from "@/lib/data/blogs";
import { formatNumber, getInitials } from "@/lib/utils";

export function FeaturedCreators({ creators }: { creators: Author[] }) {
  const { t } = useDictionary();
  const trackRef = useRef<HTMLUListElement>(null);
  const [scrollable, setScrollable] = useState({ previous: false, next: false });
  const unique = [...new Map(creators.map((creator) => [creator.username, creator])).values()];

  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    function sync() {
      if (!track) return;
      const previous = track.scrollLeft > 1;
      const next = track.scrollWidth - track.clientWidth - track.scrollLeft > 1;
      setScrollable((current) =>
        current.previous === previous && current.next === next ? current : { previous, next }
      );
    }
    sync();
    const observer = new ResizeObserver(sync);
    observer.observe(track);
    track.addEventListener("scroll", sync, { passive: true });
    return () => {
      observer.disconnect();
      track.removeEventListener("scroll", sync);
    };
  }, [unique.length]);

  if (!unique.length) return null;

  function scroll(direction: -1 | 1) {
    const track = trackRef.current;
    if (!track) return;
    track.scrollBy({
      left: direction * track.clientWidth,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth",
    });
  }

  return (
    <section id="featured-creators" aria-labelledby="featured-creators-title" className="container scroll-mt-[calc(var(--site-header-offset)+1rem)] py-8 md:py-12">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div className="flex items-center gap-3.5">
          <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-[#20212b] text-[#f4c98d] shadow-md ring-1 ring-black/5 sm:size-12 dark:bg-[#f0c992] dark:text-[#20212b]" aria-hidden="true">
            <Users className="size-5" />
          </span>
          <div>
            <p className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#94601f] dark:text-[#e8bf87]">
              Community voices
            </p>
            <h2 id="featured-creators-title" className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">
              {t("home.creatorsEyebrow")}
            </h2>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {(scrollable.previous || scrollable.next) && (
            <>
              <Button type="button" size="icon" variant="outline" className="size-9 rounded-full border-[#e5d9c7] dark:border-white/15"
                aria-label={t("home.creatorsPrevious")} aria-controls="creator-cards" disabled={!scrollable.previous} onClick={() => scroll(-1)}>
                <ArrowLeft aria-hidden="true" className="size-4" />
              </Button>
              <Button type="button" size="icon" variant="outline" className="size-9 rounded-full border-[#e5d9c7] dark:border-white/15"
                aria-label={t("home.creatorsNext")} aria-controls="creator-cards" disabled={!scrollable.next} onClick={() => scroll(1)}>
                <ArrowRight aria-hidden="true" className="size-4" />
              </Button>
            </>
          )}
          <LocaleLink href="/leaderboard" className="inline-flex min-h-9 items-center gap-1.5 rounded-full border border-[#e5d9c7] bg-card px-3.5 text-xs font-semibold hover:border-[#d8b98e] dark:border-white/15">
            {t("home.creatorsAll")} <ArrowRight aria-hidden="true" className="size-3.5" />
          </LocaleLink>
        </div>
      </div>

      <ul id="creator-cards" ref={trackRef} className="scrollbar-hide flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-2">
        {unique.map((creator) => (
          <li key={creator.username} className="flex w-[78%] min-w-0 max-w-[18rem] shrink-0 snap-start flex-col rounded-2xl border border-[#ece4d8] bg-gradient-to-br from-white to-[#fcfaf6] p-3.5 shadow-[0_1px_2px_rgba(50,38,20,0.04)] transition duration-200 hover:-translate-y-0.5 hover:border-[#d8b98e] sm:w-[calc((100%-0.75rem)/2)] lg:w-[calc((100%-1.5rem)/3)] xl:w-[calc((100%-2.25rem)/4)] dark:border-white/10 dark:from-[#22232b] dark:to-card dark:hover:border-[#d8b98e]/50">
            <LocaleLink href={`/profile/${encodeURIComponent(creator.username)}`} prefetch={false} className="group flex items-center gap-2.5">
              <Avatar className="size-10 shrink-0 border bg-muted">
                {creator.avatar && <AvatarImage src={creator.avatar} alt="" loading="lazy" />}
                <AvatarFallback className="text-xs font-semibold">{getInitials(creator.name)}</AvatarFallback>
              </Avatar>
              <span className="min-w-0">
                <span className="flex items-center gap-1 text-sm font-semibold group-hover:text-primary">
                  <span className="truncate">{creator.name}</span>
                  {creator.verified && <BadgeCheck aria-hidden="true" className="size-3.5 shrink-0 text-primary" />}
                </span>
                <span className="block truncate text-xs text-muted-foreground">@{creator.username}</span>
              </span>
            </LocaleLink>
            <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t pt-2.5">
              <span className="text-xs tabular-nums text-muted-foreground">
                {creator.blogs > 0 ? `${creator.blogs} ${t("home.creatorsPosts")}` : `${formatNumber(creator.followers)} ${t("home.creatorsFol")}`}
              </span>
              <FollowButton username={creator.username} targetUserId={creator.id} initialFollowerCount={creator.followers}
                className="[&_button]:min-h-9 [&_button]:rounded-full [&_button]:px-2.5 [&_button]:text-xs [&_button_svg]:size-3.5" />
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
