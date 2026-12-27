import { calcDef, interDef, numField, selField, n, s, fmtNum, fmtInr, fmtPct } from "../../global1000/helpers";
import { bracketTaxTool } from "../engine-helpers";
import type { CalcToolDef } from "../../../verse-types";
import type { InteractiveToolDef } from "../../../interactive-types";

export const calc: CalcToolDef[] = [
  bracketTaxTool({
    slug: "india-new-tax-regime-fy2627-calc",
    hub: "india",
    title: "India New Tax Regime Calculator (FY 2026-27)",
    description: "Estimate India New Tax Regime income tax with ₹75,000 standard deduction, Section 87A rebate, and 4% cess.",
    keywords: ["new tax regime fy 2026-27", "india income tax calculator", "87a rebate"],
    currencySymbol: "₹",
    defaultIncome: 1400000,
    standardDeduction: 75000,
    brackets: [
      { upTo: 400000, rate: 0 },
      { upTo: 800000, rate: 0.05 },
      { upTo: 1200000, rate: 0.1 },
      { upTo: 1600000, rate: 0.15 },
      { upTo: 2000000, rate: 0.2 },
      { upTo: 2400000, rate: 0.25 },
      { upTo: Infinity, rate: 0.3 },
    ],
    jurisdiction: "India (Income Tax Act — New Regime)",
    effectiveYear: "FY 2025-26 / 2026-27",
  }),
  calcDef({
    slug: "india-gst-cgst-sgst-igst-split-calc",
    hub: "india",
    title: "India GST (CGST + SGST / IGST) Inclusive & Exclusive Calculator",
    description: "Split Indian GST (5%, 12%, 18%, 28%) into CGST + SGST or IGST for both exclusive and inclusive billing.",
    keywords: ["india gst calculator", "cgst sgst split", "gst inclusive exclusive"],
    fields: [
      numField("amount", "Amount (₹)", 10000, { min: 0, max: 1e10 }),
      selField("rate", "GST Slab (%)", "18", [
        { label: "5%", value: "5" },
        { label: "12%", value: "12" },
        { label: "18%", value: "18" },
        { label: "28%", value: "28" },
      ]),
      selField("mode", "Pricing Mode", "exclusive", [
        { label: "GST Exclusive (Add GST)", value: "exclusive" },
        { label: "GST Inclusive (Extract GST)", value: "inclusive" },
      ]),
    ],
    compute(v) {
      const amt = Math.max(0, n(v.amount, 10000));
      const r = Math.max(0, n(v.rate, 18)) / 100;
      const incl = s(v.mode) === "inclusive";
      const base = incl ? amt / (1 + r) : amt;
      const gst = incl ? amt - base : amt * r;
      const total = base + gst;
      return {
        primary: { label: "Total Invoice Value", value: fmtInr(total, 2) },
        metrics: [
          { label: "Taxable Base Value", value: fmtInr(base, 2) },
          { label: "Total GST / IGST", value: fmtInr(gst, 2) },
          { label: "CGST + SGST (Each 50%)", value: `${fmtInr(gst / 2, 2)} + ${fmtInr(gst / 2, 2)}` },
        ],
      };
    },
  }),
  calcDef({
    slug: "india-advance-tax-quarterly-calc",
    hub: "india",
    title: "India Advance Tax Quarterly Installment Calculator",
    description: "Split annual net tax liability into statutory June 15 (15%), Sep 15 (45%), Dec 15 (75%), and Mar 15 (100%) installments.",
    keywords: ["advance tax calculator india", "15 june advance tax", "quarterly tax installments"],
    fields: [
      numField("netTax", "Estimated Annual Tax Liability (₹)", 120000, { min: 0, max: 1e9 }),
      numField("tdsPaid", "TDS / TCS Already Deducted (₹)", 20000, { min: 0, max: 1e9 }),
    ],
    compute(v) {
      const due = Math.max(0, n(v.netTax, 120000) - n(v.tdsPaid, 20000));
      return {
        primary: { label: "Net Advance Tax Payable", value: fmtInr(due, 0) },
        metrics: [
          { label: "By 15 June (15%)", value: fmtInr(due * 0.15, 0) },
          { label: "By 15 Sept (Cumulative 45%)", value: fmtInr(due * 0.45, 0) },
          { label: "By 15 Dec (Cumulative 75%)", value: fmtInr(due * 0.75, 0) },
          { label: "By 15 March (100%)", value: fmtInr(due, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "india-ltcg-stcg-equity-tax-calc",
    hub: "india",
    title: "India Equity LTCG (12.5%) & STCG (20%) Capital Gains Tax Calculator",
    description: "Estimate Indian listed equity/mutual fund STCG (20%) or LTCG (12.5% above ₹1.25 lakh exemption) plus 4% cess.",
    keywords: ["india ltcg calculator", "stcg 20 percent tax", "equity capital gains india"],
    fields: [
      numField("gain", "Net Capital Gain (₹)", 350000, { min: 0, max: 1e10 }),
      selField("holding", "Holding Period", "ltcg", [
        { label: "Long-Term (≥ 12 months, 12.5% > ₹1.25L)", value: "ltcg" },
        { label: "Short-Term (< 12 months, 20%)", value: "stcg" },
      ]),
    ],
    compute(v) {
      const g = Math.max(0, n(v.gain, 350000));
      const isLtcg = s(v.holding, "ltcg") === "ltcg";
      const taxable = isLtcg ? Math.max(0, g - 125000) : g;
      const baseTax = taxable * (isLtcg ? 0.125 : 0.2);
      const total = baseTax * 1.04;
      return {
        primary: { label: "Estimated Tax (incl. 4% Cess)", value: fmtInr(total, 0) },
        metrics: [
          { label: "Taxable Gain", value: fmtInr(taxable, 0) },
          { label: "Post-Tax Gain", value: fmtInr(g - total, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "india-vtu-mumbai-anna-cgpa-pct-calc",
    hub: "india",
    title: "Indian University CGPA to Percentage Calculator (CBSE/VTU/MU/AKTU)",
    description: "Convert 10-point Indian university CGPA into percentage using official university formulas.",
    keywords: ["cgpa to percentage india", "vtu cgpa formula", "mumbai university cgpa"],
    fields: [
      numField("cgpa", "CGPA (out of 10)", 8.4, { min: 0, max: 10, step: 0.01 }),
      selField("board", "University / Board", "cbse", [
        { label: "CBSE / AKTU (× 9.5)", value: "cbse" },
        { label: "VTU ((CGPA - 0.75) × 10)", value: "vtu" },
        { label: "Mumbai Univ (7.1 × CGPA + 11)", value: "mu" },
        { label: "Anna / Direct (× 10)", value: "anna" },
      ]),
    ],
    compute(v) {
      const c = Math.min(10, Math.max(0, n(v.cgpa, 8.4)));
      const b = s(v.board, "cbse");
      const pct = b === "vtu" ? Math.max(0, (c - 0.75) * 10) : b === "mu" ? Math.min(100, 7.1 * c + 11) : b === "anna" ? c * 10 : c * 9.5;
      return {
        primary: { label: "Equivalent Percentage", value: fmtPct(pct, 2) },
        metrics: [{ label: "Input CGPA", value: fmtNum(c, 2) }],
      };
    },
  }),
  calcDef({
    slug: "india-pm-surya-ghar-solar-subsidy-calc",
    hub: "india",
    title: "PM Surya Ghar Rooftop Solar Subsidy & Payback Calculator",
    description: "Estimate central rooftop solar subsidy (₹30k/kW up to 2kW + ₹18k for 3rd kW, max ₹78,000) and monthly bill savings.",
    keywords: ["pm surya ghar subsidy calculator", "rooftop solar india", "solar payback"],
    fields: [
      numField("kw", "System Capacity (kW)", 3, { min: 1, max: 10, step: 0.5 }),
      numField("costPerKw", "Gross Cost / kW (₹)", 55000, { min: 20000, max: 150000 }),
      numField("tariff", "Grid Tariff (₹/unit)", 7.5, { min: 2, max: 20, step: 0.5 }),
    ],
    compute(v) {
      const kw = Math.max(1, n(v.kw, 3));
      const gross = kw * Math.max(20000, n(v.costPerKw, 55000));
      const subsidy = kw <= 2 ? kw * 30000 : 60000 + Math.min(1, kw - 2) * 18000;
      const net = Math.max(0, gross - subsidy);
      const monthlySavings = kw * 120 * Math.max(2, n(v.tariff, 7.5)); // ~120 units/kW/month
      const paybackYrs = monthlySavings > 0 ? net / (monthlySavings * 12) : 0;
      return {
        primary: { label: "Central Subsidy Estimate", value: fmtInr(subsidy, 0) },
        metrics: [
          { label: "Net Out-of-Pocket Cost", value: fmtInr(net, 0) },
          { label: "Est. Monthly Bill Savings", value: fmtInr(monthlySavings, 0) },
          { label: "Simple Payback Period", value: `${fmtNum(paybackYrs, 1)} years` },
        ],
      };
    },
  }),
  calcDef({
    slug: "india-state-land-bigha-katha-guntha-calc",
    hub: "india",
    title: "Indian State Land Converter (Bigha, Katha, Guntha, Cent, Kanal)",
    description: "Convert regional Indian agricultural & plot land units into Square Feet, Square Meters, and Acres.",
    keywords: ["bigha to sq ft", "katha guntha cent converter", "india land area"],
    fields: [
      numField("qty", "Land Area Value", 1, { min: 0, max: 1e7, step: 0.01 }),
      selField("unit", "Regional Unit", "bigha_up", [
        { label: "Pucca Bigha (UP/Raj — 27,225 sq ft)", value: "bigha_up" },
        { label: "Katha (Bihar — 1,361.25 sq ft)", value: "katha_br" },
        { label: "Bigha (Bengal — 14,400 sq ft)", value: "bigha_wb" },
        { label: "Guntha (MH/KA — 1,089 sq ft)", value: "guntha" },
        { label: "Cent (KL/TN/AP — 435.6 sq ft)", value: "cent" },
        { label: "Kanal (Punjab/Haryana — 5,445 sq ft)", value: "kanal" },
        { label: "Marla (Punjab/Haryana — 272.25 sq ft)", value: "marla" },
      ]),
    ],
    compute(v) {
      const sqFtMap: Record<string, number> = {
        bigha_up: 27225,
        katha_br: 1361.25,
        bigha_wb: 14400,
        guntha: 1089,
        cent: 435.6,
        kanal: 5445,
        marla: 272.25,
      };
      const sqft = Math.max(0, n(v.qty, 1)) * (sqFtMap[s(v.unit, "bigha_up")] ?? 27225);
      return {
        primary: { label: "Area in Square Feet", value: `${fmtNum(sqft, 2)} sq ft` },
        metrics: [
          { label: "Square Meters (m²)", value: `${fmtNum(sqft * 0.092903, 2)} m²` },
          { label: "Acres", value: `${fmtNum(sqft / 43560, 4)} acres` },
          { label: "Hectares", value: `${fmtNum((sqft * 0.092903) / 10000, 4)} ha` },
        ],
      };
    },
  }),
];

export const interactive: InteractiveToolDef[] = [
  interDef({
    slug: "india-hindi-numerals-converter",
    hub: "india",
    title: "Devanagari Hindi Numerals (०-९) ↔ Arabic (0-9) Converter",
    description: "Convert English/Arabic digits (0–9) into Devanagari Hindi numerals (०–९) and back instantly.",
    keywords: ["hindi numerals converter", "devanagari digits", "०१२३४५६७८९"],
    inputLabel: "Enter Text with Numbers",
    inputPlaceholder: "Year 2026 — ₹15,000",
    defaultInput: "Year 2026 — ₹15,000",
    options: [
      { id: "dir", label: "Direction", type: "select", defaultValue: "toHindi", options: [{ label: "0-9 → ०-९ (Hindi)", value: "toHindi" }, { label: "०-९ → 0-9 (English)", value: "toEng" }] },
    ],
    process({ input, options }) {
      const hi = "०१२३४५६७८९";
      const raw = s(input);
      if (s(options.dir) === "toEng") {
        return { outputText: raw.replace(/[०-९]/g, (d) => String(hi.indexOf(d))) };
      }
      return { outputText: raw.replace(/[0-9]/g, (d) => hi[Number(d)]) };
    },
  }),
];
