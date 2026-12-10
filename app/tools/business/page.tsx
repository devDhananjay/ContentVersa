import { VerseHubPage } from "@/components/tools/verse-hub-page";
import { buildMetadata } from "@/lib/seo";
import { allBusinessToolsMeta, BUSINESS_TOOLS_PATH, existingBusinessLinks } from "@/lib/tools/business-tools";

export const metadata = buildMetadata({
  title: "BizVerse | Business, GST Invoice & E-Commerce Seller Tools",
  description: "Free MSME and seller utilities: GST invoice generator, Amazon/Flipkart/Meesho/Shopify profit calculators, UPI QR, HSN/SAC finder, ROAS/ACOS, break-even and SKU tools.",
  path: BUSINESS_TOOLS_PATH,
  keywords: ["BizVerse", "GST invoice generator", "Amazon seller profit calculator", "Flipkart profit calculator", "UPI QR generator"],
});

export default function BusinessHubPage() {
  return (
    <VerseHubPage
      title="BizVerse — Business & E-Commerce Seller Tools"
      description="Profitability calculators, e-commerce marketplace payout tools, GST invoice/quotation PDF makers, UPI QR and retail utilities."
      basePath={BUSINESS_TOOLS_PATH}
      tools={allBusinessToolsMeta}
      extraLinks={existingBusinessLinks}
    />
  );
}
