import { VerseHubPage } from "@/components/tools/verse-hub-page";
import { buildMetadata } from "@/lib/seo";
import { allLifestyleToolsMeta, LIFESTYLE_TOOLS_PATH } from "@/lib/tools/lifestyle-tools";

export const metadata = buildMetadata({
  title: "Daily Utility & Lifestyle Tools | BMI, Converters, Clock & Bill Split",
  description: "Free daily utilities: BMI/BMR/calorie estimator, steps to km, cooking & unit converters, bill split, appliance cost, stopwatch and world clock.",
  path: LIFESTYLE_TOOLS_PATH,
  keywords: ["BMI calculator", "unit converter", "cooking converter", "bill split calculator", "stopwatch"],
});

export default function LifestyleHubPage() {
  return (
    <VerseHubPage
      title="Daily Utility & Lifestyle Tools"
      description="Evergreen health estimates, measurement and cooking converters, bill splitting, appliance electricity cost and timers."
      basePath={LIFESTYLE_TOOLS_PATH}
      tools={allLifestyleToolsMeta}
      extraLinks={[
        { title: "Currency Converter", path: "/tools/currency-converter", description: "Convert INR and global currencies" },
        { title: "Weather Checker", path: "/tools/weather", description: "City weather forecast" },
      ]}
    />
  );
}
