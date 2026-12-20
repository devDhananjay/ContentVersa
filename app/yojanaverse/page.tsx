import { ToolWorkspaceActions } from "@/components/tools/tool-workspace-actions";
import type { Metadata } from "next";
import { ToolSearchPerformance } from "@/components/tools/tool-search-performance";
import { ToolVisitorCount } from "@/components/tools/tool-visitor-count";
import Link from "next/link";
import { ArrowRight, Landmark } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageBack } from "@/components/site/page-back";
import { VerseHubContinue } from "@/components/seo/verse-hub-continue";
import { YojanaVerseFinder } from "@/components/yojanaverse/yojanaverse-finder";
import { buildMetadata, SITE, toolHubCollectionJsonLd } from "@/lib/seo";
import { buildHreflangAlternates } from "@/lib/i18n/hreflang";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { withLocalePrefix } from "@/lib/i18n/config";
import { ToolSeoContent, toolGuideFaqJsonLd } from "@/components/seo/tool-seo-content";
import { YmylDisclaimer } from "@/components/seo/ymyl-disclaimer";
import { HUB_SEO_GUIDES } from "@/lib/tools/hub-seo-content";

export const dynamic = "force-dynamic";

const PAGE_DESC =
  "YojanaVerse by ContentVerse — Discover Central and State Indian government schemes for farmers, women, students, senior citizens, housing, healthcare, and MSMEs with official portal links.";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const isHi = locale === "hi";
  return buildMetadata({
    title: isHi
      ? "YojanaVerse — सरकारी योजना खोजें, पात्रता जांच और दस्तावेज़ चेकलिस्ट"
      : "YojanaVerse — Indian Government Scheme Finder & Eligibility Guide",
    description: isHi
      ? "किसान, महिला, छात्र, वरिष्ठ नागरिक, आवास, स्वास्थ्य और MSME सरकारी योजनाओं की पात्रता, लाभ, दस्तावेज़ और आधिकारिक वेबसाइट देखें।"
      : PAGE_DESC,
    path: withLocalePrefix("/yojanaverse", locale),
    locale,
    alternates: buildHreflangAlternates("/yojanaverse"),
    keywords: [
      "YojanaVerse",
      "government schemes india",
      "pm kisan eligibility",
      "ayushman bharat scheme",
      "pm awas yojana",
      "sarkari yojana finder",
    ],
  });
}

export default async function YojanaVersePage({
  searchParams,
}: {
  searchParams: Promise<{ scheme?: string }>;
}) {
  const locale = await getRequestLocale();
  const isHi = locale === "hi";
  const { scheme } = await searchParams;
  const hubJsonLd = toolHubCollectionJsonLd({
    name: "YojanaVerse — Government Scheme Finder",
    description: PAGE_DESC,
    url: `${SITE.url}${withLocalePrefix("/yojanaverse", locale)}`,
    inLanguage: isHi ? "hi-IN" : "en-IN",
    items: [
      { name: "Government Schemes Finder", url: `${SITE.url}/yojanaverse` },
      { name: "India Schemes Guides", url: `${SITE.url}/guides/schemes` },
    ],
  });
  const seoFaqs = HUB_SEO_GUIDES.yojanaverse.faqs ?? [];
  const faqLd = seoFaqs.length
    ? toolGuideFaqJsonLd(seoFaqs, `${SITE.url}${withLocalePrefix("/yojanaverse", locale)}`)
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
            <Landmark className="h-3.5 w-3.5 text-emerald-500" />
            {isHi ? "सरकारी योजना मार्गदर्शिका" : "Verified Official Source Directory"}
          </Badge>
          <Badge variant="outline">Zero PII Collected</Badge>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
          YojanaVerse — {isHi ? "सरकारी योजना खोजक और पात्रता सहायता" : "Indian Government Scheme Finder & Document Checklists"}
        </h1>
        <p className="max-w-3xl text-muted-foreground">
          {isHi
            ? "किसान, महिला, छात्र, पेंशन, आवास, स्वास्थ्य और MSME से जुड़ी प्रमुख सरकारी योजनाओं के लाभ, आवश्यक दस्तावेज़ और आधिकारिक पोर्टल लिंक देखें।"
            : "Explore verified Central & State schemes by profile, review document checklists, save schemes locally, and open official government portals safely."}
        </p>
        <Link href={withLocalePrefix("/guides/schemes", locale)} className="inline-flex items-center gap-1 text-sm font-medium text-primary hover:underline">
          Read Detailed India Scheme Explainers <ArrowRight className="h-4 w-4" />
        </Link>
        <ToolWorkspaceActions path="/yojanaverse" />
      </header>
      <ToolVisitorCount name="YojanaVerse" path="/yojanaverse" />
      <ToolSearchPerformance path={withLocalePrefix("/yojanaverse", locale)} />

      <YojanaVerseFinder initialSchemeId={scheme} />

      <ToolSeoContent
        guide={HUB_SEO_GUIDES.yojanaverse}
        hrefFor={(p) => withLocalePrefix(p, locale)}
      />
      <YmylDisclaimer kind={HUB_SEO_GUIDES.yojanaverse.ymylKind ?? "schemes"} />
      <VerseHubContinue current="/yojanaverse" />
    </div>
  );
}
