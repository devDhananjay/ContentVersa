import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { toolDirectoryHref } from "@/lib/data/sitemap-urls";
import { getRequestLocale } from "@/lib/i18n/locale-server";
import { getUnifiedToolCatalog } from "@/lib/tools/catalog";
import { getDisabledToolPaths, getToolFlags } from "@/lib/tools/feature-flags";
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
  return (
    <section className="space-y-3" aria-labelledby="tool-next-steps">
      <h2 id="tool-next-steps" className="font-display text-xl font-semibold tracking-tight">
        {hi ? "इसके बाद क्या करें" : "What to do next"}
      </h2>
      <ul className="grid gap-2 sm:grid-cols-3">
        {suggestions.map((tool) => (
          <li key={tool.path} className="min-w-0">
            <Link href={toolDirectoryHref(tool.path, locale)} prefetch={false} className="group flex h-full items-start gap-3 rounded-2xl border border-border/80 bg-card p-3.5 transition-colors hover:border-foreground/30 hover:bg-muted/35 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
              <span className="grid size-9 shrink-0 place-items-center rounded-xl bg-muted text-foreground" aria-hidden="true"><ToolRelatedIcon href={tool.path} className="size-4" /></span>
              <span className="min-w-0 flex-1 text-sm font-semibold leading-snug [overflow-wrap:anywhere]">
                {(hi && tool.hindiAliases?.[0]) || tool.shortName}
                {tool.authRequired && <span className="mt-1 block text-xs font-normal text-muted-foreground">{hi ? "लॉगिन ज़रूरी" : "Sign-in required"}</span>}
              </span>
              <ArrowRight className="mt-2 size-4 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none" aria-hidden="true" />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
