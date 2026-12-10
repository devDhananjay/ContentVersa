import { formatInr } from "./finance-rules";
import type { CalcToolDef, VerseToolMeta } from "./verse-types";

export const GOLD_TOOLS_PATH = "/goldverse/calculators";
const UPDATED = "2026-12-10";
const GOLD_DISCLAIMER =
  "Enter the current rate from your city jeweller or IBJA/MCX quote. ContentVerse never invents live gold prices. Verify BIS hallmark & 6-digit HUID before purchase.";

function num(v: unknown, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export const goldCalcTools: CalcToolDef[] = [
  {
    slug: "jewellery-price-bill",
    hub: "finance",
    title: "Check My Jewellery Bill, Making Charges & 3% GST",
    description: "Verify your jeweller's quote against metal weight, 22K/24K/18K purity rate, making charges (₹/g or %), 3% GST, and compare two shop quotes.",
    keywords: ["check jewellery bill", "gold jewellery price calculator", "making charges calculator", "22K jewellery bill", "jewellery GST 3%"],
    ymylKind: "finance",
    lastUpdated: UPDATED,
    disclaimer: GOLD_DISCLAIMER,
    sources: [
      { label: "BIS Consumer Protection & HUID", href: "https://www.bis.gov.in/hallmarking-overview/consumer-protection/?lang=en" },
      { label: "IBJA Benchmark Rates", href: "https://www.ibjarates.com/index.html" },
    ],
    fields: [
      { id: "ratePerGram", label: "Metal Rate per Gram (₹/g)", type: "number", defaultValue: 7400, min: 10, step: 50 },
      { id: "weight", label: "Net Jewellery Weight (Grams)", type: "number", defaultValue: 10, min: 0.1, step: 0.5 },
      { id: "makingMode", label: "Making Charge Type", type: "select", defaultValue: "pct", options: [{ label: "Percentage of Metal Value (%)", value: "pct" }, { label: "Flat Rate per Gram (₹/g)", value: "perGram" }] },
      { id: "makingVal", label: "Making Charge Value (% or ₹/g)", type: "number", defaultValue: 12, min: 0, step: 1 },
      { id: "stoneCost", label: "Studded Stone / Gem Charges (₹)", type: "number", defaultValue: 0, min: 0, step: 500 },
    ],
    compute(v) {
      const metal = num(v.ratePerGram) * num(v.weight);
      const making = v.makingMode === "pct" ? (metal * num(v.makingVal)) / 100 : num(v.makingVal) * num(v.weight);
      const sub = metal + making + num(v.stoneCost);
      const gst = sub * 0.03;
      return {
        metrics: [
          { label: "Estimated Jewellery Bill", value: formatInr(sub + gst), highlight: true },
          { label: "Metal Value", value: formatInr(metal) },
          { label: "Making Charges + 3% GST", value: `${formatInr(making)} + ${formatInr(gst)}` },
        ],
      };
    },
  },
  {
    slug: "compare-jeweller-quotes",
    hub: "finance",
    title: "Compare Two Jeweller Quotes (Making Charges, Rate & Savings)",
    description: "Compare two gold jewellery quotes side by side on gold rate, making charges (% vs ₹/g), stone fees, 3% GST, and save or share the comparison link.",
    keywords: ["compare two jeweller quotes", "gold making charges comparison", "22k jewellery quote check"],
    ymylKind: "finance",
    lastUpdated: UPDATED,
    disclaimer: GOLD_DISCLAIMER,
    sources: [
      { label: "BIS Consumer Protection & HUID", href: "https://www.bis.gov.in/hallmarking-overview/consumer-protection/?lang=en" },
    ],
    fields: [],
    compute() {
      return { metrics: [] };
    },
  },
  {
    slug: "purity-karat-exchange",
    hub: "finance",
    title: "Gold Purity, Karat Conversion, Old Gold Exchange & Loan Estimator",
    description: "Convert 24K/22K/18K/14K purity percentages, estimate old gold exchange value and indicative gold loan eligibility (up to 75% LTV).",
    keywords: ["gold purity calculator", "karat converter", "old gold exchange", "gold loan estimator"],
    ymylKind: "finance",
    lastUpdated: UPDATED,
    disclaimer: GOLD_DISCLAIMER,
    fields: [
      { id: "weight", label: "Gold Weight (Grams)", type: "number", defaultValue: 20, min: 0.1, step: 0.5 },
      { id: "karat", label: "Purity (Karat)", type: "select", defaultValue: "22", options: [{ label: "24K (99.9%)", value: "24" }, { label: "22K (91.6%)", value: "22" }, { label: "18K (75.0%)", value: "18" }, { label: "14K (58.5%)", value: "14" }] },
      { id: "rate24k", label: "Reference 24K Gold Rate (₹/g)", type: "number", defaultValue: 8000, min: 100, step: 50 },
      { id: "meltLossPct", label: "Old Gold Deduction / Melting Loss (%)", type: "number", defaultValue: 2, min: 0, max: 20, step: 0.5 },
      { id: "ltvPct", label: "Loan-to-Value LTV (%)", type: "number", defaultValue: 75, min: 40, max: 75, step: 5 },
    ],
    compute(v) {
      const k = num(v.karat, 22);
      const purityRatio = k === 24 ? 0.999 : k === 22 ? 0.916 : k === 18 ? 0.75 : 0.585;
      const pureGrams = num(v.weight) * purityRatio;
      const grossVal = pureGrams * num(v.rate24k);
      const exchangeVal = grossVal * (1 - num(v.meltLossPct) / 100);
      const loanMax = grossVal * (num(v.ltvPct) / 100);
      return {
        metrics: [
          { label: "Pure 24K Gold Equivalent", value: `${pureGrams.toFixed(2)} g (${(purityRatio * 100).toFixed(1)}%)`, highlight: true },
          { label: "Estimated Old Gold Exchange Value", value: formatInr(exchangeVal) },
          { label: `Indicative Gold Loan (${num(v.ltvPct)}% LTV)`, value: formatInr(loanMax) },
        ],
      };
    },
  },
  {
    slug: "weight-size-guide",
    hub: "finance",
    title: "Gold Weight (Gram, Tola, Ounce, Carat) & Ring/Bangle Size Guide",
    description: "Convert grams, Indian tolas (11.6638 g), troy ounces and diamond carats, and check Indian ring & bangle sizing.",
    keywords: ["gram to tola converter", "ounce to gram", "diamond carat converter", "ring size India"],
    lastUpdated: UPDATED,
    fields: [
      { id: "value", label: "Weight Value", type: "number", defaultValue: 10, min: 0.01, step: 0.1 },
      {
        id: "unit",
        label: "Input Unit",
        type: "select",
        defaultValue: "gram",
        options: [
          { label: "Grams (g)", value: "gram" },
          { label: "Indian Tola (11.6638 g)", value: "tola" },
          { label: "Troy Ounce (31.1035 g)", value: "oz" },
          { label: "Diamond Carat (0.20 g)", value: "carat" },
        ],
      },
    ],
    compute(v) {
      const val = num(v.value);
      const u = String(v.unit);
      const grams = u === "gram" ? val : u === "tola" ? val * 11.6638038 : u === "oz" ? val * 31.1034768 : val * 0.2;
      return {
        metrics: [
          { label: "Grams (g)", value: `${grams.toFixed(3)} g`, highlight: true },
          { label: "Indian Tola", value: `${(grams / 11.6638038).toFixed(4)} tola` },
          { label: "Troy Ounce / Diamond Carat", value: `${(grams / 31.1034768).toFixed(4)} oz · ${(grams / 0.2).toFixed(2)} ct` },
        ],
        breakdown: [
          { label: "Common Indian Ring Sizes", value: "Size 10 (15.9mm) · Size 14 (17.2mm) · Size 18 (18.5mm)" },
          { label: "Common Indian Bangle Sizes", value: "2-2 (54mm) · 2-4 (57mm) · 2-6 (60mm) · 2-8 (63.5mm)" },
          { label: "Standard Necklace Lengths", value: "16 in (Choker) · 18 in (Princess) · 22–24 in (Matinee/Long)" },
        ],
      };
    },
  },
];

export const goldCalcMap = new Map(goldCalcTools.map((t) => [t.slug, t]));
export const allGoldToolsMeta: VerseToolMeta[] = goldCalcTools;
