import type { Metadata } from "next";
import Link from "next/link";
import { ArrowDown, Search } from "lucide-react";
import { ToolsHubGrid, ToolsHubIntro } from "@/components/tools/tools-hub-grid";
import { AudienceEntryPoints } from "@/components/tools/audience-entry-points";
import { HubAdSense } from "@/components/ads/hub-adsense";
import { BandAd } from "@/components/ads/band-ad";
import { MrecAd } from "@/components/ads/mrec-ad";
import { StickyRailAd } from "@/components/ads/sticky-rail-ad";
import { VidyoraPartnerAd } from "@/components/partners/vidyora-partner-ad";
import { HubEditorialIntro } from "@/components/seo/hub-editorial-intro";
import { HubJsonLd } from "@/components/seo/hub-json-ld";
import { RelatedHubs } from "@/components/seo/related-hubs";
import { TopicClustersHubStrip } from "@/components/seo/topic-cluster-links";
import { PageBack } from "@/components/site/page-back";
import {
  hubBreadcrumbJsonLd,
  hubFaqJsonLd,
  TOOLS_HUB_FAQS,
} from "@/lib/seo/hub-seo";
import { buildMetadata } from "@/lib/seo";
import { getPopularTools } from "@/lib/tools/directory-usage";
import { directoryTools } from "@/lib/tools/directory";
import { getDisabledToolPaths, getToolFlags, isToolActiveInFlags } from "@/lib/tools/feature-flags";
import { TEXTVERSE_PATH } from "@/lib/tools/textverse";
import { DOCVERSE_PATH } from "@/lib/tools/docverse";
import { TOOLS_HUB_PATH } from "@/lib/tools/registry";
import { resolveHubVisual } from "@/lib/tools/verse-icons";
import { toolsHubJsonLd } from "@/lib/tools/tools-seo";

export const dynamic = "force-dynamic";

const toolShortcuts = [
  { href: "/tools/train-running-status", en: "Train running status", hi: "ट्रेन रनिंग स्टेटस" },
  { href: "/tools/english-hindi-translator", en: "English to Hindi translator", hi: "अंग्रेज़ी से हिंदी अनुवाद" },
  { href: "/tools/india/indian-number-words", en: "Rupees in words", hi: "रुपये शब्दों में" },
  { href: "/tools/finance/loan-prepayment", en: "Loan prepayment calculator", hi: "लोन प्रीपेमेंट कैलकुलेटर" },
];

export async function generateMetadata(): Promise<Metadata> {
  const { getRequestLocale } = await import("@/lib/i18n/locale-server");
  const { getDictionary, t } = await import("@/lib/i18n/get-dictionary");
  const { withLocalePrefix } = await import("@/lib/i18n/config");
  const { buildHreflangAlternates } = await import("@/lib/i18n/hreflang");
  const locale = await getRequestLocale();
  const dict = getDictionary(locale);
  return buildMetadata({
    title: t(dict, "hubs.toolsTitle"),
    description: t(dict, "hubs.toolsSub"),
    path: withLocalePrefix(TOOLS_HUB_PATH, locale),
    alternates: buildHreflangAlternates(TOOLS_HUB_PATH),
    keywords: [
      "india utility tools",
      "income tax calculator india",
      "IFSC finder",
      "EMI calculator india",
      "ContentVerse India tools",
    ],
  });
}

