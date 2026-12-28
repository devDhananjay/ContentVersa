import { Suspense, type ReactNode } from "react";
import type { Metadata } from "next";
import {
  BookOpen,
  Clapperboard,
  Gem,
  Wallet,
} from "lucide-react";
import { HomeHeroShell } from "@/components/home/home-hero-shell";
import { Hero, HeroTrendingLinks, type HeroTrendKeyword } from "@/components/home/hero";
import { UtilityToolsShowcase } from "@/components/home/utility-tools-showcase";
import { HomeTaskDesk } from "@/components/home/home-task-desk";
import { VidyoraPartnerRotatorSection } from "@/components/partners/vidyora-partner-ad";
import { HomeStickySidebar } from "@/components/home/home-sticky-sidebar";
import { HomeModuleSpotlight } from "@/components/home/home-module-spotlight";
import { PlatformModulesStrip } from "@/components/home/platform-modules-strip";
import { Newsletter } from "@/components/home/newsletter";
import { SportsTeaser } from "@/components/home/sports-teaser";
import { FinanceTeaser } from "@/components/home/finance-teaser";
import { ContinueReadingStrip, getHomeReadingProgress } from "@/components/home/continue-reading-strip";
import { EditorPick } from "@/components/home/editor-pick";
import { FeaturedCreators } from "@/components/home/featured-creators";
import { StayEngagedStrip } from "@/components/home/stay-engaged-strip";
import { JobsResultsSection } from "@/components/home/jobs-results-section";
import { ReelsStripSection } from "@/components/reels/reels-strip-section";
import { LiveNewsSection } from "@/components/home/live-news-section";
import { HomeLiveScore } from "@/components/home/home-live-score";
import { LiveNewsReturnScroll } from "@/components/home/live-news-return-scroll";
import { TrendingSearchesSection } from "@/components/home/trending-searches-section";
import { getHomeArticleCandidates, selectHomeArticles } from "@/lib/data/home-data";
import { getFeaturedCreatorsHybrid } from "@/lib/data/blog-db";
import { CATEGORIES } from "@/lib/data/categories";
import { cache } from "@/lib/redis";
import {
  getLiveNewsForHome,
  getNewsTrendingKeywords,
} from "@/lib/data/live-news";
import { fetchIndiaTrends } from "@/lib/trending/google-trends";
import { getCricketHeadlines } from "@/lib/sports/data";
import { getSavedLiveScoreFrame } from "@/lib/sports/live-score-db";
import { getFinanceTickerDataCached } from "@/lib/finance/data";
import { getHomeModulePreviews } from "@/lib/home/module-previews";
import { getGovtJobsCached } from "@/lib/jobs/data";
import { getGoldPriceSnapshot } from "@/lib/goldverse/gold-price";
import { getHomeFeaturedTools, toolPath } from "@/lib/tools/registry";
import { getUnifiedToolCatalog, HOME_VERSE_MODULES } from "@/lib/tools/catalog";
import { getDisabledToolPaths, getToolFlags } from "@/lib/tools/feature-flags";
import { GUIDE_SECTIONS, guideSectionPath } from "@/lib/guides/registry";
import { SiteJsonLd } from "@/components/seo/site-json-ld";
import { Reveal, ScrollProgress } from "@/components/home/motion";
import { HomeEditorialSection } from "@/components/home/home-editorial-section";
import { HubAdSense } from "@/components/ads/hub-adsense";
import { BandAd } from "@/components/ads/band-ad";
import { buildMetadata } from "@/lib/seo";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { getDictionary, t } from "@/lib/i18n/get-dictionary";
import { withLocalePrefix } from "@/lib/i18n/config";
import { buildHreflangAlternates } from "@/lib/i18n/hreflang";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const toolCount = getUnifiedToolCatalog().filter((e) => !e.id.startsWith("hub-")).length;
  return buildMetadata({
    title:
      locale === "hi"
        ? `ContentVerse — आज की खबरें, गोल्ड रेट, सरकारी अपडेट्स और ${toolCount}+ मुफ़्त टूल्स`
        : `ContentVerse — Live India News, Gold Rate, Sarkari Updates & ${toolCount}+ Free Tools`,
    description:
      locale === "hi"
        ? `आज की ताज़ा खबरें, 22K/24K गोल्ड व सिल्वर रेट, सरकारी अपडेट्स, भारतीय गाइड्स और ${toolCount}+ मुफ़्त कैलकुलेटर, PDF व इमेज टूल्स।`
        : `Live India news, today's 22K/24K gold & silver rates, sarkari updates, Indian guides, and ${toolCount}+ free calculators, PDF & image tools on ContentVerse.`,
    path: withLocalePrefix("/", locale),
    keywords: [
      "ContentVerse India",
      "contentverse.co.in",
      "Indian guides",
      "SIP calculator India",
      "CIBIL credit score India",
      "HUID verification",
      "government schemes India",
      "free India tools",
    ],
    alternates: buildHreflangAlternates("/"),
  });
}

