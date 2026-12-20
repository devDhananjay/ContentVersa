/** Generate a per-tool audit from a bilingual catalog crawl and local fixtures. */
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { getUnifiedToolCatalog, searchToolCatalog, type ToolCatalogEntry } from "../../lib/tools/catalog";
import { businessCalcTools } from "../../lib/tools/business-tools";
import { educationCalcTools } from "../../lib/tools/education-tools";
import { financeTools } from "../../lib/tools/finance-tools";
import { goldCalcTools } from "../../lib/tools/gold-tools";
import { indiaCalcTools } from "../../lib/tools/india-tools";
import { jobCalcTools } from "../../lib/tools/job-tools";
import { lifestyleCalcTools } from "../../lib/tools/lifestyle-tools";
import { calculateEmi, calculateSip } from "../../lib/tools/emi-sip";
import { calculateFd, calculateGst, calculatePpf, calculateRd } from "../../lib/tools/deposit-calcs";
import { calculateTakeHome, estimateTermCover, projectEpf } from "../../lib/tools/money-calcs";
import { recommendToolsForTask } from "../../lib/tools/task-intent";
import { fallbackIndiaHolidays } from "../../lib/tools/india-holidays";
import { validateEpic } from "../../lib/tools/election";
import { compareIncomeTax } from "../../lib/tools/income-tax";
import { validateFssai } from "../../lib/tools/fssai";
import { searchRto, decodeVehiclePlate } from "../../lib/tools/rto-codes";
import { calculateAge } from "../../lib/tools/age";
import { validatePan } from "../../lib/tools/pan-gstin";
import { isValidPnr, isValidTrainNumber } from "../../lib/tools/railway";
import { compareLines, plainTextToHtml, textCounts, transformText } from "../../lib/tools/text-processing";
import { importInvoiceItems, INVOICE_CSV_TEMPLATE } from "../../lib/tools/invoice-csv";
import { buildAuditReportCsv, MARKETPLACE_DEFAULTS, reconcileSettlementCsv } from "../../lib/tools/seller-payout";
import type { CalcOutput, CalcToolDef } from "../../lib/tools/verse-types";

type Route = {
  path: string;
  status: number;
  finalPath?: string;
  canonical?: string;
  alternates?: string[];
  title?: boolean;
  description?: boolean;
  structuredData?: boolean;
  controls?: number;
  heading?: boolean;
  noIndex?: boolean;
  durationMs?: number;
};
type Evidence = { status: string; detail: string };
type Case = { priority: "P0" | "P1" | "P2" | "P3"; next: string; effort: string };

const [crawlPath, sitemapPath, browserPath, snapshotPath] = process.argv.slice(2);
assert.ok(crawlPath && sitemapPath, "Usage: tool-audit.ts <bilingual-crawl.json> <tools-sitemap.xml> [browser-results.json] [search-console-snapshot.json]");
const crawl: { results: Route[] } = JSON.parse(readFileSync(crawlPath, "utf8"));
const routes = new Map(crawl.results.map((route) => [route.path, route]));
const sitemap = new Set([...readFileSync(sitemapPath, "utf8").matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, url]) => new URL(url).pathname));
const browser: Record<string, Evidence> = browserPath ? JSON.parse(readFileSync(browserPath, "utf8")) : {};
type SearchSnapshot = {
  startDate: string;
  endDate: string;
  pages: Record<string, { clicks: number; impressions: number }>;
};
const snapshot: SearchSnapshot | undefined = snapshotPath ? JSON.parse(readFileSync(snapshotPath, "utf8")) : undefined;
const searchPerformance = new Map(Object.entries(snapshot?.pages ?? {}).flatMap(([address, stats]) => {
  const url = new URL(address);
  return url.origin === "https://contentverse.co.in" && !url.search && !url.hash ? [[url.pathname, stats] as const] : [];
}));
const catalog = getUnifiedToolCatalog();
assert.equal(new Set(catalog.map(({ path }) => path)).size, catalog.length);
assert.ok(catalog.every(({ path }) => routes.has(path) && routes.has(`/hi${path}`)), "The input must cover both locales for every catalog entry");

