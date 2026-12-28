import { ToolWorkspaceHeader } from "@/components/tools/tool-workspace-header";
import { MapPin } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { NearbyPlacesTool } from "@/components/tools/nearby-places-tool";
import {
  LOCATION_CATEGORIES,
  LOCATION_CITIES,
  PLACE_CATEGORY_META,
  getCityBySlug,
  type PlaceCategory,
} from "@/lib/tools/places";
import { buildMetadata } from "@/lib/seo";
import { HubJsonLd } from "@/components/seo/hub-json-ld";
import { hubBreadcrumbJsonLd, hubFaqJsonLd } from "@/lib/seo/hub-seo";
import { TOOLS_HUB_PATH } from "@/lib/tools/registry";
import { BandAd } from "@/components/ads/band-ad";
import { HubAdSense } from "@/components/ads/hub-adsense";
import { InlineDisplayAd } from "@/components/ads/inline-display-ad";
import { MultiplexAd } from "@/components/ads/multiplex-ad";
import { ToolGuideLayout } from "@/components/tools/tool-guide-layout";
import { getAdDensity } from "@/lib/ads/density";
import { PageBack } from "@/components/site/page-back";

type Props = { params: Promise<{ city: string; category: string }> };

const visitChecks: Record<Exclude<PlaceCategory, "places">, string> = {
  hospitals: "Call ahead to confirm that the department you need is open. Check where patients should enter and whether the hospital offers the service you need.",
  hotels: "Check whether the rate includes taxes and compare cancellation deadlines. Confirm check-in hours if your train or flight arrives late.",
  restaurants: "Call to check kitchen closing time, table availability and whether the restaurant can accommodate any dietary restrictions.",
  schools: "Verify the campus address and office hours before visiting. Ask the school which grades it offers and when admissions enquiries are accepted.",
  atms: "Check whether the ATM is inside a branch or has a separate entrance. Listed hours do not confirm that the machine has cash.",
};

export function generateStaticParams() {
  return LOCATION_CITIES.flatMap((city) =>
    LOCATION_CATEGORIES.map((category) => ({
      city: city.slug,
      category,
    }))
  );
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { city, category } = await params;
  const cityDef = getCityBySlug(city);
  const cat = LOCATION_CATEGORIES.find((item) => item === category);
  if (!cityDef || !cat) {
    return {};
  }
  const label = PLACE_CATEGORY_META[cat].label;
  const title = `Nearby ${label} in ${cityDef.name} India`;
  return buildMetadata({
    title,
    description: `Find ${label.toLowerCase()} near ${cityDef.name}, India. Free nearby search with ratings, open status, local checklist and map links.`,
    path: `${TOOLS_HUB_PATH}/locations/${city}/${category}`,
    keywords: [
      `${label.toLowerCase()} near ${cityDef.name}`,
      `nearby ${label.toLowerCase()} ${cityDef.name}`,
      `${cityDef.name} ${category}`,
    ],
  });
}

export default async function LocationPlacesPage({ params }: Props) {
  const { city, category } = await params;
  const cityDef = getCityBySlug(city);
  const cat = LOCATION_CATEGORIES.find((item) => item === category);
  if (!cityDef || !cat) {
    notFound();
  }

  const label = PLACE_CATEGORY_META[cat].label;
  const pagePath = `${TOOLS_HUB_PATH}/locations/${city}/${category}`;
  const fullGuideAds = getAdDensity() !== "minimal";
  const faqs = [
    {
      question: `How do I find the best ${label.toLowerCase()} in ${cityDef.name}?`,
      answer: `Use the nearby finder above to search ${label.toLowerCase()} around ${cityDef.name}, compare ratings and distance, and open Google Maps directions in one click.`,
    },
    {
      question: `Can I use my current GPS location in ${cityDef.name}?`,
      answer: `Yes. Click the "Near me" button inside the finder to use your device location for hyper-local ${label.toLowerCase()} results around your neighbourhood.`,
    },
    {
      question: `Is this ${cityDef.name} ${label.toLowerCase()} directory free?`,
      answer: `Yes, ContentVerse India's nearby ${label.toLowerCase()} finder for ${cityDef.name} is completely free and requires no login.`,
    },
  ];

  return (
    <div className="container space-y-6 py-8 md:py-10">
      <HubJsonLd
        blocks={[
          hubFaqJsonLd(faqs),
          hubBreadcrumbJsonLd(`Nearby ${label} in ${cityDef.name}`, pagePath),
        ]}
      />
      <PageBack href={`${TOOLS_HUB_PATH}/nearby-${category}`} label={`${label} finder`} />
      <ToolWorkspaceHeader
        title={`Nearby ${label} in ${cityDef.name}`}
        description={`Search ${label.toLowerCase()} around ${cityDef.name} or use “Near me” for GPS-based results.`}
        category="India Tools · Locations"
        icon={<MapPin />}
        detail={(
          <p className="text-sm">
            <Link href={`${TOOLS_HUB_PATH}/nearby-${category}`} className="text-primary hover:underline">
              Open full {label} finder
            </Link>
            {" · "}
            <Link href={TOOLS_HUB_PATH} className="text-primary hover:underline">
              All tools
            </Link>
          </p>
        )}
      />
      <NearbyPlacesTool defaultCategory={cat} defaultCity={cityDef.name} autoSearch />

      <BandAd slotKey="horizontal" placement="locations-after-finder" />

      <ToolGuideLayout rail={fullGuideAds}>
        <section className="max-w-3xl space-y-4 rounded-2xl border bg-card p-5 text-sm text-muted-foreground sm:p-6">
          <h2 className="font-display text-lg font-bold text-foreground">
            Guide: Finding {label} in {cityDef.name}
          </h2>
          <p className="leading-relaxed">
            Whether you are visiting {cityDef.name} or looking for a trusted option in your neighbourhood, checking recent ratings, opening hours, and exact map pins saves time. Use the interactive finder above to filter {label.toLowerCase()} around {cityDef.name} and jump straight to turn-by-turn directions.
          </p>
        </section>
        {fullGuideAds && <InlineDisplayAd placement="locations-between-guide-and-faq" />}
        <section className="max-w-3xl rounded-2xl border bg-card p-5 text-sm text-muted-foreground sm:p-6">
          <div className="space-y-2 border-t pt-4">
            <h3 className="font-semibold text-foreground">Frequently Asked Questions</h3>
            <dl className="space-y-3">
              {faqs.map((faq) => (
                <div key={faq.question}>
                  <dt className="font-medium text-foreground">{faq.question}</dt>
                  <dd className="mt-1">{faq.answer}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </ToolGuideLayout>

      <HubAdSense />
      <section className="max-w-3xl space-y-2 text-sm text-muted-foreground">
        <h2 className="font-semibold text-foreground">What to check before visiting</h2>
        <p className="leading-relaxed">{visitChecks[cat]}</p>
      </section>

      {fullGuideAds && <BandAd compact className="xl:hidden" placement="locations-mobile-after-faq" />}

      <section className="max-w-3xl text-sm text-muted-foreground">
        <p className="font-medium text-foreground">More cities</p>
        <ul className="mt-2 flex flex-wrap gap-2">
          {LOCATION_CITIES.filter((c) => c.slug !== city).map((c) => (
            <li key={c.slug}>
              <Link
                href={`${TOOLS_HUB_PATH}/locations/${c.slug}/${category}`}
                className="text-primary hover:underline"
              >
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {fullGuideAds && <MultiplexAd />}
    </div>
  );
}
