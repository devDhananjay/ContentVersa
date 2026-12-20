import { ToolWorkspaceActions } from "@/components/tools/tool-workspace-actions";
import type { Metadata } from "next";
import { ToolSearchPerformance } from "@/components/tools/tool-search-performance";
import { ToolVisitorCount } from "@/components/tools/tool-visitor-count";
import Link from "next/link";
import { ArrowRight, Languages } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageBack } from "@/components/site/page-back";
import { VerseHubContinue } from "@/components/seo/verse-hub-continue";
import { BhashaVerseWorkbench } from "@/components/bhashaverse/bhashaverse-workbench";
import { buildMetadata, SITE, toolHubCollectionJsonLd } from "@/lib/seo";
import { buildHreflangAlternates } from "@/lib/i18n/hreflang";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { withLocalePrefix } from "@/lib/i18n/config";
import { TEXTVERSE_PATH, textverseTools } from "@/lib/tools/textverse";
import { ToolSeoContent, toolGuideFaqJsonLd } from "@/components/seo/tool-seo-content";
import { HUB_SEO_GUIDES } from "@/lib/tools/hub-seo-content";

export const dynamic = "force-dynamic";

const PAGE_DESC =
  "BhashaVerse by ContentVerse — English to Hindi typing & transliteration, Hindi virtual keyboard, voice typing, Kruti Dev to Unicode, Hindi word counter, cheque words, and Hindi letter generator.";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const isHi = locale === "hi";
  return buildMetadata({
    title: isHi
      ? "BhashaVerse — हिन्दी टाइपिंग, वॉइस टाइपिंग, कृति देव कन्वर्टर और शब्द गणना"
      : "BhashaVerse — Hindi Typing, Transliteration, Kruti Dev & Indian Language Tools",
    description: isHi
      ? "अंग्रेज़ी से हिन्दी टाइपिंग, वर्चुअल कीबोर्ड, वॉइस टाइपिंग, कृति देव से यूनिकोड कन्वर्टर, चेक के लिए रुपये शब्दों में और हिन्दी पत्र लेखन।"
      : PAGE_DESC,
    path: withLocalePrefix("/bhashaverse", locale),
    locale,
    alternates: buildHreflangAlternates("/bhashaverse"),
    keywords: [
      "BhashaVerse",
      "english to hindi typing",
      "hindi voice typing",
      "kruti dev to unicode",
      "hindi word counter",
      "rupees in words hindi",
      "hindi application writer",
    ],
  });
}

export default async function BhashaVersePage() {
  const locale = await getRequestLocale();
  const isHi = locale === "hi";
  const collectionJsonLd = toolHubCollectionJsonLd({
    name: "BhashaVerse — Indian Language & Hindi Utilities",
    description: PAGE_DESC,
    url: `${SITE.url}${withLocalePrefix("/bhashaverse", locale)}`,
    inLanguage: isHi ? "hi-IN" : "en-IN",
    items: [
      { name: "English to Hindi Translator", url: `${SITE.url}/tools/english-hindi-translator` },
      ...Object.entries(textverseTools).map(([slug, tool]) => ({
        name: tool.title,
        url: `${SITE.url}${TEXTVERSE_PATH}/${slug}`,
      })),
    ],
  });
  const seoFaqs = HUB_SEO_GUIDES.bhashaverse.faqs ?? [];
  const faqLd = seoFaqs.length
    ? toolGuideFaqJsonLd(seoFaqs, `${SITE.url}${withLocalePrefix("/bhashaverse", locale)}`)
    : null;
  const hubJsonLd = [...collectionJsonLd, ...(faqLd ? [faqLd] : [])];

  return (
    <div className="container max-w-6xl space-y-10 py-8 md:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(hubJsonLd) }}
      />
      <PageBack href={withLocalePrefix("/tools", locale)} label={isHi ? "सभी टूल्स" : "All Tools"} />

      <header className="tool-workspace-hero rounded-3xl border border-border/80 bg-card p-5 sm:p-8 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="gap-1">
            <Languages className="h-3.5 w-3.5 text-primary" />
            {isHi ? "हिन्दी और भारतीय भाषाएं" : "Hindi & Indian Languages"}
          </Badge>
          <Badge variant="outline">{isHi ? "ब्राउज़र-प्रथम प्रोसेसिंग" : "Local Browser Processing"}</Badge>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
          BhashaVerse — {isHi ? "हिन्दी टाइपिंग, अनुवाद और लेखन स्टूडियो" : "Indian Language & Hindi Utility Studio"}
        </h1>
        <p className="max-w-3xl text-muted-foreground">
          {isHi
            ? "अंग्रेज़ी से हिन्दी टाइपिंग, देवनागरी वर्चुअल कीबोर्ड, वॉइस टाइपिंग, कृति देव ↔ मंगल यूनिकोड कन्वर्टर, शब्द गणना और हिन्दी आवेदन-पत्र लेखन एक ही स्थान पर।"
            : "Type Hindi phonetically from English, use an on-screen Devanagari keyboard, dictate by voice, convert Kruti Dev ↔ Unicode, count Devanagari graphemes, write cheques in words, and draft Hindi letters."}
        </p>
        <ToolWorkspaceActions path="/bhashaverse" />
      </header>
      <ToolVisitorCount name="BhashaVerse" path="/bhashaverse" />
      <ToolSearchPerformance path={withLocalePrefix("/bhashaverse", locale)} />

      <BhashaVerseWorkbench />

      <section className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight">Related Writing &amp; Translation Routes</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Link href={withLocalePrefix("/tools/english-hindi-translator", locale)} className="group block">
            <Card className="h-full transition-colors group-hover:border-primary">
              <CardHeader>
                <CardTitle className="flex items-center justify-between text-base group-hover:text-primary">
                  <span>English ↔ Hindi Translator</span>
                  <ArrowRight className="h-4 w-4 text-primary" />
                </CardTitle>
                <CardDescription>Translate sentences between English and Hindi online.</CardDescription>
              </CardHeader>
            </Card>
          </Link>
          {Object.entries(textverseTools).map(([slug, tool]) => (
            <Link key={slug} href={withLocalePrefix(`${TEXTVERSE_PATH}/${slug}`, locale)} className="group block">
              <Card className="h-full transition-colors group-hover:border-primary">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between text-base group-hover:text-primary">
                    <span>{tool.title}</span>
                    <ArrowRight className="h-4 w-4 text-primary" />
                  </CardTitle>
                  <CardDescription className="line-clamp-2">{tool.description}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <ToolSeoContent
        guide={HUB_SEO_GUIDES.bhashaverse}
        hrefFor={(p) => withLocalePrefix(p, locale)}
      />
      <VerseHubContinue current="/bhashaverse" />
    </div>
  );
}