const families: Array<[string, string, CalcToolDef[]]> = [
  ["/tools/finance", "lib/tools/finance-tools.ts", financeTools],
  ["/tools/business", "lib/tools/business-tools.ts", businessCalcTools],
  ["/tools/education", "lib/tools/education-tools.ts", educationCalcTools],
  ["/tools/india", "lib/tools/india-tools.ts", indiaCalcTools],
  ["/jobs/tools", "lib/tools/job-tools.ts", jobCalcTools],
  ["/tools/lifestyle", "lib/tools/lifestyle-tools.ts", lifestyleCalcTools],
  ["/goldverse/calculators", "lib/tools/gold-tools.ts", goldCalcTools.filter(({ slug }) =>
    slug !== "compare-jeweller-quotes" && slug !== "jewellery-price-bill")],
];
const calculators = new Map<string, { tool: CalcToolDef; source: string }>(families.flatMap(([prefix, source, tools]) =>
  tools.map((tool) => [`${prefix}/${tool.slug}`, { tool, source }] as const),
));

function validResult(result: CalcOutput) {
  return !result.error && result.metrics.length > 0 &&
    !result.metrics.some(({ value }) => /\b(?:NaN|undefined|Infinity)\b|∞/.test(value)) &&
    !result.chart?.some(({ value }) => !Number.isFinite(value)) &&
    !result.schedule?.rows.some((row) => row.some((value) => typeof value === "number" && !Number.isFinite(value)));
}

function runCalculator(tool: CalcToolDef): Evidence {
  const values = Object.fromEntries(tool.fields.map(({ id, defaultValue }) => [id, defaultValue]));
  try {
    const result = tool.compute(values);
    if (!validResult(result)) return { status: "Default needs review", detail: result.error ?? "Default produced missing or non-finite results" };
    let tested = 0;
    const bad: string[] = [];
    for (const field of tool.fields) {
      if (field.type !== "number" && field.type !== "select") continue;
      const options = field.type === "select"
        ? (field.options ?? []).map(({ value }) => value).filter((value) => value !== field.defaultValue).slice(0, 3)
        : [...new Set([field.min, field.max, ""])].filter((value) => value !== undefined && value !== field.defaultValue);
      for (const value of options) {
        tested++;
        try {
          const candidate = tool.compute({ ...values, [field.id]: value! });
          if (!candidate.error && !validResult(candidate)) bad.push(`${field.id}=${JSON.stringify(value)}`);
        } catch {
          bad.push(`${field.id}=${JSON.stringify(value)} (throws)`);
        }
      }
    }
    if (bad.length) return { status: "Boundary needs review", detail: `${bad.join("; ")}. Default: ${result.metrics[0].value}` };
    return { status: "Engine smoke passed", detail: `Default: ${result.metrics[0].value}. ${tested} boundary/option cases returned a finite result or explicit error.` };
  } catch (error) {
    return { status: "Default needs review", detail: String(error) };
  }
}

