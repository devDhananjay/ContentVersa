"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight, Loader2, SlidersHorizontal, TrendingUp, X } from "lucide-react";
import { HubAdSense } from "@/components/ads/hub-adsense";
import { InlineDisplayAd } from "@/components/ads/inline-display-ad";
import { MrecAd } from "@/components/ads/mrec-ad";
import { ContentRecommendations } from "@/components/seo/content-recommendations";
import type { ContentRecommendation } from "@/lib/seo/content-recommendations";
import { LocaleLink } from "@/components/i18n/locale-link";
import { useDictionary } from "@/components/i18n/use-dictionary";
import { SiteVoiceSearch } from "@/components/search/site-voice-search";
import { FilterButton } from "@/components/ui/filter-button";
import type { LiveNewsCard, NewsDeskPayload } from "@/lib/data/live-news";
import { tf, type Dictionary } from "@/lib/i18n/get-dictionary";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 24;
const AD_STORY_GROUP_SIZE = 6;

function formatRelative(
  iso: string,
  dict: Dictionary
): string {
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return tf(dict, "common.justNow", {}, "Just now");
  const mins = Math.max(0, Math.round((Date.now() - t) / 60_000));
  if (mins < 1) return tf(dict, "common.justNow", {}, "Just now");
  if (mins < 60) return tf(dict, "common.minsAgo", { n: mins }, `${mins}m ago`);
  const hrs = Math.round(mins / 60);
  if (hrs < 24) return tf(dict, "common.hoursAgo", { n: hrs }, `${hrs}h ago`);
  const days = Math.round(hrs / 24);
  return tf(dict, "common.daysAgo", { n: days }, `${days}d ago`);
}

function chunkItems<T>(items: T[], size: number): T[][] {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) {
    out.push(items.slice(i, i + size));
  }
  return out;
}

