import { ToolWorkspaceActions } from "@/components/tools/tool-workspace-actions";
import type { Metadata } from "next";
import { ToolSearchPerformance } from "@/components/tools/tool-search-performance";
import { ToolVisitorCount } from "@/components/tools/tool-visitor-count";
import Link from "next/link";
import { ArrowRight, Store } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageBack } from "@/components/site/page-back";
import { VerseHubContinue } from "@/components/seo/verse-hub-continue";
import { BusinessVerseDukaan } from "@/components/business/businessverse-dukaan";
import { buildMetadata, SITE, toolHubCollectionJsonLd } from "@/lib/seo";
import { buildHreflangAlternates } from "@/lib/i18n/hreflang";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { withLocalePrefix } from "@/lib/i18n/config";
import { allBusinessToolsMeta, BUSINESS_TOOLS_PATH } from "@/lib/tools/business-tools";
import { ToolSeoContent, toolGuideFaqJsonLd } from "@/components/seo/tool-seo-content";
import { HUB_SEO_GUIDES } from "@/lib/tools/hub-seo-content";

export const dynamic = "force-dynamic";

const PAGE_DESC =
  "BusinessVerse by ContentVerse — GST invoice generator, UPI QR code with amount, Udhaar Khata, cash denomination counter, shop poster & price list, Digital Dukaan P&L, and MSME calculators.";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const isHi = locale === "hi";
  return buildMetadata({
    title: isHi
      ? "BusinessVerse — GST बिल, UPI QR, उधार खाता, डिजिटल दुकान और बिज़नेस कैलकुलेटर"
      : "BusinessVerse — GST Invoice, UPI QR, Digital Dukaan, Khata & MSME Tools",
    description: isHi
      ? "मुफ़्त GST/Non-GST बिल, प्रोफॉर्मा इनवॉइस, राशि के साथ UPI QR कोड, नकद नोट गणना, उधार खाता और दैनिक बिक्री-खर्च रिपोर्ट।"
      : PAGE_DESC,
    path: withLocalePrefix("/businessverse", locale),
    locale,
    alternates: buildHreflangAlternates("/businessverse"),
    keywords: [
      "BusinessVerse",
      "gst invoice generator india",
      "upi qr code generator with amount",
      "udhaar khata online",
      "cash denomination calculator india",
      "reverse gst calculator",
    ],
  });
}

export default async function BusinessVersePage() {
  const locale = await getRequestLocale();
  const isHi = locale === "hi";
  const hubJsonLd = toolHubCollectionJsonLd({
    name: "BusinessVerse — MSME, Freelancer & Shopkeeper Platform",
    description: PAGE_DESC,
    url: `${SITE.url}${withLocalePrefix("/businessverse", locale)}`,
    inLanguage: isHi ? "hi-IN" : "en-IN",
    items: allBusinessToolsMeta.map((t) => ({
      name: t.title,
      url: `${SITE.url}${BUSINESS_TOOLS_PATH}/${t.slug}`,
    })),
  });
  const seoFaqs = HUB_SEO_GUIDES.businessverse.faqs ?? [];
  const faqLd = seoFaqs.length
    ? toolGuideFaqJsonLd(seoFaqs, `${SITE.url}${withLocalePrefix("/businessverse", locale)}`)
    : null;
  const jsonLd = [...hubJsonLd, ...(faqLd ? [faqLd] : [])];

  return (
    <div className="container max-w-6xl space-y-10 py-8 md:py-10">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <PageBack href={withLocalePrefix("/tools", locale)} label={isHi ? "सभी टूल्स" : "All Tools"} />

      <header className="tool-workspace-hero rounded-3xl border border-border/80 bg-card p-5 sm:p-8 space-y-3">
        <div className="flex flex-wrap items-center gap-2">
          <Badge variant="secondary" className="gap-1">
            <Store className="h-3.5 w-3.5 text-primary" />
            {isHi ? "व्यापार, MSME और फ्रीलांसर टूलकिट" : "MSME, Shopkeeper & Freelancer Suite"}
          </Badge>
          <Badge variant="outline">Guest-Friendly · Zero Mandatory Login</Badge>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
          BusinessVerse — {isHi ? "GST बिलिंग, डिजिटल दुकान और व्यापार कैलकुलेटर" : "GST Invoicing, Digital Dukaan & MSME Tools"}
        </h1>
        <p className="max-w-3xl text-muted-foreground">
          {isHi
            ? "दुकानदारों, MSME और फ्रीलांसरों के लिए GST/Non-GST इनवॉइस, UPI QR, उधार खाता, कैश नोट काउंटिंग, शॉप पोस्टर और मार्जिन कैलकुलेटर।"
            : "Manage daily shop sales, Udhaar Khata, cash denomination totals, price lists, UPI QR codes with amount, and launch full GST/Proforma/Quotation/PO/Challan documents."}
        </p>
        <ToolWorkspaceActions path="/businessverse" />
      </header>
      <section className="space-y-2 rounded-2xl border border-border/70 bg-card p-5">
        <h2 className="font-display text-xl font-bold">{isHi ? "मार्केटप्लेस पेआउट जाँचें" : "Check your marketplace payout"}</h2>
        <p className="text-sm text-muted-foreground">
          {isHi ? "सेटलमेंट CSV जाँचें, रिपोर्ट डाउनलोड करें और पायलट के लिए अनुरोध भेजें।" : "Review a settlement CSV, export the audit and request a quote for an assisted review."}
        </p>
        <div className="flex flex-wrap gap-x-5">
          <Link href={withLocalePrefix("/tools/business/marketplace-seller-payout", locale)} className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-primary hover:underline">
            {isHi ? "पेआउट टूल खोलें" : "Open Seller Payout Check"} <ArrowRight aria-hidden="true" className="size-4" />
          </Link>
          <Link href={`${withLocalePrefix("/tools/business/marketplace-seller-payout", locale)}#seller-pilot`} prefetch={false} className="inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline">
            {isHi ? "पायलट के लिए अनुरोध भेजें" : "Request an assisted audit"}
          </Link>
          <Link href="/guides/money/reconcile-marketplace-settlement-csv" lang="en" prefetch={false} className="inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline">
            Read the settlement guide
          </Link>
        </div>
      </section>
      <ToolVisitorCount name="BusinessVerse" path="/businessverse" />
      <ToolSearchPerformance path={withLocalePrefix("/businessverse", locale)} />

      <BusinessVerseDukaan />

      <section className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight">All BusinessVerse Calculators &amp; Document Makers</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {allBusinessToolsMeta.map((t) => (
            <Link key={t.slug} href={withLocalePrefix(`${BUSINESS_TOOLS_PATH}/${t.slug}`, locale)} className="group block">
              <Card className="h-full transition-colors group-hover:border-primary">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between text-base group-hover:text-primary">
                    <span>{t.title}</span>
                    <ArrowRight className="h-4 w-4 text-primary" />
                  </CardTitle>
                  <CardDescription className="line-clamp-2">{t.description}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <ToolSeoContent
        guide={HUB_SEO_GUIDES.businessverse}
        hrefFor={(p) => withLocalePrefix(p, locale)}
      />
      <VerseHubContinue current="/businessverse" />
    </div>
  );
}