const known: Record<string, () => void> = {
  "/tools/emi-calculator": () => {
    assert.deepEqual(calculateEmi({ principal: 200000, annualRate: 6, tenureMonths: 180 }), { emi: 1687.71, totalPayment: 303788.46, totalInterest: 103788.46 });
    assert.equal(calculateEmi({ principal: 12000, annualRate: 0, tenureMonths: 12 })?.emi, 1000);
  },
  "/tools/sip-calculator": () => assert.deepEqual(calculateSip({ monthlyInvestment: 500, annualReturn: 0, years: 2 }), { invested: 12000, estimatedReturns: 0, maturityValue: 12000 }),
  "/tools/fd-calculator": () => assert.equal(calculateFd({ principal: 1000, annualRate: 10, years: 2, compoundsPerYear: 1 })?.maturity, 1210),
  "/tools/rd-calculator": () => assert.equal(calculateRd({ monthlyDeposit: 1000, annualRate: 12, months: 2 })?.maturity, 2030.10),
  "/tools/ppf-calculator": () => assert.equal(calculatePpf({ yearlyDeposit: 1000, annualRate: 10, years: 2 })?.maturity, 2310),
  "/tools/gst-calculator": () => assert.deepEqual(calculateGst({ amount: 118, ratePercent: 18, mode: "inclusive" }), { base: 100, gst: 18, total: 118, cgst: 9, sgst: 9 }),
  "/tools/take-home-calculator": () => assert.equal(calculateTakeHome({ basicPay: 10000, daPercent: 50, hraPercent: 10, pfPercent: 10, otherAllowances: 0, otherDeductions: 0, tds: 0 })?.net, 14500),
  "/tools/epf-calculator": () => assert.equal(projectEpf({ currentBalance: 1000, monthlyEmployee: 100, monthlyEmployer: 50, annualRate: 0, years: 1 })?.projectedBalance, 2800),
  "/tools/salary-tax-calculator": () => {
    const result = compareIncomeTax({ grossSalary: 1_275_000, otherIncome: 0, age: "below60" });
    assert.equal(result?.newRegime.taxableIncome, 1_200_000);
    assert.equal(result.newRegime.taxBeforeRebate, 60_000);
    assert.equal(result.newRegime.totalTax, 0);
    assert.equal(result.better, "new");
  },
  "/tools/term-cover-calculator": () => {
    const result = estimateTermCover({ annualTakeHome: 500_000, yearsOfSupport: 10, outstandingLoans: 300_000, existingCover: 750_000 });
    assert.equal(result?.rawNeed, 4_550_000);
    assert.equal(result.suggestedCover, 4_600_000);
  },
  "/tools/fssai-checker": () => {
    assert.equal(validateFssai("10016011003248").valid, true);
    assert.equal(validateFssai("123ABC").valid, false);
  },
  "/tools/rto-finder": () => assert.ok(searchRto("MH01").some((office) => office.code === "MH01")),
  "/tools/vehicle-plate-decoder": () => assert.equal(decodeVehiclePlate("MH 01 AB 1234").rtoCode, "MH01"),
  "/tools/election-info": () => {
    const valid = validateEpic("abc-1234567");
    assert.equal(valid.valid, true);
    assert.equal(valid.normalized, "ABC1234567");
    assert.equal(validateEpic("ABC123456").valid, false);
  },
  "/tools/indian-holidays": () => {
    const sample = fallbackIndiaHolidays(2031);
    assert.deepEqual(sample.map(({ date }) => date), ["2031-01-26", "2031-08-15", "2031-10-02", "2031-12-25"]);
    assert.ok(sample.every(({ source }) => source === "Fallback"));
  },
  "/tools/age-calculator": () => {
    assert.equal(calculateAge("2000-06-15", "2025-06-14")?.years, 24);
    assert.equal(calculateAge("2000-06-15", "2025-06-15")?.years, 25);
    assert.equal(calculateAge("2025-02-29", "2025-06-15"), null);
  },
  "/tools/pan-gstin-checker": () => {
    assert.equal(validatePan("ABCPA1234A").valid, true);
    assert.equal(validatePan("ABC123").valid, false);
  },
  "/tools/pnr-status": () => {
    assert.equal(isValidPnr("1234567890"), true);
    assert.equal(isValidPnr("123456789"), false);
  },
  "/tools/train-running-status": () => {
    assert.equal(isValidTrainNumber("12002"), true);
    assert.equal(isValidTrainNumber("A2002"), false);
  },
  "/tools/docverse/word-counter": () => assert.equal(textCounts("Hello दुनिया Thailand").words, 3),
  "/tools/text/text-cleanup": () => assert.equal(transformText("apple\npear\napple", "duplicates"), "apple\npear"),
  "/tools/text/text-compare": () => assert.ok(compareLines("One\nOld", "One\nNew").some((line) => line.text === "New")),
  "/tools/text/html-converter": () => assert.equal(plainTextToHtml("<script>text</script>"), "<p>&lt;script&gt;text&lt;/script&gt;</p>"),
  "/tools/business/invoice-generator": () => {
    assert.deepEqual(importInvoiceItems(INVOICE_CSV_TEMPLATE, 1)[0], { description: "Example service", hsn: "998314", qty: 2, rate: 1000, discountPct: 0, taxPct: 18 });
    assert.throws(() => importInvoiceItems(INVOICE_CSV_TEMPLATE.replace(",1000,", ",-1,"), 1));
  },
  "/tools/business/marketplace-seller-payout": () => {
    const sample = "Order ID,SKU,Status,Selling Price,Net Settlement\nA,+test,Delivered,500,400\nA,+test,Return,500,-20";
    const result = reconcileSettlementCsv(sample, MARKETPLACE_DEFAULTS.amazon).summary;
    assert.equal(result?.totalReceivedPayout, 380);
    assert.equal(result.repeatedOrderIds, 1);
    assert.match(buildAuditReportCsv(result), /"'\+test"/);
  },
  "/tools/education/attendance-calculator": () => {
    const tool = calculators.get("/tools/education/attendance-calculator")!.tool;
    assert.match(tool.compute({ attended: 70, total: 100, target: 75 }).metrics[1].value, /next 20 /);
    assert.ok(tool.compute({ attended: 70.5, total: 100, target: 75 }).error);
  },
  "/ai": () => {
    assert.equal(recommendToolsForTask("Meesho payment check karna hai,")?.links[0]?.href, "/tools/business/marketplace-seller-payout");
    assert.match(recommendToolsForTask("gold hallmark check")?.reply ?? "", /Sign in/);
  },
};

