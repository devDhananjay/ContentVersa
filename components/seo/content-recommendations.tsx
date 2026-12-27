"use client";

import { useEffect, useRef } from "react";
import { ArrowRight } from "lucide-react";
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
  className,
}: {
  links: ContentRecommendation[];
  fallbackLinks: ContentRecommendation[];
  source: RecommendationSource;
  compact?: boolean;
  className?: string;
}) {
  const locale = useLocale();
  const element = useRef<HTMLElement>(null);
  const seen = useRef(new Set<string>());
  const isFallback = links.length === 0;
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
  return (
    <nav ref={element} aria-label={heading} data-recommendations={source} data-recommendation-kind={isFallback ? "popular" : "topic"} className={className}>
      {compact ? (
        <p className="mb-2 text-xs font-semibold text-muted-foreground">{heading}</p>
      ) : (
        <h2 className="mb-3 font-display text-xl font-bold tracking-tight">{heading}</h2>
      )}
      <ul className={compact ? "flex flex-wrap gap-2" : "grid gap-2 sm:grid-cols-3"}>
        {displayedLinks.map((link) => (
          <li key={link.href}>
            <LocaleLink
              href={link.href}
              prefetch={false}
              onClick={() => trackToolEvent("content_recommendation_click", {
                tool_slug: link.href.slice(1),
                module_hub: source,
              })}
              className="group flex h-full items-center justify-between gap-3 rounded-xl border border-border/70 bg-card px-4 py-3 text-sm font-medium transition-colors hover:border-primary/50"
            >
              {locale === "hi" ? link.hi : link.en}
              <ArrowRight aria-hidden="true" className="size-4 shrink-0 text-primary" />
            </LocaleLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
