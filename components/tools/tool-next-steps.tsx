import { ArrowRight, Compass } from "lucide-react";
import Link from "next/link";
import { toolDirectoryHref } from "@/lib/data/sitemap-urls";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { getUnifiedToolCatalog } from "@/lib/tools/catalog";
import { getDisabledToolPaths, getToolFlags } from "@/lib/tools/feature-flags";
import {
  PremiumSuggestionHeader,
  premiumArrow,
  premiumCard,
  premiumIcon,
  premiumPanel,
} from "@/components/blog/premium-suggestion-panel";
import { ToolRelatedIcon } from "./tool-related-links";

const workflows = [
  ["/jobs/tools/typing-speed-test", "/tools/education/study-exam-planner", "/tools/lifestyle/clock-timer-timezone", "/examverse"],
  ["/tools/docverse/compress-image-20kb", "/tools/docverse/exam-documents", "/tools/docverse/resize-signature", "/tools/docverse/document-validator"],
  ["/tools/images-to-pdf", "/tools/merge-pdf", "/tools/compress-pdf", "/tools/docverse/document-validator"],
  ["/tools/split-pdf", "/tools/docverse/organize-pdf", "/tools/merge-pdf", "/tools/compress-pdf"],
  ["/tools/docverse/scan-to-pdf", "/tools/docverse/pdf-text-extract", "/tools/docverse/compare-pdfs", "/tools/compress-pdf"],
  ["/tools/business/marketplace-seller-profit", "/tools/business/marketplace-seller-payout", "/tools/business/sku-listing-helper", "/tools/business/invoice-generator"],
  ["/tools/business/hsn-sac-finder", "/tools/gst-calculator", "/tools/business/invoice-generator", "/tools/business/upi-qr-generator"],
  ["/tools/emi-calculator", "/tools/finance/loan-amortization", "/tools/finance/loan-prepayment", "/tools/finance/rent-vs-buy"],
  ["/tools/take-home-calculator", "/tools/salary-tax-calculator", "/tools/finance/ctc-salary-breakup", "/jobs/tools/salary-comparison"],
  ["/tools/education/attendance-calculator", "/tools/education/study-exam-planner", "/tools/education/percentage-grade-marks", "/jobs/tools/typing-speed-test"],
  ["/tools/english-hindi-translator", "/tools/text/voice-to-text", "/tools/text/text-cleanup", "/tools/text/letter-application-maker"],
  ["/tools/rto-finder", "/tools/vehicle-plate-decoder", "/travelverse"],
  ["/tools/india/indian-number-words", "/tools/text/letter-application-maker", "/tools/text"],
  ["/tools/weather", "/tools/india/sunrise-sunset-aqi", "/tools/nearby-places", "/tools/fuel-price"],
  ["/tools/train-running-status", "/tools/pnr-status", "/tools/nearby-hotels", "/tools/weather"],
  ["/goldverse/calculators/jewellery-price-bill", "/goldverse/calculators/compare-jeweller-quotes", "/huid-verification", "/tools/silver-rate"],
];

const catalog = getUnifiedToolCatalog();
const byPath = new Map(catalog.map((entry) => [entry.path, entry]));

export async function ToolNextSteps({ path }: { path: string }) {
  const current = byPath.get(path);
  if (!current) return null;
  const [locale, flags] = await Promise.all([getRequestLocale(), getToolFlags()]);
  const hi = locale === "hi";
  const disabled = new Set(getDisabledToolPaths(flags, catalog));
  const guidePath = /^\/tools\/docverse\/compress-image-\d+kb$/.test(path)
    ? "/tools/docverse/compress-image-20kb"
    : path;
  const preferred = workflows.filter((items) => items.includes(guidePath)).flat();
  const nearby = catalog
    .filter((entry) => !entry.id.startsWith("hub-") && entry.category === current.category)
    .sort((a, b) => Number(b.verse === current.verse) - Number(a.verse === current.verse));
  const suggestions = [...new Set([...preferred, ...nearby.map((entry) => entry.path)])]
    .filter((candidate) => candidate !== path && !disabled.has(candidate))
    .flatMap((candidate) => {
      const entry = byPath.get(candidate);
      return entry ? [entry] : [];
    })
    .sort((a, b) => Number(a.authRequired) - Number(b.authRequired))
    .slice(0, 3);

  if (!suggestions.length) return null;
  const heading = hi ? "इसके बाद क्या करें" : "What to do next";
  return (
    <section className={premiumPanel} aria-labelledby="tool-next-steps">
      <PremiumSuggestionHeader
        title={heading}
        icon={Compass}
        hi={hi}
        eyebrow={hi ? "अगला कदम" : "Next workflow"}
      />
      <ul className="grid gap-3 p-4 sm:grid-cols-3 sm:p-6">
        {suggestions.map((tool) => (
          <li key={tool.path} className="min-w-0">
            <Link
              href={toolDirectoryHref(tool.path, locale)}
              prefetch={false}
              className={`${premiumCard} min-h-[5.25rem]`}
            >
              <span className={premiumIcon} aria-hidden="true">
                <ToolRelatedIcon href={tool.path} className="size-[18px]" />
              </span>
              <span className="min-w-0 flex-1 text-sm font-semibold leading-snug text-foreground [overflow-wrap:anywhere]">
                {(hi && tool.hindiAliases?.[0]) || tool.shortName}
                {tool.authRequired && (
                  <span className="mt-1 block text-xs font-normal text-muted-foreground">
                    {hi ? "लॉगिन ज़रूरी" : "Sign-in required"}
                  </span>
                )}
              </span>
              <ArrowRight className={premiumArrow} aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
