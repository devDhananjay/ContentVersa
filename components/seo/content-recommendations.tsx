"use client";

import { useEffect, useRef } from "react";
import {
  ArrowRight, BookOpen, Briefcase, Calculator, Clapperboard, CloudSun, Compass,
  FileText, GraduationCap, Image, Landmark, ShieldCheck, Sparkles, TrainFront, Trophy,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import {
  PremiumSuggestionHeader, premiumArrow, premiumCard, premiumIcon, premiumPanel,
} from "@/components/blog/premium-suggestion-panel";

function recommendationIcon(href: string): LucideIcon {
  if (/weather/.test(href)) return CloudSun;
  if (/sports|cricket/.test(href)) return Trophy;
  if (/cineverse|movies/.test(href)) return Clapperboard;
  if (/train|pnr|travel/.test(href)) return TrainFront;
  if (/cyber/.test(href)) return ShieldCheck;
  if (/exam/.test(href)) return GraduationCap;
  if (/jobs|resume|business/.test(href)) return Briefcase;
  if (/compress-image/.test(href)) return Image;
  if (/document|docverse|pdf/.test(href)) return FileText;
  if (/finance|money|salary|tax|emi|sip|gst|gold|huid/.test(href)) return Calculator;
  if (/yojana/.test(href)) return Landmark;
  if (href === "/ai") return Sparkles;
  if (href.startsWith("/guides")) return BookOpen;
  return Compass;
}
import { LocaleLink } from "@/components/i18n/locale-link";
import { useLocale } from "@/components/i18n/use-dictionary";
import { trackToolEvent } from "@/lib/analytics/tool-events";
import type { ContentRecommendation } from "@/lib/seo/content-recommendations";

import { RECOMMENDATION_VIEW_SLUG, type RecommendationSource } from "@/lib/analytics/content-recommendations";

export function ContentRecommendations({
  links,
  fallbackLinks,
  source,
  compact = false,
  premium = false,
  className,
}: {
  links: ContentRecommendation[];
  fallbackLinks: ContentRecommendation[];
  source: RecommendationSource;
  compact?: boolean;
  premium?: boolean;
  className?: string;
}) {
  const locale = useLocale();
  const element = useRef<HTMLElement>(null);
  const seen = useRef(new Set<string>());
  const isFallback = links.length === 0;
  const newsChips = compact && source === "news-desk";
  const displayedLinks = isFallback ? fallbackLinks : links;
  const key = displayedLinks.map(({ href }) => href).join("|");
  const heading = isFallback
    ? (locale === "hi" ? "ContentVerse के लोकप्रिय टूल" : "Popular tools on ContentVerse")
    : locale === "hi" ? "इस विषय से जुड़े टूल और गाइड"
      : source === "news-story" ? "Tools and guides for this story" : "Explore this topic on ContentVerse";

  useEffect(() => {
    const node = element.current;
    if (!key || !node || seen.current.has(key) || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver((entries) => {
      if (!entries.some((entry) => entry.isIntersecting) || seen.current.has(key)) return;
      seen.current.add(key);
      trackToolEvent("content_recommendation_view", { tool_slug: RECOMMENDATION_VIEW_SLUG, module_hub: source });
      observer.disconnect();
    });
    observer.observe(node);
    return () => observer.disconnect();
  }, [key, source]);

  if (!displayedLinks.length) return null;
  if (premium && !compact) {
    return (
      <nav ref={element} aria-label={heading} data-recommendations={source} data-recommendation-kind={isFallback ? "popular" : "topic"} className={cn(premiumPanel, className)}>
        <PremiumSuggestionHeader title={heading} icon={Compass} hi={locale === "hi"} />
        <ul className={cn("grid gap-3 p-4 sm:p-6", displayedLinks.length >= 3 ? "sm:grid-cols-2 lg:grid-cols-3" : "sm:grid-cols-2")}>
          {displayedLinks.map((link, index) => {
            const Icon = recommendationIcon(link.href);
            return (
              <li key={link.href} className={cn("min-w-0", displayedLinks.length === 1 && "sm:col-span-full", displayedLinks.length === 3 && index === 2 && "sm:col-span-2 lg:col-span-1")}>
                <LocaleLink
                  href={link.href}
                  prefetch={false}
                  onClick={() => trackToolEvent("content_recommendation_click", {
                    tool_slug: link.href.slice(1),
                    module_hub: source,
                  })}
                  className={`${premiumCard} min-h-[5.25rem]`}
                >
                  <span className={premiumIcon} aria-hidden="true"><Icon className="size-[18px]" /></span>
                  <span className="min-w-0 flex-1 [overflow-wrap:anywhere]">{locale === "hi" ? link.hi : link.en}</span>
                  <ArrowRight aria-hidden="true" className={premiumArrow} />
                </LocaleLink>
              </li>
            );
          })}
        </ul>
      </nav>
    );
  }
  return (
    <nav ref={element} aria-label={heading} data-recommendations={source} data-recommendation-kind={isFallback ? "popular" : "topic"} className={className}>
      {compact ? (
        <p className="mb-2 text-xs font-semibold text-muted-foreground">{heading}</p>
      ) : (
        <h2 className="mb-3 font-display text-xl font-bold tracking-tight">{heading}</h2>
      )}
      <ul className={compact ? "flex flex-wrap gap-2" : "grid gap-2 sm:grid-cols-3"}>
        {displayedLinks.map((link) => {
          const Icon = recommendationIcon(link.href);
          const coloredChip = newsChips && isFallback;
          const accent = Icon === Image
            ? "border-sky-400/70 hover:border-sky-600 dark:border-sky-500/60 dark:hover:border-sky-400 [&>svg]:text-sky-700 dark:[&>svg]:text-sky-300"
            : Icon === FileText
              ? "border-rose-400/70 hover:border-rose-600 dark:border-rose-500/60 dark:hover:border-rose-400 [&>svg]:text-rose-700 dark:[&>svg]:text-rose-300"
              : "border-violet-400/70 hover:border-violet-600 dark:border-violet-500/60 dark:hover:border-violet-400 [&>svg]:text-violet-700 dark:[&>svg]:text-violet-300";
          return (
            <li key={link.href}>
              <LocaleLink
                href={link.href}
                prefetch={false}
                onClick={() => trackToolEvent("content_recommendation_click", {
                  tool_slug: link.href.slice(1),
                  module_hub: source,
                })}
                className={cn("group flex h-full items-center border bg-card font-medium transition-colors",
                  coloredChip ? cn("border-[0.75px]", accent) : "border-border/70 hover:border-primary/50",
                  newsChips
                    ? "min-h-9 gap-1.5 rounded-full px-2.5 py-1.5 text-xs"
                    : "justify-between gap-3 rounded-xl px-4 py-3 text-sm")}
              >
                {newsChips && <Icon aria-hidden="true" className={cn("size-3.5 shrink-0", !coloredChip && "text-primary")} />}
                {locale === "hi" ? link.hi : link.en}
                <ArrowRight aria-hidden="true" className={cn("shrink-0", !coloredChip && "text-primary", newsChips ? "size-3" : "size-4")} />
              </LocaleLink>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
