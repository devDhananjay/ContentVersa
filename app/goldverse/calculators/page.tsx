import { VerseHubPage } from "@/components/tools/verse-hub-page";
import { buildMetadata } from "@/lib/seo";
import { allGoldToolsMeta, GOLD_TOOLS_PATH } from "@/lib/tools/gold-tools";

export const metadata = buildMetadata({
  title: "GoldVerse Jewellery Calculators | Making Charges, Purity, Tola & Loan",
  description: "Calculate gold jewellery bills with making charges & 3% GST, 24K/22K/18K purity conversion, gram to tola & bangle/ring sizing.",
  path: GOLD_TOOLS_PATH,
  keywords: ["gold jewellery price calculator", "making charges calculator", "gram to tola", "gold purity calculator"],
});

export default function GoldCalculatorsHubPage() {
  return (
    <VerseHubPage
      title="GoldVerse Jewellery Calculators"
      description="Estimate jewellery bills, making charges, 3% GST, karat purity, old gold exchange value and Indian weight/size conversions."
      basePath={GOLD_TOOLS_PATH}
      tools={allGoldToolsMeta}
      extraLinks={[
        { title: "BIS HUID Verification", path: "/huid-verification", description: "Check BIS hallmark HUID guidance" },
        { title: "Silver Rate Checker", path: "/tools/silver-rate", description: "Check India silver rate tool" },
        { title: "Gold Price Digest Alerts", path: "/tools/alerts?topic=gold_price_alerts", description: "Optional gold and silver rate reminders" },
      ]}
    />
  );
}