const priorities: Record<string, Case> = {
  "/tools/compress-pdf": { priority: "P1", next: "Offer a multi-file queue with a per-file target outcome and a preview. Preserve selectable text and form data in the lossless path.", effort: "L" },
  "/tools/merge-pdf": { priority: "P1", next: "Verify page ordering, bookmarks and form behavior on mixed documents. Add a thumbnail-based reorder step if the baseline is sound.", effort: "M" },
  "/tools/split-pdf": { priority: "P1", next: "Verify overlapping ranges, page-count limits and one-file-per-range exports. Show clear errors for inverted or unavailable pages.", effort: "M" },
  "/tools/docverse/compress-image-20kb": { priority: "P1", next: "Test a low-memory phone with 15 uploads. Explain when dimensions shrink to reach 20,000 bytes and direct users to the exam checklist.", effort: "M" },
  "/tools/docverse/exam-documents": { priority: "P1", next: "Verify each active exam preset against a dated official notice and distinguish live photo capture from a file upload.", effort: "M" },
  "/tools/docverse/document-validator": { priority: "P1", next: "Verify exact maximum and minimum bytes, format and dimensions with independent binary fixtures for each active preset.", effort: "M" },
  "/tools/docverse/redact-image": { priority: "P1", next: "Verify flattened redactions cannot be recovered from exported pixels or metadata. Check rotated source images.", effort: "M" },
  "/tools/docverse/aadhaar-masking": { priority: "P1", next: "Use synthetic IDs to verify opaque pixel redaction and exported metadata removal without uploading identifying data.", effort: "M" },
  "/tools/business/marketplace-seller-payout": { priority: "P1", next: "Verify each marketplace with dated anonymized settlement fixtures. Add auditable month/SKU aggregates and distinguish deductions from returns or RTO.", effort: "L" },
  "/tools/business/marketplace-seller-profit": { priority: "P1", next: "Cross-check fee inputs and per-order totals using dated fee examples for each marketplace. Link reconciliation and reporting with user-reviewed assumptions.", effort: "M" },
  "/tools/business/marketplace-price-compare": { priority: "P1", next: "Verify all fee comparisons use the same price and fee basis. Show dated assumptions and export the comparison.", effort: "M" },
  "/tools/business/invoice-generator": { priority: "P1", next: "Verify tax rounding, inclusive prices and CSV round trips using synthetic invoices. Date official GST references.", effort: "M" },
  "/tools/education/attendance-calculator": { priority: "P1", next: "Verify the safe-skip branch and clipboard output at 320 px with Hindi IME, plus keyboard-only editing.", effort: "S" },
  "/jobs/tools/exam-age-eligibility": { priority: "P1", next: "Pin each cut-off and relaxation to a dated notice; verify inclusive bounds, leap-day births and date parsing.", effort: "M" },
  "/jobs/tools/typing-speed-test": { priority: "P1", next: "Check Hindi IME composition, punctuation and timers on mobile against exact character and WPM fixtures.", effort: "M" },
  "/tools/education/study-exam-planner": { priority: "P2", next: "Verify local reload, time zones and background timers. Add an explicit export/import path before cloud sync.", effort: "M" },
  "/tools/salary-tax-calculator": { priority: "P1", next: "Verify both regimes and year labels against official tax examples, including rebate boundaries and deductions. Review Hindi page end to end.", effort: "M" },
  "/tools/finance/ctc-salary-breakup": { priority: "P1", next: "Reconcile gross, employer PF, deductions and net using comparable sample payslips. Expose assumptions before export.", effort: "M" },
  "/tools/finance/loan-prepayment": { priority: "P1", next: "Verify one-time payment timing and interest saved against an independent amortization schedule. Compare reduce-EMI and reduce-tenure scenarios.", effort: "M" },
  "/tools/finance/loan-amortization": { priority: "P1", next: "Verify yearly totals against summed monthly payments; add a clear last-payment rounding check and export example.", effort: "M" },
  "/goldverse/calculators/purity-karat-exchange": { priority: "P1", next: "Describe 75% as the model's adjustable assumption. Validate any regulatory eligibility estimate against the RBI's amount-based caps and lender valuation rules.", effort: "M" },
  "/moneyverse": { priority: "P1", next: "Verify signed-in persistence and report exports with an isolated database and test account.", effort: "M" },
  "/huid-verification": { priority: "P1", next: "Verify auth, quota and provider failure with fixtures; link official BIS verification and distinguish provider errors from invalid IDs.", effort: "M" },
  "/ai": { priority: "P1", next: "Add intent coverage for conversational variations and ambiguous questions. Measure recommendation-to-tool completion without storing free-text prompts.", effort: "M" },
};

