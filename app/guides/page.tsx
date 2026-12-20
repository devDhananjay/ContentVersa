import type { Metadata } from "next";
import { BookOpen } from "lucide-react";
import { buildMetadata } from "@/lib/seo";
import { GUIDE_ARTICLES, GUIDE_SECTIONS, GUIDES_HUB_PATH, guideArticlePath } from "@/lib/guides/registry";
import { GuideFinder } from "@/components/guides/guide-finder";
import { guidesHubJsonLd, top30GuidesItemListJsonLd } from "@/lib/guides/guides-seo";
import { GuidesSectionGrid, TopThirtyGuidesGrid } from "@/components/guides/guides-ui";
import { HubEditorialIntro } from "@/components/seo/hub-editorial-intro";
import { HubJsonLd } from "@/components/seo/hub-json-ld";
import { RelatedHubs } from "@/components/seo/related-hubs";
import { TopicClustersHubStrip } from "@/components/seo/topic-cluster-links";
import { YmylDisclaimer } from "@/components/seo/ymyl-disclaimer";
import { HubAdSense } from "@/components/ads/hub-adsense";
import { VidyoraPartnerSection } from "@/components/partners/vidyora-partner-ad";
import { PageBack } from "@/components/site/page-back";
import {
  GUIDES_HUB_FAQS,
  hubBreadcrumbJsonLd,
  hubFaqJsonLd,
} from "@/lib/seo/hub-seo";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { getRequestLocale } = await import("@/lib/i18n/locale-server");
  const { getDictionary, t } = await import("@/lib/i18n/get-dictionary");
  const { withLocalePrefix } = await import("@/lib/i18n/config");
  const { buildHreflangAlternates } = await import("@/lib/i18n/hreflang");
  const locale = await getRequestLocale();
  const dict = getDictionary(locale);
  return buildMetadata({
    title: `${t(dict, "hubs.guidesBadge")} — ${t(dict, "hubs.guidesTitle")} ${t(dict, "hubs.guidesTitleAccent")}`,
    description: t(dict, "hubs.guidesSub"),
    path: withLocalePrefix(GUIDES_HUB_PATH, locale),
    alternates: buildHreflangAlternates(GUIDES_HUB_PATH),
    keywords: [
      "india guides",
      "fastag guide india",
      "emi calculator guide",
      "sip beginners india",
      "cibil score india",
      "ContentVerse India guides",
    ],
  });
}

export default async function GuidesHubPage() {
  const { getRequestLocale } = await import("@/lib/i18n/locale-server");
  const { getDictionary, t } = await import("@/lib/i18n/get-dictionary");
  const locale = await getRequestLocale();
  const dict = getDictionary(locale);
  const summary = t(dict, "hubs.guidesSub");
  const topics = new Map(GUIDE_SECTIONS.map((section) => [section.slug, section.shortTitle]));
  const guides = GUIDE_ARTICLES.map((guide) => ({
    href: guideArticlePath(guide),
    title: guide.shortTitle,
    keywords: [guide.title, guide.description, ...guide.keywords].join(" "),
    minutes: guide.readingMinutes,
    topic: topics.get(guide.section) ?? "",
  }));
  const featured = [
    "sip-calculator-india-beginners-guide",
    "pm-kisan-eligibility-how-to-apply",
    "ssc-style-exam-notification-checklist",
  ].flatMap((slug) => {
    const index = GUIDE_ARTICLES.findIndex((guide) => guide.slug === slug);
    return index < 0 ? [] : [guides[index]];
  });
  const blocks = [
    guidesHubJsonLd(),
    top30GuidesItemListJsonLd(),
    hubFaqJsonLd(GUIDES_HUB_FAQS),
    hubBreadcrumbJsonLd(t(dict, "hubs.guidesBadge"), GUIDES_HUB_PATH),
  ];

  return (
    <div className="container space-y-5 py-5 sm:space-y-10 sm:py-8 md:py-10">
      <HubJsonLd blocks={blocks} />

      <PageBack href="/" label={t(dict, "common.home")} />

      <header className="space-y-3 rounded-3xl border bg-gradient-to-br from-card via-card to-muted/60 p-5 sm:p-9">
        <span className="inline-flex size-11 items-center justify-center rounded-2xl border bg-card">
          <BookOpen aria-hidden="true" className="size-5" />
        </span>
        <h1 className="font-display text-4xl font-extrabold tracking-tight md:text-5xl">
          {t(dict, "hubs.guidesBadge")}
        </h1>
        <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base">
          {summary}
        </p>
      </header>

      <GuideFinder guides={guides} featured={featured} hi={locale === "hi"} />

      <section className="space-y-3">
        <h2 className="font-display text-2xl font-semibold tracking-tight">
          {locale === "hi" ? "विषय के अनुसार गाइड" : "Browse by topic"}
        </h2>
        <GuidesSectionGrid />
      </section>

      <TopThirtyGuidesGrid />

      <TopicClustersHubStrip
        title={t(dict, "hubs.topicClusters")}
        subtitle={summary}
      />

      <YmylDisclaimer kind="schemes" />

      <HubEditorialIntro title={t(dict, "hubs.guidesEditorialTitle")}>
        <p>{t(dict, "hubs.guidesEditorialBody")}</p>
      </HubEditorialIntro>

      <VidyoraPartnerSection slotId="guides-mid" />

      <HubAdSense />

      <RelatedHubs current="guides" />
    </div>
  );
}