async function HomeSection<T>({
  data,
  children,
}: {
  data: Promise<T>;
  children: (value: T) => ReactNode;
}) {
  return children(await data);
}

function renderHeroTrending([newsTrendingKeywords, trendingSearches]: [
  string[],
  Awaited<ReturnType<typeof fetchIndiaTrends>>,
]) {
  /** Hero chips: news-desk keywords first (more relevant), then a few Google Trends. */
  const heroTrendSeen = new Set<string>();
  const heroTrendingKeywords: HeroTrendKeyword[] = [];
  for (const kw of newsTrendingKeywords) {
    const key = kw.toLowerCase();
    if (heroTrendSeen.has(key)) continue;
    heroTrendSeen.add(key);
    heroTrendingKeywords.push({
      title: kw,
      href: `/news?q=${encodeURIComponent(kw)}`,
    });
  }
  for (const trend of trendingSearches) {
    if (heroTrendingKeywords.length >= 7) break;
    const key = trend.title.toLowerCase();
    if (heroTrendSeen.has(key)) continue;
    // Skip if a news keyword already covers the same phrase
    if (
      [...heroTrendSeen].some(
        (n) => n.includes(key) || key.includes(n)
      )
    ) {
      continue;
    }
    heroTrendSeen.add(key);
    heroTrendingKeywords.push({
      title: trend.title,
      href: trend.href,
      traffic: trend.traffic || undefined,
    });
  }
  return <HeroTrendingLinks keywords={heroTrendingKeywords} />;
}

