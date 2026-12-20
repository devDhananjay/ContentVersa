import { ToolWorkspaceActions } from "@/components/tools/tool-workspace-actions";
import type { Metadata } from "next";
import { ToolSearchPerformance } from "@/components/tools/tool-search-performance";
import { ToolVisitorCount } from "@/components/tools/tool-visitor-count";
import { ShieldCheck } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { PageBack } from "@/components/site/page-back";
import { VerseHubContinue } from "@/components/seo/verse-hub-continue";
import { CyberVerseWorkbench } from "@/components/cyberverse/cyberverse-workbench";
import { buildMetadata, SITE, toolHubCollectionJsonLd } from "@/lib/seo";
import { buildHreflangAlternates } from "@/lib/i18n/hreflang";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { withLocalePrefix } from "@/lib/i18n/config";
import { ToolSeoContent, toolGuideFaqJsonLd } from "@/components/seo/tool-seo-content";
import { HUB_SEO_GUIDES } from "@/lib/tools/hub-seo-content";

export const dynamic = "force-dynamic";

const PAGE_DESC =
  "CyberVerse by ContentVerse — Local-only password strength checker, secure password generator, suspicious URL & phishing risk analyzer, scam SMS & fake job offer checker, QR preview, and 1930 cybercrime reporting guide.";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const isHi = locale === "hi";
  return buildMetadata({
    title: isHi
      ? "CyberVerse — पासवर्ड जांच, संदिग्ध लिंक/SMS स्कैम चेकर और साइबर सुरक्षा टूल्स"
      : "CyberVerse — Password Strength, Scam URL/SMS Analyzer & Digital Privacy Tools",
    description: isHi
      ? "ब्राउज़र में पासवर्ड सुरक्षा जांचें, संदिग्ध URL, फेक जॉब ऑफर, स्कैम SMS, QR कोड और ईमेल हेडर की जांच करें।"
      : PAGE_DESC,
    path: withLocalePrefix("/cyberverse", locale),
    locale,
    alternates: buildHreflangAlternates("/cyberverse"),
    keywords: [
      "CyberVerse",
      "password strength checker local",
      "phishing url analyzer india",
      "scam sms checker",
      "upi id format check",
      "cybercrime 1930 india",
    ],
  });
}

export default async function CyberVersePage() {
  const locale = await getRequestLocale();
  const isHi = locale === "hi";
  const hubJsonLd = toolHubCollectionJsonLd({
    name: "CyberVerse — Digital Safety & Privacy Utilities",
    description: PAGE_DESC,
    url: `${SITE.url}${withLocalePrefix("/cyberverse", locale)}`,
    inLanguage: isHi ? "hi-IN" : "en-IN",
    items: [
      { name: "Local Password Checker", url: `${SITE.url}/cyberverse` },
      { name: "Aadhaar Masking Tool", url: `${SITE.url}/tools/docverse/aadhaar-masking` },
      { name: "Image EXIF Metadata Remover", url: `${SITE.url}/tools/docverse/image-exif-metadata` },
    ],
  });
  const seoFaqs = HUB_SEO_GUIDES.cyberverse.faqs ?? [];
  const faqLd = seoFaqs.length
    ? toolGuideFaqJsonLd(seoFaqs, `${SITE.url}${withLocalePrefix("/cyberverse", locale)}`)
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
            <ShieldCheck className="h-3.5 w-3.5 text-emerald-500" />
            {isHi ? "100% ब्राउज़र-आधारित जांच" : "Local On-Device Analysis"}
          </Badge>
          <Badge variant="outline">1930 · cybercrime.gov.in</Badge>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
          CyberVerse — {isHi ? "डिजिटल सुरक्षा, स्कैम जांच और गोपनीयता टूल्स" : "Digital Safety, Scam Risk & Privacy Toolkit"}
        </h1>
        <p className="max-w-3xl text-muted-foreground">
          {isHi
            ? "पासवर्ड मजबूती, संदिग्ध लिंक, फर्जी SMS या जॉब ऑफर, QR गंतव्य, ईमेल हेडर और डॉक्यूमेंट गोपनीयता की जांच सुरक्षित रूप से अपने ब्राउज़र में करें।"
            : "Test password strength locally without sending passwords to any server, inspect suspicious URLs, SMS/job scam patterns, QR destinations, and email headers, and access verified Indian cybercrime resources."}
        </p>
        <ToolWorkspaceActions path="/cyberverse" />
      </header>
      <ToolVisitorCount name="CyberVerse" path="/cyberverse" />
      <ToolSearchPerformance path={withLocalePrefix("/cyberverse", locale)} />

      <CyberVerseWorkbench />

      <ToolSeoContent
        guide={HUB_SEO_GUIDES.cyberverse}
        hrefFor={(p) => withLocalePrefix(p, locale)}
      />
      <VerseHubContinue current="/cyberverse" />
    </div>
  );
}