export function NewsDeskClient({ desk, initialCategory = "all", recommendations = {}, fallbackLinks }: {
  desk: NewsDeskPayload;
  initialCategory?: string;
  recommendations?: Record<string, ContentRecommendation[]>;
  fallbackLinks: ContentRecommendation[];
}) {
  const { t, dict } = useDictionary();
  const { items, trendingKeywords, filters } = desk;
  const [q, setQ] = React.useState("");
  const [filter, setFilter] = React.useState(initialCategory);
  const [visible, setVisible] = React.useState(PAGE_SIZE);
  const [loadingMore, setLoadingMore] = React.useState(false);
  const sentinelRef = React.useRef<HTMLDivElement | null>(null);

  React.useEffect(() => setFilter(initialCategory), [initialCategory]);

  // Home hero chips link here with ?q= — apply after mount to avoid hydration mismatch
  React.useEffect(() => {
    try {
      const fromUrl = new URLSearchParams(window.location.search).get("q")?.trim();
      if (fromUrl) setQ(fromUrl);
    } catch {
      /* ignore */
    }
  }, []);

  const filtered = React.useMemo(() => {
    const needle = q.trim().toLowerCase();
    return items.filter((card) => {
      if (filter !== "all" && card.feedKey !== filter && card.topicCategory !== filter) return false;
      if (!needle) return true;
      const hay =
        `${card.title} ${card.excerpt} ${card.categoryLabel} ${card.feedLabel}`.toLowerCase();
      return hay.includes(needle);
    });
  }, [items, q, filter]);

  React.useEffect(() => {
    setVisible(PAGE_SIZE);
  }, [q, filter]);

  const shown = filtered.slice(0, visible);
  const hasMore = visible < filtered.length;
  const chunks = chunkItems(shown, AD_STORY_GROUP_SIZE);
  const briefings = filtered.filter((i) => i.hasBriefing);
  const pending = filtered.filter((i) => !i.hasBriefing && !i.isExternal);

  const loadMore = React.useCallback(() => {
    if (!hasMore || loadingMore) return;
    setLoadingMore(true);
    window.setTimeout(() => {
      setVisible((n) => Math.min(n + PAGE_SIZE, filtered.length));
      setLoadingMore(false);
    }, 180);
  }, [filtered.length, hasMore, loadingMore]);

  React.useEffect(() => {
    const el = sentinelRef.current;
    if (!el || !hasMore) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) loadMore();
      },
      { root: null, rootMargin: "320px 0px", threshold: 0 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [hasMore, loadMore]);

  const applyKeyword = (keyword: string) => {
    setQ(keyword);
    setFilter("all");
  };

  const clearTrending = () => setQ("");
  const activeTrending = trendingKeywords.find(
    (kw) => q.trim().toLowerCase() === kw.toLowerCase()
  );
  const hasSearchOrFilter = Boolean(q.trim()) || filter !== "all";

  return (
    <>
      <div className="mb-3">
        <SiteVoiceSearch
          size="bar"
          coloredBorder
          placeholder={t("news.searchPlaceholder", "Search news…")}
          searchPath="/news"
          navigateOnSubmit={false}
          navigateOnVoice={false}
          onQueryChange={setQ}
          value={q}
        />
      </div>

      {trendingKeywords.length > 0 ? (
        <div className="mb-4 flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            <TrendingUp className="h-3.5 w-3.5 text-red-500" aria-hidden />
            {t("news.trendingLabel", "Trending")}
          </span>
          {trendingKeywords.map((kw) => {
            const active = q.trim().toLowerCase() === kw.toLowerCase();
            return (
              <button
                key={kw}
                type="button"
                onClick={() => (active ? clearTrending() : applyKeyword(kw))}
                aria-pressed={active}
                className={cn(
                  "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-medium transition-colors",
                  active
                    ? "border-red-500/45 bg-red-500/10 text-red-700 dark:text-red-300"
                    : "border-border/70 bg-card text-foreground hover:border-red-500/35 hover:bg-muted/60"
                )}
              >
                <TrendingUp className="h-3 w-3 text-red-500" aria-hidden />
                {kw}
                {active ? <X className="h-3 w-3 opacity-70" aria-hidden /> : null}
              </button>
            );
          })}
          {activeTrending ? (
            <button
              type="button"
              onClick={clearTrending}
              className="inline-flex items-center gap-1 rounded-full border border-border/70 bg-muted/50 px-2.5 py-1 text-xs font-medium text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
            >
              <X className="h-3 w-3" aria-hidden />
              {t("news.clearTrending", "Clear")}
            </button>
          ) : null}
        </div>
      ) : null}

      {hasSearchOrFilter && !activeTrending ? (
        <div className="mb-3 flex flex-wrap items-center gap-2">
          {q.trim() ? (
            <span className="text-xs text-muted-foreground">
              {tf(dict, "news.searchActive", { q: q.trim() }, `Search: “${q.trim()}”`)}
            </span>
          ) : null}
          <FilterButton
            action="clear"
            size="sm"
            onClick={() => {
              setQ("");
              setFilter("all");
            }}
          >
            {t("news.clearFilters", "Clear filters")}
          </FilterButton>
        </div>
      ) : null}

      {filters.length > 1 ? (
        <div className="mb-5 flex gap-2 overflow-x-auto pb-1 [-ms-overflow-style:none] [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
          {filters.map((f) => {
            const active = filter === f.key;
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => setFilter(f.key)}
                aria-pressed={active}
                className={cn(
                  "inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                  active
                    ? "border-red-500/50 bg-red-500/10 text-red-700 dark:text-red-300"
                    : "border-border/70 bg-muted/40 text-muted-foreground hover:border-red-500/30 hover:text-foreground"
                )}
              >
                {f.key === "all" && <SlidersHorizontal aria-hidden="true" className="size-3.5 shrink-0" />}
                {f.label}
                <span className="tabular-nums opacity-70">{f.count}</span>
              </button>
            );
          })}
        </div>
      ) : null}

      <ContentRecommendations
        links={!q.trim() && filtered.length > 0 ? recommendations[filter] ?? [] : []}
        fallbackLinks={fallbackLinks.slice(0, 2)}
        source="news-desk"
        compact
        className="mb-5"
      />

      {items.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-border/60 bg-muted/30 p-8 text-center text-muted-foreground">
          {t(
            "news.deskWarming",
            "News desk is warming up — check back in a few minutes."
          )}
        </p>
      ) : filtered.length === 0 ? (
        <p className="mt-6 rounded-2xl border border-border/60 bg-muted/30 p-8 text-center text-muted-foreground">
          {tf(
            dict,
            "news.noMatches",
            {
              query: q.trim() ? ` “${q.trim()}”` : "",
              filter:
                filter !== "all"
                  ? t("news.inThisFilter", " in this filter")
                  : "",
            },
            "No stories match. Try another word or clear filters."
          )}
        </p>
      ) : (
        <>
          <p className="mt-4 text-xs text-muted-foreground">
            {tf(
              dict,
              "news.showingCount",
              { shown: shown.length, total: filtered.length },
              `Showing ${shown.length} of ${filtered.length}`
            )}
            {filter !== "all" || q.trim()
              ? ` ${t("news.filtered", "(filtered)")}`
              : ""}{" "}
            · {t("news.last30Days", "last 30 days")}
          </p>

          {chunks.map((chunk, chunkIndex) => (
            <React.Fragment key={`chunk-${chunkIndex}`}>
              <div
                className={cn(
                  "grid grid-cols-1 gap-4 sm:grid-cols-2",
                  chunkIndex === 0 ? "mt-4" : "mt-4"
                )}
              >
                {chunk.map((card) => (
                  <NewsCard key={card.id} card={card} dict={dict} t={t} />
                ))}
              </div>

              {chunk.length === AD_STORY_GROUP_SIZE &&
                shown.length - (chunkIndex + 1) * AD_STORY_GROUP_SIZE >= 3 && (
                chunkIndex === 0
                  ? <InlineDisplayAd placement="news-between-story-groups" />
                  : <MrecAd slotKey="inArticle" />
              )}
            </React.Fragment>
          ))}

          <div ref={sentinelRef} className="h-8 w-full" aria-hidden />

          {hasMore ? (
            <p className="mt-2 flex items-center justify-center gap-2 text-xs text-muted-foreground">
              {loadingMore ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  {t("news.loadingMore", "Loading more…")}
                </>
              ) : (
                t("news.scrollForMore", "Scroll for more")
              )}
            </p>
          ) : (
            <p className="mt-4 text-center text-xs text-muted-foreground">
              {t("news.caughtUp", "You’re all caught up for this view.")}
            </p>
          )}
        </>
      )}

      {shown.length >= 8 && <HubAdSense className="mt-10" variant="band" />}

      {pending.length > 0 && briefings.length > 0 ? (
        <p className="mt-6 text-center text-xs text-muted-foreground">
          {t(
            "news.briefingsPendingNote",
            "Some live headlines are still being rewritten into ContentVerse briefings — they appear here as soon as they publish."
          )}
        </p>
      ) : null}
    </>
  );
}