export default async function HomePage() {
  const locale = await getRequestLocale();
  const dict = getDictionary(locale);

  const homeSidebarSections = [
    { id: "home-top", label: t(dict, "home.sidebarHome") },
    { id: "home-task-desk", label: locale === "hi" ? "अपना काम चुनें" : "Choose a task" },
    { id: "everyday-tools", label: locale === "hi" ? "टूल्स" : "Tools" },
    { id: "home-reels", label: t(dict, "home.sidebarReels") },
    { id: "home-live-news", label: t(dict, "home.sidebarLiveNews") },
    { id: "home-guides", label: t(dict, "home.sidebarGuides") },
    { id: "home-sports", label: t(dict, "home.sidebarSports") },
    { id: "about-contentverse-heading", label: t(dict, "home.sidebarAbout") },
    { id: "continue-reading", label: t(dict, "home.sidebarContinue") },
    { id: "home-trending-searches", label: t(dict, "home.sidebarTrending") },
    { id: "editor-picks", label: t(dict, "home.sidebarPicks") },
    { id: "home-jobs", label: t(dict, "home.sidebarJobs") },
    { id: "home-finance", label: t(dict, "home.sidebarFinance") },
    { id: "home-money", label: t(dict, "home.sidebarMoney") },
    { id: "home-gold", label: t(dict, "home.sidebarGold") },
    { id: "home-cine", label: t(dict, "home.sidebarCine") },
    { id: "explore-modules", label: t(dict, "home.sidebarMore") },
    { id: "featured-creators", label: t(dict, "home.sidebarCreators") },
    { id: "stay-engaged", label: t(dict, "home.sidebarEngage") },
    { id: "newsletter", label: t(dict, "home.sidebarNewsletter") },
  ];

  const articleCandidates = getHomeArticleCandidates().catch(() => []);
  const reading = getHomeReadingProgress().catch(() => ({ items: [], userId: null }));
  const creators = cache.wrap("home:featured-creators", 60, () => getFeaturedCreatorsHybrid(12)).catch(() => []);
  const scores = getSavedLiveScoreFrame();
  const sports = Promise.all([scores, getCricketHeadlines(12).catch(() => [])]).then(([frame, news]) => {
    const { live, upcoming, recent } = frame?.lists ?? { live: [], upcoming: [], recent: [] };
    return { live, upcoming, recent, news, configured: Boolean(live.length || upcoming.length || recent.length || news.length) };
  });
  const finance = getFinanceTickerDataCached().catch(() => null);
  const jobFeeds = Promise.all([
    getGovtJobsCached("jobs").catch(() => null),
    getGovtJobsCached("results").catch(() => null),
  ]);
  const goldRates = getGoldPriceSnapshot().catch(() => null);
  const modulePreviews = getHomeModulePreviews({ sports, finance, gold: goldRates });
  const liveNews = getLiveNewsForHome(8).catch(() => []);
  const trends = fetchIndiaTrends().catch(() => []);
  const keywords = getNewsTrendingKeywords(5).catch(() => []);
  const disabledToolPaths = getToolFlags().then((flags) => getDisabledToolPaths(flags, [
    ...getUnifiedToolCatalog(),
    ...HOME_VERSE_MODULES.map(({ href }) => ({ path: href })),
  ]));

  const featuredToolPaths = getHomeFeaturedTools(4).map((tool) => toolPath(tool.slug));
  const articleSections = Promise.all([articleCandidates, liveNews, reading]).then(([recent, news, resume]) => {
    const excludedSlugs = new Set([
      ...news.filter((card) => card.hasBriefing).map((card) => card.href.replace(/^\/blog\//, "")),
      ...resume.items.map((item) => item.slug),
    ]);
    return selectHomeArticles(recent, excludedSlugs);
  });

  return (
    <>
      <SiteJsonLd />
      <ScrollProgress />
      <Suspense fallback={null}>
        <HomeSection data={scores}>
          {(frame) => <HomeLiveScore initial={frame && { updatedAt: frame.updatedAt, live: frame.lists.live }} />}
        </HomeSection>
      </Suspense>
      <Suspense fallback={null}>
        <HomeSection data={Promise.all([articleSections, liveNews, reading])}>
          {([{ editorPicks }, news, resume]) => (
            <HomeStickySidebar sections={homeSidebarSections.filter(({ id }) =>
              (id !== "continue-reading" || resume.items.length > 0) &&
              (id !== "editor-picks" || editorPicks.length > 0) &&
              (id !== "home-live-news" || news.length > 0)
            )} />
          )}
        </HomeSection>
      </Suspense>

      {/* Hero + its own L/R rails — centered, no page-wide shift */}
      <div id="home-top" className="scroll-mt-0">
        <HomeHeroShell>
          <Hero
            categories={CATEGORIES.slice(0, 7).map(({ slug, name }) => ({ slug, name }))}
            trendingContent={
              <Suspense fallback={null}>
                <HomeSection data={Promise.all([keywords, trends])}>{renderHeroTrending}</HomeSection>
              </Suspense>
            }
          />
        </HomeHeroShell>
      </div>

      <div className="xl:[&_.container]:pl-16 2xl:[&_.container]:pl-20">
        <Suspense fallback={null}>
          <HomeSection data={disabledToolPaths}>
            {(disabledPaths) => <HomeTaskDesk locale={locale} disabledPaths={disabledPaths} />}
          </HomeSection>
        </Suspense>
        <VidyoraPartnerRotatorSection slotId="home-everyday-tools-above" />
        <Suspense fallback={null}>
          <HomeSection data={disabledToolPaths}>
            {(disabledPaths) => <UtilityToolsShowcase featuredPaths={featuredToolPaths} disabledPaths={disabledPaths} />}
          </HomeSection>
        </Suspense>

        <div id="home-reels" className="scroll-mt-[calc(var(--site-header-offset)+1rem)]">
          <ReelsStripSection />
        </div>

        <LiveNewsReturnScroll />
        <Suspense fallback={null}>
          <HomeSection data={liveNews}>{(items) => <LiveNewsSection items={items} renderedAt={Date.now()} />}</HomeSection>
        </Suspense>

        <Reveal>
          <HomeModuleSpotlight
            id="home-guides"
            eyebrow={t(dict, "home.spotlightGuidesEyebrow")}
            title={
              <>
                {t(dict, "home.spotlightGuidesTitleBefore")}{" "}
                <span className="text-gradient">{t(dict, "home.spotlightGuidesTitleAccent")}</span>
              </>
            }
            description={t(dict, "home.spotlightGuidesDesc")}
            href="/guides"
            cta={t(dict, "home.spotlightGuidesCta")}
            icon={BookOpen}
            accentClassName="text-violet-700 dark:text-violet-300"
            items={GUIDE_SECTIONS.slice(0, 4).map((s) => ({
              kicker: s.shortTitle,
              title: s.cardTitle,
              href: guideSectionPath(s.slug),
              meta: s.cardSubtext,
            }))}
          />
        </Reveal>

        {/* Wide strip — long ads like before */}
        <BandAd slotKey="horizontal" />

        <div id="home-sports" className="scroll-mt-[calc(var(--site-header-offset)+1rem)]">
          <Suspense fallback={null}>
            <HomeSection data={sports}>{(data) => <SportsTeaser data={data} />}</HomeSection>
          </Suspense>
        </div>

        <HomeEditorialSection />

        <Suspense fallback={null}>
          <HomeSection data={reading}>{(progress) => <ContinueReadingStrip {...progress} />}</HomeSection>
        </Suspense>

        <Suspense fallback={null}>
          <HomeSection data={trends}>
            {(items) => <TrendingSearchesSection items={items} />}
          </HomeSection>
        </Suspense>

        <Suspense fallback={null}>
          <HomeSection data={articleSections}>
            {({ editorPicks }) => (
              editorPicks.length > 0 ? <Reveal><EditorPick blogs={editorPicks} /></Reveal> : null
            )}
          </HomeSection>
        </Suspense>

        <HubAdSense />

        <Suspense fallback={null}>
          <HomeSection data={jobFeeds}>
            {([jobs, results]) => (
              <JobsResultsSection
                jobs={jobs ? { source: jobs.source, listings: jobs.listings.slice(0, 6) } : null}
                results={results ? { source: results.source, listings: results.listings.slice(0, 6) } : null}
              />
            )}
          </HomeSection>
        </Suspense>


        <BandAd slotKey="horizontal" />

        <Suspense fallback={null}>
          <HomeSection data={finance}>{(data) => <FinanceTeaser data={data} />}</HomeSection>
        </Suspense>

        <Reveal>
          <HomeModuleSpotlight
            id="home-money"
            layout="feature"
            eyebrow={t(dict, "home.spotlightMoneyEyebrow")}
            title={
              <>
                {t(dict, "home.spotlightMoneyTitleBefore")}{" "}
                <span className="text-gradient">{t(dict, "home.spotlightMoneyTitleAccent")}</span>
              </>
            }
            description={t(dict, "home.spotlightMoneyDesc")}
            href="/guides/money"
            cta={t(dict, "home.spotlightMoneyCta")}
            icon={Wallet}
            accentClassName="text-emerald-700 dark:text-emerald-300"
            items={[
              {
                title: t(dict, "home.spotlightMoneyItem1"),
                href: "/guides/money/sip-calculator-india-beginners-guide",
                meta: t(dict, "home.spotlightMoneyMeta1"),
              },
              {
                title: t(dict, "home.spotlightMoneyItem2"),
                href: "/guides/money/credit-score-cibil-india-guide",
                meta: t(dict, "home.spotlightMoneyMeta2"),
              },
              {
                title: t(dict, "home.spotlightMoneyItem3"),
                href: "/guides/money/salary-tax-calculator-india-guide",
                meta: t(dict, "home.spotlightMoneyMeta3"),
              },
              {
                title: t(dict, "home.spotlightMoneyItem4"),
                href: "/guides/schemes/upi-fraud-otp-scam-india",
                meta: t(dict, "home.spotlightMoneyMeta4"),
              },
            ]}
          />
        </Reveal>

        <Suspense fallback={null}>
          <HomeSection data={goldRates}>
            {(gold) => {
              const goldCity =
                gold?.rates?.find((row) => /delhi/i.test(row.city)) || gold?.rates?.[0];
              const goldItems = [
                {
                  title: locale === "hi" ? "गहनों का बिल जाँचें" : "Check a jewellery bill",
                  href: "/goldverse/calculators/jewellery-price-bill",
                  meta: locale === "hi" ? "वजन, शुद्धता और शुल्क" : "Weight, purity and charges",
                },
                {
                  title: locale === "hi" ? "HUID खरीदारी गाइड" : "HUID buying guide",
                  href: "/guides/money/huid-hallmark-gold-buying-india",
                },
                {
                  title: locale === "hi" ? "ज्वेलर के कोटेशन की तुलना" : "Compare jewellery quotes",
                  href: "/guides/money/compare-jeweller-quotes-by-line-item",
                },
                {
                  title: locale === "hi" ? "गोल्ड लोन और पर्सनल लोन" : "Gold loan vs personal loan",
                  href: "/guides/money/gold-loan-vs-personal-loan-india",
                },
              ];
              return (
                <Reveal>
                  <HomeModuleSpotlight
                    id="home-gold"
                    layout="feature"
                    tint
                    eyebrow={t(dict, "home.spotlightGoldEyebrow")}
                    title={
                      <>
                        {t(dict, "home.spotlightGoldTitleBefore")}{" "}
                        <span className="text-gradient">{t(dict, "home.spotlightGoldTitleAccent")}</span>
                      </>
                    }
                    description={t(dict, "home.spotlightGoldDesc")}
                    href="/goldverse"
                    cta={t(dict, "home.spotlightGoldCta")}
                    icon={Gem}
                    accentClassName="text-amber-700 dark:text-amber-300"
                    items={goldItems}
                  >
                    {goldCity && (
                      <div className="rounded-xl border border-amber-500/25 bg-amber-500/[0.055] px-3.5 py-3">
                        <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                          <p className="text-sm font-semibold">{goldCity.city}</p>
                          <p className="text-xs text-muted-foreground">
                            {t(dict, gold?.dataReliability === "live_city" ? "home.goldCityRates" : "home.goldIndicativeRates")}
                          </p>
                        </div>
                        <dl className="mt-2 grid grid-cols-2 gap-3">
                          {[
                            { purity: "22K", value: goldCity.gold22k },
                            { purity: "24K", value: goldCity.gold24k },
                          ].map(({ purity, value }) => (
                            <div key={purity} className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5">
                              <dt className="text-xs font-semibold text-muted-foreground">{purity}</dt>
                              <dd className="text-sm font-bold tabular-nums sm:text-base">₹{value.toLocaleString("en-IN")}</dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                    )}
                  </HomeModuleSpotlight>
                </Reveal>
              );
            }}
          </HomeSection>
        </Suspense>

        <BandAd slotKey="hub" placement="home-before-entertainment" />

        <Reveal>
          <HomeModuleSpotlight
            id="home-cine"
            layout="feature"
            tint
            eyebrow={t(dict, "home.spotlightCineEyebrow")}
            title={
              <>
                {t(dict, "home.spotlightCineTitleBefore")}{" "}
                <span className="text-gradient">{t(dict, "home.spotlightCineTitleAccent")}</span>
              </>
            }
            description={t(dict, "home.spotlightCineDesc")}
            href="/cineverse"
            cta={t(dict, "home.spotlightCineCta")}
            icon={Clapperboard}
            accentClassName="text-primary"
            items={[
              {
                title: t(dict, "home.spotlightCineItem1"),
                href: "/guides/movies/where-to-watch-ott-india",
                meta: t(dict, "home.spotlightCineMeta1"),
              },
              {
                title: t(dict, "home.spotlightCineItem4"),
                href: "/guides/movies/movie-release-cast-watch-checklist",
                meta: t(dict, "home.spotlightCineMeta4"),
              },
            ]}
          />
        </Reveal>

        <Suspense fallback={null}>
          <HomeSection data={modulePreviews}>{(previews) => <PlatformModulesStrip previews={previews} />}</HomeSection>
        </Suspense>

        <Suspense fallback={null}>
          <HomeSection data={creators}>
            {(items) => <Reveal><FeaturedCreators creators={items} /></Reveal>}
          </HomeSection>
        </Suspense>

        <StayEngagedStrip />

        <BandAd slotKey="horizontal" />

        <Newsletter />
      </div>
    </>
  );
}