function nextCheck(entry: ToolCatalogEntry, engine: Evidence | undefined, source: string): Case {
  const specific = priorities[entry.path];
  if (specific) return specific;
  if (entry.processing === "external-api") return { priority: "P1", next: `Verify valid and invalid input, empty data, timeout and offline recovery for ${entry.shortName} with its provider disabled and mocked.`, effort: "M" };
  if (engine?.status.includes("review")) return { priority: "P1", next: `Resolve the flagged input or default for ${entry.shortName} and add an independent expected-result fixture.`, effort: "S" };
  if (calculators.has(entry.path)) return { priority: entry.category === "Finance" ? "P1" : "P2", next: `Recalculate a known ${entry.shortName} scenario independently and verify field limits, mobile edits and CSV output.`, effort: "S" };
  if (source.startsWith("app/tools/docverse")) return { priority: /exam|signature|passport|redact/.test(entry.slug) ? "P1" : "P2", next: `Validate the output of ${entry.shortName} with a real synthetic input, then retry with an invalid or oversized file at 320 px.`, effort: "M" };
  if (entry.id.startsWith("hub-")) return { priority: "P2", next: `Exercise each linked module in ${entry.shortName}, including its first usable action and restoration on a repeat visit.`, effort: "M" };
  return { priority: "P2", next: `Verify the primary ${entry.shortName} task with a known input/output, then check invalid input, copy or export and keyboard access.`, effort: "S" };
}

function routeSource(entry: ToolCatalogEntry) {
  if (entry.path === "/moneyverse") return "app/moneyverse/(browse)/page.tsx";
  if (entry.path === "/goldverse") return "app/goldverse/(browse)/page.tsx";
  if (entry.id.startsWith("hub-")) return `app${entry.path}/page.tsx`;
  if (/^\/goldverse\/calculators\/(?:compare-jeweller-quotes|jewellery-price-bill)$/.test(entry.path)) {
    return "components/goldverse/gold-bill-checker.tsx";
  }
  const parts = entry.path.split("/");
  return `app${parts.slice(0, -1).join("/")}/${parts.length === 3 ? "[slug]" : "[tool]"}/page.tsx`;
}

function seo(route: Route) {
  if (route.status !== 200) return `HTTP ${route.status}`;
  if (!route.canonical) return "No canonical";
  const canonical = new URL(route.canonical).pathname;
  const summary = [canonical === route.path ? "Self canonical" : `Canonical → ${canonical}`];
  if (route.noIndex) summary.push("Noindex");
  if (route.title === false) summary.push("No title");
  if (route.description === false) summary.push("No description");
  if (route.alternates) summary.push(route.alternates.length ? `Hreflang ${route.alternates.join(" ")}` : "No hreflang");
  return summary.join("; ");
}

