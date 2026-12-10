import { VerseHubPage } from "@/components/tools/verse-hub-page";
import { buildMetadata } from "@/lib/seo";
import { allIndiaToolsMeta, existingIndiaLinks, INDIA_TOOLS_PATH } from "@/lib/tools/india-tools";

export const metadata = buildMetadata({
  title: "IndiaVerse | Land Area, Number to Words, Electricity & Citizen Guides",
  description: "India-specific utility tools: Bigha to Acre converter, Indian currency to words, working days, electricity/LPG cost, mileage calculator and official .gov.in portal links.",
  path: INDIA_TOOLS_PATH,
  keywords: ["IndiaVerse", "bigha to acre", "number to words Indian", "electricity bill calculator India"],
});

export default function IndiaHubPage() {
  return (
    <VerseHubPage
      title="IndiaVerse — India-Specific Utilities"
      description="State-wise land unit converters, Indian numbering to words, utility bill estimators, working days and verified government service portal guides."
      basePath={INDIA_TOOLS_PATH}
      tools={allIndiaToolsMeta}
      extraLinks={existingIndiaLinks}
    />
  );
}
