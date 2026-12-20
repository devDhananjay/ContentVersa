import { ToolWorkspaceActions } from "@/components/tools/tool-workspace-actions";
import type { Metadata } from "next";
import { ToolSearchPerformance } from "@/components/tools/tool-search-performance";
import { ToolVisitorCount } from "@/components/tools/tool-visitor-count";
import { CalendarDays } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageBack } from "@/components/site/page-back";
import { VerseHubContinue } from "@/components/seo/verse-hub-continue";
import { DailyVerseDashboard } from "@/components/dailyverse/dailyverse-dashboard";
import { getDailyQuiz } from "@/lib/quizzes/daily";
import { QUIZ_BANK } from "@/lib/quizzes/catalog";
import { buildMetadata, SITE, toolHubCollectionJsonLd } from "@/lib/seo";
import { buildHreflangAlternates } from "@/lib/i18n/hreflang";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { withLocalePrefix } from "@/lib/i18n/config";
import { ToolSeoContent, toolGuideFaqJsonLd } from "@/components/seo/tool-seo-content";
import { HUB_SEO_GUIDES } from "@/lib/tools/hub-seo-content";

export const dynamic = "force-dynamic";

const PAGE_DESC =
  "DailyVerse — Today's Panchang, Tithi, Nakshatra, Rahu Kaal, Shubh Muhurat, Sunrise & Sunset, Namaz timings, Bank & Stock Market holidays, Gold/Fuel rates, Weather/AQI & Daily GK Quiz.";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const isHi = locale === "hi";
  return buildMetadata({
    title: isHi
      ? "DailyVerse — आज का पंचांग, तिथि, राहु काल, छुट्टियाँ, गोल्ड रेट और ताज़ा अपडेट"
      : "DailyVerse — Aaj ka Panchang, Tithi, Rahu Kaal, Holidays & Daily India Dashboard",
    description: isHi
      ? "आज की तारीख, पंचांग, तिथि, नक्षत्र, राहु काल, शुभ मुहूर्त, सूर्योदय-सूर्यास्त, नमाज़ समय, बैंक छुट्टियाँ, सोना-चांदी, पेट्रोल-डीज़ल और दैनिक क्विज़।"
      : PAGE_DESC,
    path: withLocalePrefix("/dailyverse", locale),
    locale,
    alternates: buildHreflangAlternates("/dailyverse"),
    keywords: [
      "aaj ka panchang",
      "aaj ki tithi",
      "aaj ka rahu kaal",
      "bank holiday today india",
      "hindu calendar 2026 2027",
      "daily current affairs quiz",
      "DailyVerse ContentVerse",
    ],
  });
}

export default async function DailyVersePage() {
  const locale = await getRequestLocale();
  const isHi = locale === "hi";
  const dailyQuiz = getDailyQuiz();
  const dailyQuizzes = [dailyQuiz, ...QUIZ_BANK.filter((q) => q.key !== dailyQuiz.key).slice(0, 2)];

  const hubJsonLd = toolHubCollectionJsonLd({
    name: "DailyVerse — Daily Indian Dashboard",
    description: PAGE_DESC,
    url: `${SITE.url}${withLocalePrefix("/dailyverse", locale)}`,
    inLanguage: isHi ? "hi-IN" : "en-IN",
    items: [
      { name: "Aaj ka Panchang & Rahu Kaal", url: `${SITE.url}/dailyverse` },
      { name: "Indian Holidays Calendar", url: `${SITE.url}/tools/indian-holidays` },
      { name: "Gold & Silver Rates", url: `${SITE.url}/goldverse` },
    ],
  });
  const seoFaqs = HUB_SEO_GUIDES.dailyverse.faqs ?? [];
  const faqLd = seoFaqs.length
    ? toolGuideFaqJsonLd(seoFaqs, `${SITE.url}${withLocalePrefix("/dailyverse", locale)}`)
    : null;
  const jsonLd = [...hubJsonLd, ...(faqLd ? [faqLd] : [])];

  return (
    <div className="container max-w-6xl space-y-8 py-8 md:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PageBack href={withLocalePrefix("/tools", locale)} label={isHi ? "सभी टूल्स" : "All Tools"} />

      <header className="tool-workspace-hero rounded-3xl border border-border/80 bg-card p-5 sm:p-8 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="gap-1">
            <CalendarDays className="h-3.5 w-3.5 text-amber-500" />
            {isHi ? "दैनिक भारतीय डैशबोर्ड (IST)" : "Daily Indian Dashboard (Asia/Kolkata IST)"}
          </Badge>
          <Badge variant="outline">EN + हिन्दी</Badge>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
          DailyVerse — {isHi ? "आज का पंचांग, तिथि, छुट्टियाँ और भारत अपडेट" : "Panchang, Holidays, Live Rates & Daily GK"}
        </h1>
        <p className="max-w-3xl text-muted-foreground">
          {isHi
            ? "अपने शहर के अनुसार आज का पंचांग, तिथि, नक्षत्र, राहु काल, शुभ मुहूर्त, नमाज़ समय, बैंक/बाज़ार की छुट्टियाँ, मौसम/AQI, सोना-ईंधन भाव और दैनिक क्विज़ देखें।"
            : "Your everyday Indian morning dashboard: calculated Panchang, Tithi, Nakshatra, Rahu Kaal, Sunrise/Sunset, Namaz timings, Bank & NSE/BSE holidays, Weather/AQI, Gold/Fuel rates, and Daily GK Quiz."}
        </p>
        <ToolWorkspaceActions path="/dailyverse" />
      </header>
      <ToolVisitorCount name="DailyVerse" path="/dailyverse" />
      <ToolSearchPerformance path={withLocalePrefix("/dailyverse", locale)} />

      <DailyVerseDashboard dailyQuizzes={dailyQuizzes} />

      <ToolSeoContent
        guide={HUB_SEO_GUIDES.dailyverse}
        hrefFor={(p) => withLocalePrefix(p, locale)}
      />
      <VerseHubContinue current="/dailyverse" />
    </div>
  );
}