const rows = catalog.map((entry) => {
  const en = routes.get(entry.path)!;
  const hi = routes.get(`/hi${entry.path}`)!;
  const calc = calculators.get(entry.path);
  const source = calc?.source ?? routeSource(entry);
  const engine = calc ? runCalculator(calc.tool) : undefined;
  const verified = known[entry.path];
  let exact: Evidence | undefined;
  if (verified) {
    try { verified(); exact = { status: "Expected result matched", detail: "Independent sample or task assertion passed." }; }
    catch (error) { exact = { status: "Fixture failed", detail: error instanceof Error ? error.message : String(error) }; }
  }
  const interactive = browser[entry.path];
  const test = [engine, exact, interactive].filter((result): result is Evidence => Boolean(result));
  const fallback = "Route and HTML checked. Primary outcome requires a functional fixture.";
  const detail = test.map(({ detail }) => detail).join(" ") || fallback;
  const plan = nextCheck(entry, engine, source);
  const priority = en.status !== 200 || hi.status !== 200 ? "P0" : test.some(({ status }) => /fail|review/i.test(status)) ? "P1" : plan.priority;
  const labelRank = searchToolCatalog(entry.name, 8, catalog).findIndex(({ path }) => path === entry.path);
  const hindiCanonical = hi.canonical ? new URL(hi.canonical).pathname : undefined;
  const hindiSeoAction = hi.noIndex
    ? "Keep noindex policy"
    : !hindiCanonical
      ? "Restore canonical and check locale response"
      : hindiCanonical === hi.path
        ? "Maintain Hindi content and verify reciprocal hreflang"
        : "Review and localize main content, controls, results and examples before adding Hindi canonical and sitemap entry";
  const englishSearch = searchPerformance.get(entry.path);
  const hindiSearch = searchPerformance.get(`/hi${entry.path}`);
  return [
    priority, entry.category, entry.path, entry.name, entry.description, source,
    entry.processing, entry.authRequired ? "Required per catalog" : "Public per catalog",
    en.status, hi.status, en.controls ?? "", hi.controls ?? "", en.durationMs ?? "", hi.durationMs ?? "",
    seo(en), seo(hi), en.structuredData ? "Present in main" : "Absent in main",
    sitemap.has(entry.path) ? "Listed" : "Unlisted",
    sitemap.has(`/hi${entry.path}`) ? "Listed" : "Unlisted",
    labelRank < 0 ? "Outside top 8" : labelRank + 1,
    test.map(({ status }) => status).join(" + ") || "Primary outcome unverified",
    detail, plan.next, plan.effort,
    englishSearch?.impressions ?? "", englishSearch?.clicks ?? "",
    hindiSearch?.impressions ?? "", hindiSearch?.clicks ?? "",
    snapshot ? `${snapshot.startDate} to ${snapshot.endDate}` : "",
    hindiSeoAction,
  ];
}).sort((a, b) => String(a[0]).localeCompare(String(b[0])) || String(a[2]).localeCompare(String(b[2])));

function csv(value: string | number) {
  let text = String(value).replace(/\r?\n/g, " ");
  if (/^[=+@-]/.test(text)) text = "'" + text;
  return `"${text.replaceAll('"', '""')}"`;
}
console.log([
  ["Priority", "Category", "Path", "Tool", "Task", "Source", "Processing", "Access", "EN HTTP", "HI HTTP", "EN markup controls", "HI markup controls", "EN response ms (local)", "HI response ms (local)", "EN SEO", "HI SEO", "JSON-LD from main", "EN tool sitemap", "HI tool sitemap", "Catalog rank for own label", "Functional coverage", "Functional evidence", "Next acceptance check", "Effort", "EN GSC impressions", "EN GSC clicks", "HI GSC impressions", "HI GSC clicks", "GSC snapshot period", "HI SEO next action"],
  ...rows,
].map((row) => row.map(csv).join(",")).join("\n"));
