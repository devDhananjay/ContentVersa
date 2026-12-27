import { ToolWorkspaceHeader } from "@/components/tools/tool-workspace-header";
import type { Metadata } from "next";
import { ToolSearchPerformance } from "@/components/tools/tool-search-performance";
import { ToolVisitorCount } from "@/components/tools/tool-visitor-count";
import { withLocalePrefix } from "@/lib/i18n/config";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { HuidVerificationGuide } from "@/components/goldverse/huid-verification-guide";
import { HuidVerifyPanel } from "@/components/goldverse/huid-verify-panel";
import { BandAd } from "@/components/ads/band-ad";
import { HubAdSense } from "@/components/ads/hub-adsense";
import { HuidVerificationJsonLd } from "@/components/seo/huid-verification-json-ld";
import { RelatedHubs } from "@/components/seo/related-hubs";
import { PageBack } from "@/components/site/page-back";
import { HUID_SEO_KEYWORDS, HUID_VERIFICATION_PATH } from "@/lib/goldverse/huid-seo";
import { buildLocaleHubMetadata } from "@/lib/i18n/locale-metadata";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { getDictionary, t } from "@/lib/i18n/get-dictionary";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  return buildLocaleHubMetadata({
    path: HUID_VERIFICATION_PATH,
    titleKey: "seo.huidTitle",
    titleEn: "HUID Verification Online — Verify BIS Gold Hallmark India",
    titleHi: "HUID Verification Online — Verify BIS Gold Hallmark India",
    bilingualIndex: false,
    descriptionKey: "seo.huidDesc",
    descriptionEn:
      "Free online HUID verification for gold jewellery in India. Check BIS Hallmark Unique ID — verify purity, jeweller, weight and marking date. 3 free checks per account.",
    descriptionHi:
      "Free online HUID verification for gold jewellery in India. Check BIS Hallmark Unique ID — verify purity, jeweller, weight and marking date. 3 free checks per account.",
    keywords: [...HUID_SEO_KEYWORDS],
    image:
      "https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=1600",
  });
}

export default async function HuidVerificationPage() {
  const locale = await getRequestLocale();
  const dict = getDictionary(locale);

  return (
    <div className="container space-y-10 py-8 md:py-10">
      <HuidVerificationJsonLd />

      <PageBack href="/" label={t(dict, "common.home")} />

      <ToolWorkspaceHeader
        title={t(dict, "hubs.huidTitle")}
        description={t(dict, "hubs.huidSub")}
        category="GoldVerse"
        icon={<ShieldCheck />}
        path={HUID_VERIFICATION_PATH}
        detail={
          <p>
            Part of{" "}
            <Link href={withLocalePrefix("/goldverse", locale)} className="text-foreground hover:underline">
              ContentVerse India GoldVerse
            </Link>
            — gold rates, hallmark guide and buyer tools. Also see{" "}
            <Link href={withLocalePrefix("/guides/money/huid-hallmark-gold-buying-india", locale)} className="text-foreground hover:underline">
              gold buying & HUID checklist
            </Link>
            .
          </p>
        }
      />
      <ToolVisitorCount name="HUID Verification" path="/huid-verification" />
      <ToolSearchPerformance path={HUID_VERIFICATION_PATH} />

      <HuidVerifyPanel signInNext={`${HUID_VERIFICATION_PATH}#huid-verify`} />

      <HuidVerificationGuide />

      <BandAd slotKey="horizontal" />
      <HubAdSense />
      <RelatedHubs current="goldverse" />
      <BandAd slotKey="inArticle" placement="huid-bottom" />
    </div>
  );
}