function NewsCard({
  card,
  dict,
  t,
}: {
  card: LiveNewsCard;
  dict: Dictionary;
  t: (path: string, fallback?: string) => string;
}) {
  const CardLink = card.hasBriefing || card.isExternal ? Link : LocaleLink;
  return (
    <CardLink
      href={card.hasBriefing || card.isExternal ? card.href : "/news"}
      className={cn(
        "group flex gap-3 rounded-2xl border border-border/70 bg-background p-3.5 shadow-[var(--v2-shadow-sm)]",
        "transition-[border-color,box-shadow] hover:border-red-500/35 hover:shadow-[var(--v2-shadow-md)]"
      )}
    >
      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-border/50 bg-muted">
        {card.imageUrl ? (
          <Image
            src={card.imageUrl}
            alt=""
            fill
            sizes="80px"
            className="object-cover"
            unoptimized
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-red-500/20 to-transparent">
            <span className="h-2 w-2 rounded-full bg-red-500" />
          </div>
        )}
      </div>
      <div className="min-w-0 flex-1">
        <div className="mb-1 flex items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-red-600 dark:text-red-400">
            <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-red-500" />
            {card.isExternal ? card.feedLabel : card.hasBriefing
              ? t("news.badgeBriefing", "Briefing")
              : t("news.badgeLive", "Live")}
          </span>
          <span className="text-[11px] text-muted-foreground">
            {card.publishedAt && formatRelative(card.publishedAt, dict)}
          </span>
        </div>
        <h2 className="font-display text-base font-bold leading-snug group-hover:text-red-600 dark:group-hover:text-red-400">
          {card.title}
        </h2>
        {card.excerpt ? (
          <p className="mt-1 line-clamp-2 text-sm text-muted-foreground">
            {card.excerpt}
          </p>
        ) : null}
        <p className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-muted-foreground">
          {card.isExternal ? t("news.readSource", "Read at source") : card.hasBriefing
            ? t("news.readBriefing", "Read briefing")
            : t("news.updatingSoon", "Updating soon")}
          <ArrowRight className="h-3 w-3" />
        </p>
      </div>
    </CardLink>
  );
}
