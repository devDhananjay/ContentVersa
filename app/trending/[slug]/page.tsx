import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { Flame, ExternalLink, ArrowRight, Newspaper } from "lucide-react";
import { buildMetadata, SITE } from "@/lib/seo";
import {
  localTrendSummary,
  titleFromSlug,
  trendPath,
} from "@/lib/trending/google-trends";
import { getTrendingHub, resolveTrendingTopic } from "@/lib/trending/hub";
import { Badge } from "@/components/ui/badge";
import { AskAboutTrend } from "@/components/trending/ask-about-trend";
import {
  TrendBriefing,
  TrendBriefingFallback,
} from "@/components/trending/trend-briefing";
import { ContentRecommendations } from "@/components/seo/content-recommendations";
import { getContentRecommendations } from "@/lib/seo/content-recommendations";
import { getRecommendationOptions } from "@/lib/seo/content-recommendation-flags";
import { BandAd } from "@/components/ads/band-ad";
import { HubAdSense } from "@/components/ads/hub-adsense";
import { MultiplexAd } from "@/components/ads/multiplex-ad";
import { PageTrail } from "@/components/site/page-back";
import { SHOW_THIRD_PARTY_CREDITS } from "@/lib/site/third-party-credits";

type Props = { params: Promise<{ slug: string }> };

export const revalidate = 1800;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const resolved = await resolveTrendingTopic(slug);
  const title =
    resolved?.kind === "spike"
      ? resolved.trend.title
      : resolved?.kind === "news"
        ? resolved.title
        : titleFromSlug(slug);

  const live = !!resolved;
  return buildMetadata({
    title: `${title} — Trending in India`,
    description: live
      ? `Why "${title}" is trending in India today. Short briefing, related headlines, and ask ContentVerse India chat — stay on site.`
      : `"${title}" is no longer in India's active trends list. Browse live trends on ContentVerse India.`,
    path: trendPath(slug),
    keywords: [
      title,
      ...(SHOW_THIRD_PARTY_CREDITS ? ["Google Trends India"] : []),
      "trending India today",
      "why trending",
    ],
    type: "article",
    // Thin topic pages — keep out of Google index until AdSense approval / richer editorial.
    noIndex: true,
  });
}

