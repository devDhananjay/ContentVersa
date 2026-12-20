import { ToolWorkspaceActions } from "@/components/tools/tool-workspace-actions";
import type { Metadata } from "next";
import { ToolSearchPerformance } from "@/components/tools/tool-search-performance";
import { ToolVisitorCount } from "@/components/tools/tool-visitor-count";
import Link from "next/link";
import { ArrowRight, Compass } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { PageBack } from "@/components/site/page-back";
import { VerseHubContinue } from "@/components/seo/verse-hub-continue";
import { TravelVerseWorkbench } from "@/components/travelverse/travelverse-workbench";
import { buildMetadata, SITE, toolHubCollectionJsonLd } from "@/lib/seo";
import { buildHreflangAlternates } from "@/lib/i18n/hreflang";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { withLocalePrefix } from "@/lib/i18n/config";
import { ToolSeoContent, toolGuideFaqJsonLd } from "@/components/seo/tool-seo-content";
import { HUB_SEO_GUIDES } from "@/lib/tools/hub-seo-content";

export const dynamic = "force-dynamic";

const PAGE_DESC =
  "TravelVerse by ContentVerse — Road trip fuel & EV cost calculator, trip expense splitter, Indian railway station codes & coach layouts, metro fare estimator, vehicle running cost & RTO tools.";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getRequestLocale();
  const isHi = locale === "hi";
  return buildMetadata({
    title: isHi
      ? "TravelVerse — रोड ट्रिप ईंधन खर्च, रेलवे स्टेशन कोड, मेट्रो किराया और RTO टूल्स"
      : "TravelVerse — Road Trip Fuel/EV Cost, Railway Codes, Metro Fare & RTO Tools",
    description: isHi
      ? "पेट्रोल-डीजल-EV यात्रा खर्च, टोल अनुमान, रेलवे स्टेशन कोड, कोच लेआउट, मेट्रो किराया, वाहन उम्र और आधिकारिक चालान पोर्टल लिंक।"
      : PAGE_DESC,
    path: withLocalePrefix("/travelverse", locale),
    locale,
    alternates: buildHreflangAlternates("/travelverse"),
    keywords: [
      "TravelVerse",
      "road trip fuel cost calculator india",
      "railway station code finder",
      "metro fare estimator india",
      "rto code finder",
      "vehicle age calculator",
    ],
  });
}

export default async function TravelVersePage() {
  const locale = await getRequestLocale();
  const isHi = locale === "hi";
  const hubJsonLd = toolHubCollectionJsonLd({
    name: "TravelVerse — Indian Travel & Transport Utilities",
    description: PAGE_DESC,
    url: `${SITE.url}${withLocalePrefix("/travelverse", locale)}`,
    inLanguage: isHi ? "hi-IN" : "en-IN",
    items: [
      { name: "PNR Status & Official Rail Links", url: `${SITE.url}/tools/pnr-status` },
      { name: "RTO Code Finder", url: `${SITE.url}/tools/rto-finder` },
      { name: "Fuel Price Today", url: `${SITE.url}/tools/fuel-price` },
    ],
  });
  const seoFaqs = HUB_SEO_GUIDES.travelverse.faqs ?? [];
  const faqLd = seoFaqs.length
    ? toolGuideFaqJsonLd(seoFaqs, `${SITE.url}${withLocalePrefix("/travelverse", locale)}`)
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
            <Compass className="h-3.5 w-3.5 text-primary" />
            {isHi ? "भारतीय यात्रा और परिवहन टूल्स" : "Indian Travel & Transport Utilities"}
          </Badge>
          <Badge variant="outline">Zero Fabricated Live Rail/Toll Data</Badge>
        </div>
        <h1 className="text-3xl font-extrabold tracking-tight md:text-4xl">
          TravelVerse — {isHi ? "यात्रा बजट, रेलवे, मेट्रो और वाहन टूल्स" : "Road Trip, Railway Reference, Metro & Vehicle Tools"}
        </h1>
        <p className="max-w-3xl text-muted-foreground">
          {isHi
            ? "रोड ट्रिप पेट्रोल/डीजल/EV खर्च, टोल अनुमान, रेलवे स्टेशन कोड, मेट्रो किराया, वाहन उम्र और आधिकारिक चालान व NTES/IRCTC लिंक एक जगह देखें।"
            : "Plan road trips, compare petrol vs diesel vs EV running costs, search Indian railway station codes and coach layouts, estimate metro fares, and access official RTO/Challan/IRCTC portals."}
        </p>
        <ToolWorkspaceActions path="/travelverse" />
      </header>
      <ToolVisitorCount name="TravelVerse" path="/travelverse" />
      <ToolSearchPerformance path={withLocalePrefix("/travelverse", locale)} />

      <TravelVerseWorkbench />

      <section className="space-y-4">
        <h2 className="text-xl font-bold tracking-tight">Existing Travel &amp; Civic Lookup Tools</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { title: "Fuel Price Today", href: "/tools/fuel-price", desc: "City-wise Petrol & Diesel rates." },
            { title: "RTO Office Finder", href: "/tools/rto-finder", desc: "Search 1,200+ Indian RTO codes." },
            { title: "Weather & Sunrise/AQI", href: "/tools/india/sunrise-sunset-aqi", desc: "Solar timings & city Air Quality." },
            { title: "Nearby Places Finder", href: "/tools/nearby-places", desc: "Hotels, hospitals, ATMs & schools." },
          ].map((c) => (
            <Link key={c.href} href={withLocalePrefix(c.href, locale)} className="group block">
              <Card className="h-full transition-colors group-hover:border-primary">
                <CardHeader>
                  <CardTitle className="flex items-center justify-between text-base group-hover:text-primary">
                    <span>{c.title}</span>
                    <ArrowRight className="h-4 w-4 text-primary" />
                  </CardTitle>
                  <CardDescription>{c.desc}</CardDescription>
                </CardHeader>
              </Card>
            </Link>
          ))}
        </div>
      </section>

      <ToolSeoContent
        guide={HUB_SEO_GUIDES.travelverse}
        hrefFor={(p) => withLocalePrefix(p, locale)}
      />
      <VerseHubContinue current="/travelverse" />
    </div>
  );
}
