import type { Metadata } from "next";
import { ToolSearchPerformance } from "@/components/tools/tool-search-performance";
import { ToolVisitorCount } from "@/components/tools/tool-visitor-count";
import Link from "next/link";
import { FakeGoldChecklist } from "@/components/goldverse/fake-gold-checklist";
import { HallmarkGuide } from "@/components/goldverse/hallmark-guide";
import { HuidVerifyPanel } from "@/components/goldverse/huid-verify-panel";
import { GoldVerseToolsStrip } from "@/components/goldverse/goldverse-tools-strip";
import { withLocalePrefix } from "@/lib/i18n/config";
import { BandAd } from "@/components/ads/band-ad";
import { HubAdSense } from "@/components/ads/hub-adsense";
import { VidyoraPartnerSection } from "@/components/partners/vidyora-partner-ad";
import { HubEditorialIntro } from "@/components/seo/hub-editorial-intro";
import { HubJsonLd } from "@/components/seo/hub-json-ld";
import { RelatedHubs } from "@/components/seo/related-hubs";
import { GOLDVERSE_HUB_SEO, hubSeoJsonLdBlocks } from "@/lib/seo/hub-seo";
import { HUID_SEO_KEYWORDS, HUID_VERIFICATION_PATH } from "@/lib/goldverse/huid-seo";
import { buildLocaleHubMetadata } from "@/lib/i18n/locale-metadata";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { getDictionary, t } from "@/lib/i18n/get-dictionary";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildLocaleHubMetadata({
    path: "/goldverse",
    titleKey: "seo.goldverseTitle",
    titleEn: "GoldVerse — HUID Verification, Gold Price & BIS Hallmark India",
    titleHi: "GoldVerse — HUID Verification, Gold Price & BIS Hallmark India",
    descriptionKey: "seo.goldverseDesc",
    descriptionEn:
      "Verify BIS HUID on gold jewellery online, check gold rate context for India, spot fake gold risks and learn BIS hallmark rules on ContentVerse India GoldVerse.",
    descriptionHi:
      "Verify BIS HUID on gold jewellery online, check gold rate context for India, spot fake gold risks and learn BIS hallmark rules on ContentVerse India GoldVerse.",
    keywords: [
      "gold price today India",
      "gold rate today",
      "22k gold rate",
      "24k gold price",
      "BIS hallmark India",
      "HUID verification",
      "verify HUID online",
      "hallmark unique ID",
      "fake gold checklist",
      "gold jewellery India",
      "BIS HUID check",
      "GoldVerse",
      ...HUID_SEO_KEYWORDS.slice(0, 4),
    ],
    image:
      "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1600",
  });
}

export default async function GoldVersePage() {
  const locale = await getRequestLocale();
  const dict = getDictionary(locale);

  return (
    <div className="space-y-10">
      <HubJsonLd blocks={hubSeoJsonLdBlocks(GOLDVERSE_HUB_SEO)} />
      <HubEditorialIntro title={t(dict, "hubs.goldEditorialTitle")}>
        <p>{t(dict, "hubs.goldEditorialBody")}</p>
        <p>
          Use{" "}
          <Link href={HUID_VERIFICATION_PATH} className="font-medium text-amber-700 dark:text-amber-400 hover:underline">
            HUID verification online
          </Link>
          , read{" "}
          <Link href="/guides/money/huid-hallmark-gold-buying-india" className="font-medium text-amber-700 dark:text-amber-400 hover:underline">
            gold buying & HUID checklist
          </Link>
          , or check{" "}
          <Link href="/tools/silver-rate" className="font-medium text-amber-700 dark:text-amber-400 hover:underline">
            silver rate
          </Link>
          {" and "}
          <Link href="/goldverse/calculators" className="font-medium text-amber-700 dark:text-amber-400 hover:underline">
            GoldVerse jewellery calculators
          </Link>
          . Sign in for <strong>3 free BIS HUID checks</strong> per account.
        </p>
      </HubEditorialIntro>
      <ToolVisitorCount name="GoldVerse" path="/goldverse" />
      <ToolSearchPerformance path={withLocalePrefix("/goldverse", locale)} />

      <HuidVerifyPanel />

      <section className="rounded-2xl border border-amber-500/25 bg-gradient-to-br from-amber-500/10 via-card to-card p-5 md:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="space-y-1">
            <p className="text-xs font-bold uppercase tracking-wider text-amber-700 dark:text-amber-400">
              {locale === "hi" ? "खरीदारी से पहले बिल जांचें" : "Before you pay at the shop"}
            </p>
            <h2 className="font-display text-xl font-bold">
              {locale === "hi"
                ? "ज्वेलरी बिल जांचें और 2 ज्वेलर कोट की तुलना करें"
                : "Check my jewellery bill & compare two jeweller quotes"}
            </h2>
            <p className="max-w-2xl text-sm text-muted-foreground">
              {locale === "hi"
                ? "वजन, शुद्धता, मेकिंग चार्ज और 3% GST डालकर पता करें कि दुकानदार का कोट सही है या नहीं, और तुलना लिंक सेव या शेयर करें।"
                : "Enter weight, purity, making charges and quoted total to spot hidden markups, compare two shops side by side, and save or share the result."}
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Link
              href={withLocalePrefix("/goldverse/calculators/jewellery-price-bill", locale)}
              className="inline-flex items-center rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-black hover:bg-amber-400"
            >
              {locale === "hi" ? "मेरा बिल जांचें" : "Check my jewellery bill"}
            </Link>
            <Link
              href={withLocalePrefix("/goldverse/calculators/compare-jeweller-quotes", locale)}
              className="inline-flex items-center rounded-lg border border-amber-600/40 dark:border-amber-500/40 px-4 py-2 text-sm font-semibold text-amber-800 dark:text-amber-200 hover:bg-amber-500/10"
            >
              {locale === "hi" ? "2 कोट तुलना करें" : "Compare two quotes"}
            </Link>
          </div>
        </div>
      </section>

      <div className="flex flex-wrap gap-x-6">
        <Link href="/guides/money/compare-jeweller-quotes-by-line-item" lang="en" prefetch={false} className="inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline">
          Read the jewellery quote checklist
        </Link>
        <Link href={`${withLocalePrefix("/advertise", locale)}?offer=jewellery#advertise-form`} prefetch={false} className="inline-flex min-h-11 items-center text-sm font-semibold text-primary hover:underline">
          {locale === "hi" ? "ज्वेलर पार्टनरशिप के लिए अनुरोध भेजें" : "Enquire about a jewellery partnership"}
        </Link>
      </div>

      <FakeGoldChecklist />

      <GoldVerseToolsStrip />

      {/* Direct partner creative — separate from Google AdSense slots below */}
      <VidyoraPartnerSection slotId="goldverse-mid" title="Vidyora jewellery partner" />

      <HallmarkGuide />
      {/* After educational hallmark guide — never beside HUID verify form */}
      <BandAd slotKey="horizontal" />
      <HubAdSense />
      <RelatedHubs current="goldverse" contained />
    </div>
  );
}