export default async function TrendingTopicPage({ params }: Props) {
  const { slug } = await params;
  const [resolved, hub, { disabledPaths, fallbackLinks }] = await Promise.all([
    resolveTrendingTopic(slug),
    getTrendingHub(),
    getRecommendationOptions(),
  ]);

  const isSpike = resolved?.kind === "spike";
  const isNews = resolved?.kind === "news";
  const trend = isSpike ? resolved.trend : null;

  const title = trend?.title || (isNews ? resolved.title : titleFromSlug(slug));
  const traffic = trend?.traffic || "";
  const newsItems = trend?.newsItems || (isNews ? resolved.newsItems : []);
  const briefingInput = { title, traffic, newsItems };
  const laneId = isNews ? resolved.laneId : undefined;
  const recommendations = getContentRecommendations({
    title,
    categories: laneId ? [laneId] : [],
    relatedHeadlines: newsItems.map((item) => item.title),
  }, disabledPaths);
  const others = hub.spikes
    .filter((t) => t.slug !== (trend?.slug || slug))
    .slice(0, 8);

  const jsonLd = resolved
    ? {
        "@context": "https://schema.org",
        "@type": "WebPage",
        name: `${title} — Trending in India`,
        description: localTrendSummary(briefingInput).slice(0, 160),
        datePublished:
          (trend?.publishedAt || (isNews ? resolved.publishedAt : undefined))
            ? new Date(
                (trend?.publishedAt ||
                  (isNews ? resolved.publishedAt : undefined))!
              ).toISOString()
            : new Date().toISOString(),
        dateModified: new Date().toISOString(),
        author: { "@type": "Organization", name: SITE.name, url: SITE.url },
        publisher: {
          "@type": "Organization",
          name: SITE.name,
          url: SITE.url,
          logo: { "@type": "ImageObject", url: `${SITE.url}/icon-192.png` },
        },
        mainEntityOfPage: `${SITE.url}${trendPath(slug)}`,
        image: trend?.picture ? [trend.picture] : undefined,
        isPartOf: {
          "@type": "CollectionPage",
          name: "Trending Now — India",
          url: `${SITE.url}/trending`,
        },
      }
    : null;

  return (
    <article className="container max-w-3xl space-y-8 py-8 md:py-10">
      {jsonLd ? (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      ) : null}
      <PageTrail
        back={{ href: "/trending", label: "Trending" }}
        crumbs={[
          { href: "/", label: "Home" },
          { href: "/trending", label: "Trending" },
          { label: title },
        ]}
      />

      <header className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="neon" className="gap-1">
            {isNews && !isSpike ? (
              <Newspaper className="h-3 w-3" />
            ) : (
              <Flame className="h-3 w-3" />
            )}
            {isNews && !isSpike
              ? "News · India"
              : SHOW_THIRD_PARTY_CREDITS
                ? "Google Trends · India"
                : "Trending · India"}
          </Badge>
          {traffic ? (
            <Badge variant="secondary">{traffic} searches</Badge>
          ) : null}
          {!resolved ? (
            <Badge variant="outline">May have cooled off</Badge>
          ) : null}
        </div>
        <h1 className="font-display text-3xl font-semibold tracking-[-0.01em] leading-[1.2] md:text-4xl">
          {title}
        </h1>
        <p className="text-sm text-muted-foreground">
          Briefing on ContentVerse India — read here, ask follow-ups in chat, no need
          to leave for Google Search.
        </p>
        <AskAboutTrend title={title} />
      </header>

      {trend?.picture ? (
        <div className="relative aspect-[16/9] overflow-hidden rounded-2xl border border-border/50 bg-muted">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={trend.picture}
            alt=""
            className="h-full w-full object-cover"
          />
          {trend.pictureSource ? (
            <span className="absolute bottom-2 right-2 rounded bg-black/60 px-2 py-0.5 text-[10px] text-white">
              {trend.pictureSource}
            </span>
          ) : null}
        </div>
      ) : null}

      <Suspense fallback={<TrendBriefingFallback trend={briefingInput} />}>
        <TrendBriefing trend={briefingInput} />
      </Suspense>

      <ContentRecommendations links={recommendations} fallbackLinks={fallbackLinks} source="trending-story" className="rounded-2xl border p-4 sm:p-5" />

      {newsItems.length ? (
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold tracking-tight">
            Related headlines
          </h2>
          <ul className="space-y-3">
            {newsItems.map((n) => (
              <li key={n.url}>
                <a
                  href={n.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start gap-3 rounded-xl border border-border/50 bg-card/60 p-4 transition hover:border-orange-400/40"
                >
                  <ExternalLink className="mt-0.5 h-4 w-4 shrink-0 text-orange-400" />
                  <div className="min-w-0">
                    <p className="font-semibold leading-snug group-hover:text-orange-300">
                      {n.title}
                    </p>
                    {n.source ? (
                      <p className="mt-1 text-xs text-muted-foreground">
                        {n.source}
                      </p>
                    ) : null}
                  </div>
                </a>
              </li>
            ))}
          </ul>
          <p className="text-xs text-muted-foreground">
            Headlines open on publisher sites. The briefing above stays on
            ContentVerse India for reading + chat.
          </p>
        </section>
      ) : null}

      <BandAd slotKey="horizontal" />
      <HubAdSense className="!px-0" />
      <MultiplexAd />

      <section className="rounded-2xl border border-border/50 bg-gradient-to-br from-orange-500/10 to-pink-500/5 p-5 space-y-3">
        <h2 className="font-display text-lg font-bold">Have a doubt?</h2>
        <p className="text-sm text-muted-foreground">
          Open ContentVerse India chat and ask anything about this topic — in English
          or Hindi.
        </p>
        <AskAboutTrend title={title} />
      </section>

      {others.length ? (
        <section className="space-y-4">
          <h2 className="font-display text-xl font-bold tracking-tight">
            More trending now
          </h2>
          <div className="flex flex-wrap gap-2">
            {others.map((t) => (
              <Link
                key={t.slug}
                href={t.href}
                prefetch
                className="inline-flex items-center gap-1.5 rounded-full border border-border/50 bg-card px-3 py-1.5 text-xs font-semibold transition hover:border-orange-400/50"
              >
                {t.title}
                {t.traffic ? (
                  <span className="text-muted-foreground">{t.traffic}</span>
                ) : null}
              </Link>
            ))}
          </div>
          <Link
            href="/trending"
            className="inline-flex items-center gap-1 text-sm font-medium text-orange-300 hover:underline"
          >
            All India trends
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </section>
      ) : null}
    </article>
  );
}