export default async function ToolsHubPage() {
  const { getRequestLocale } = await import("@/lib/i18n/locale-server");
  const { getDictionary, t } = await import("@/lib/i18n/get-dictionary");
  const { withLocalePrefix } = await import("@/lib/i18n/config");
  const [locale, popularPaths, flags] = await Promise.all([
    getRequestLocale(),
    getPopularTools(),
    getToolFlags(),
  ]);
  const disabledPaths = getDisabledToolPaths(flags, directoryTools);
  const dict = getDictionary(locale);
  const blocks = [
    toolsHubJsonLd(),
    hubFaqJsonLd(TOOLS_HUB_FAQS),
    hubBreadcrumbJsonLd(t(dict, "nav.indiaTools"), TOOLS_HUB_PATH),
  ];

  return (
    <div className="container space-y-6 py-5 sm:space-y-10 sm:py-8 md:py-10">
      <HubJsonLd blocks={blocks} />
      <PageBack href="/" label={t(dict, "common.home")} />
      <ToolsHubIntro />
      <Link
        href={withLocalePrefix("/tools/all", locale)}
        className="inline-flex min-h-11 items-center rounded-full border border-primary/30 bg-primary/10 px-4 text-sm font-semibold text-primary hover:bg-primary/15"
      >
        {locale === "hi" ? "श्रेणी के अनुसार सभी टूल देखें" : "Browse all tools by category"}
      </Link>
      <a
        href="#tool-directory"
        className="flex min-h-11 items-center gap-2 rounded-xl border border-primary/20 bg-primary/[0.07] px-3 text-sm font-semibold text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:hidden"
      >
        <Search aria-hidden="true" className="size-4" />
        {t(dict, "hubs.findTool")}
        <ArrowDown aria-hidden="true" className="ml-auto size-4" />
      </a>
      <AudienceEntryPoints locale={locale} disabledPaths={disabledPaths} />
      <nav aria-label={locale === "hi" ? "ज़रूरी टूल" : "Quick links to tools"} className="flex flex-wrap gap-2">
        {toolShortcuts.filter(({ href }) => !disabledPaths.includes(href)).map(({ href, en, hi }) => (
          <Link
            key={href}
            href={href}
            className="inline-flex min-h-11 items-center rounded-full border border-border/70 px-4 text-sm font-medium hover:border-primary/50 hover:text-primary"
          >
            {locale === "hi" ? hi : en}
          </Link>
        ))}
      </nav>
      <HubEditorialIntro title={t(dict, "hubs.toolsEditorialTitle")}>
        <p>{t(dict, "hubs.toolsEditorialBody")}</p>
        <p>
          {t(dict, "hubs.toolsPopularStarts")}{" "}
          <Link href="/tools/salary-tax-calculator" className="text-primary hover:underline">
            salary tax calculator
          </Link>
          ,{" "}
          <Link href="/tools/merge-pdf" className="text-primary hover:underline">
            merge PDF
          </Link>
          ,{" "}
          <Link href="/tools/pnr-status" className="text-primary hover:underline">
            PNR status
          </Link>
          ,{" "}
          <Link href="/tools/ifsc-finder" className="text-primary hover:underline">
            IFSC finder
          </Link>
          , plus{" "}
          <Link href="/moneyverse" className="text-primary hover:underline">
            MoneyVerse
          </Link>{" "}
          and{" "}
          <Link href="/ai" className="text-primary hover:underline">
            ContentVerse India AI
          </Link>
          .
        </p>
      </HubEditorialIntro>

      <section className="rounded-xl border border-border/60 bg-muted/20 p-5 space-y-3">
        <div>
          <h2 className="text-lg font-semibold">
            <Link href={DOCVERSE_PATH} className="text-primary hover:underline">DocVerse</Link>
            {" & "}
            <Link href="/tools/finance" className="text-primary hover:underline">Specialized Tool Hubs</Link>
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {locale === "hi"
              ? "फ़ोटो का आकार बदलें, हस्ताक्षर तैयार करें, PDF पेज व्यवस्थित करें, और वित्त/बिज़नेस/शिक्षा व डेवलपर टूल खोलें।"
              : "Resize and compress images, prepare exam documents, organize PDFs, or browse specialized Finance, Business, Education, India, Developer, SEO and Lifestyle hubs."}
          </p>
        </div>
        <nav aria-label="Tool module hubs" className="flex flex-wrap gap-2">
          {[
            ["DocumentVerse", "/documentverse", "docverse"],
            ["DailyVerse", "/dailyverse", "india"],
            ["ExamVerse", "/examverse", "education"],
            ["BhashaVerse", "/bhashaverse", "text"],
            ["SalaryVerse", "/salaryverse", "finance"],
            ["BusinessVerse", "/businessverse", "business"],
            ["GameVerse", "/gameverse", "lifestyle"],
            ["YojanaVerse", "/yojanaverse", "india"],
            ["TravelVerse", "/travelverse", "india"],
            ["CyberVerse", "/cyberverse", "developer"],
            ["DocVerse", DOCVERSE_PATH, "docverse"],
            ["PDF Tools", "/tools/pdf", "docverse"],
            ["Image Tools", "/tools/image", "docverse"],
            ["TextVerse", TEXTVERSE_PATH, "text"],
            ["MoneyVerse Calculators", "/tools/finance", "finance"],
            ["BizVerse", "/tools/business", "business"],
            ["EduVerse", "/tools/education", "education"],
            ["IndiaVerse", "/tools/india", "india"],
            ["DeveloperVerse", "/tools/developer", "developer"],
            ["SEO Toolkit", "/tools/seo", "seo"],
            ["Lifestyle", "/tools/lifestyle", "lifestyle"],
            ["SocialVerse", "/tools/social", "social"],
            ["MediaVerse", "/tools/media", "media"],
            ["Gold Calculators", "/goldverse/calculators", "finance"],
            ["Job & Typing Tools", "/jobs/tools", "education"],
          ].filter(([, , hub]) => isToolActiveInFlags(flags, hub)).map(([label, href]) => {
            const HubPillIcon = resolveHubVisual(href).icon;
            return (
              <Link key={href} href={href} className="inline-flex items-center gap-1.5 rounded-full border bg-background px-3 py-1 text-xs font-medium text-primary hover:border-primary">
                <HubPillIcon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
      </section>

      {/* Horizontal band ATF */}
      <BandAd slotKey="horizontal" />

      <div className="flex flex-col gap-8 xl:flex-row xl:items-start">
        <div className="min-w-0 flex-1 space-y-10">
          <ToolsHubGrid popularPaths={popularPaths} disabledPaths={disabledPaths} />

          {/* Rectangle MREC after grid */}
          <div className="flex justify-center">
            <MrecAd slotKey="hub" />
          </div>

          {isToolActiveInFlags(flags, "text") && <section className="rounded-xl border border-border/60 bg-muted/20 p-5">
            <h2 className="text-lg font-semibold"><Link href={TEXTVERSE_PATH} className="text-primary hover:underline">TextVerse</Link></h2>
            <p className="mt-1 text-sm text-muted-foreground">
              {locale === "hi"
                ? "शब्द गिनें, टेक्स्ट साफ़ करें और दो संस्करणों की तुलना करें।"
                : "Count words, clean up drafts, and compare text in your browser."}
            </p>
          </section>}

          <TopicClustersHubStrip
            title={t(dict, "hubs.topicClusters")}
            subtitle={t(dict, "hubs.toolsTopicClustersSub")}
          />

          <div className="flex justify-center py-2">
            <VidyoraPartnerAd slotId="tools-mid" variant="card" />
          </div>

          <HubAdSense className="px-0" />

          <section className="max-w-3xl rounded-xl border border-border/60 bg-muted/20 p-5 text-sm text-muted-foreground">
            <p className="font-medium text-foreground">
              {t(dict, "hubs.toolsOfficialPortalsTitle")}
            </p>
            <p className="mt-2">{t(dict, "hubs.toolsOfficialPortalsBody")}</p>
            <p className="mt-2">
              For live vehicle RC, challan, or DL records use official MoRTH services:{" "}
              <a
                href="https://vahan.parivahan.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                Vahan
              </a>
              ,{" "}
              <a
                href="https://echallan.parivahan.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                e-Challan
              </a>
              , and{" "}
              <a
                href="https://parivahan.gov.in"
                target="_blank"
                rel="noopener noreferrer"
                className="text-primary hover:underline"
              >
                Parivahan Sewa
              </a>
              . ContentVerse India tools use free public data and format checks only.
            </p>
          </section>

          <RelatedHubs current="tools" />
        </div>

        {/* Vertical side rail on hub */}
        <StickyRailAd slotKey="sidebar" sticky label="Sponsored on tools hub" />
      </div>

      {/* Closing wide band */}
      <BandAd slotKey="horizontal" />
    </div>
  );
}
