import type { CalcToolDef } from "../../verse-types";
import { calcDef, clamp, fmtNum, fmtPct, fmtUsd, n, numField } from "./helpers";

export const global1000FinanceRatiosPack: CalcToolDef[] = [
  calcDef({
    slug: "operating-profit-margin-ebit-calc",
    hub: "finance",
    title: "Operating Profit Margin (EBIT ÷ Revenue) Calculator",
    description: "Calculate operating margin percentage and operating expenses ratio from revenue and EBIT.",
    keywords: ["operating margin", "ebit margin", "profitability ratio"],
    fields: [
      numField("revenue", "Total Revenue ($)", 500000, { min: 1, step: 10000 }),
      numField("ebit", "Operating Income / EBIT ($)", 95000, { step: 5000 }),
    ],
    compute: (v) => {
      const rev = Math.max(1, n(v.revenue, 500000));
      const m = (n(v.ebit, 95000) / rev) * 100;
      return { primary: { label: "Operating Margin", value: fmtPct(m, 2), hint: `OpEx + COGS: ${fmtPct(100 - m, 2)} of revenue` } };
    },
  }),
  calcDef({
    slug: "ebitda-margin-percentage-calc",
    hub: "finance",
    title: "EBITDA Margin Percentage Calculator",
    description: "Calculate EBITDA margin = (EBITDA ÷ Total Revenue) × 100 to benchmark core operating cash profitability.",
    keywords: ["ebitda margin", "operating cash margin", "financial ratio"],
    fields: [
      numField("ebitda", "EBITDA ($)", 140000, { step: 5000 }),
      numField("revenue", "Revenue ($)", 600000, { min: 1, step: 10000 }),
    ],
    compute: (v) => ({
      primary: { label: "EBITDA Margin", value: fmtPct((n(v.ebitda, 140000) / Math.max(1, n(v.revenue, 600000))) * 100, 2) },
    }),
  }),
  calcDef({
    slug: "return-on-assets-roa-calculator",
    hub: "finance",
    title: "Return on Assets (ROA) Efficiency Calculator",
    description: "Measure how efficiently a business converts total assets into net profit: Net Income ÷ Average Total Assets.",
    keywords: ["return on assets", "roa calculator", "asset efficiency"],
    fields: [
      numField("netIncome", "Annual Net Income ($)", 85000, { step: 5000 }),
      numField("totalAssets", "Total Assets ($)", 750000, { min: 1, step: 10000 }),
    ],
    compute: (v) => ({
      primary: { label: "Return on Assets (ROA)", value: fmtPct((n(v.netIncome, 85000) / Math.max(1, n(v.totalAssets, 750000))) * 100, 2) },
    }),
  }),
  calcDef({
    slug: "receivables-turnover-dso-days",
    hub: "finance",
    title: "Accounts Receivable Turnover & DSO (Days Sales Outstanding)",
    description: "Calculate how fast customers pay invoices: Credit Sales ÷ Avg Receivables and 365 ÷ Turnover.",
    keywords: ["dso calculator", "receivables turnover", "invoice collection days"],
    fields: [
      numField("creditSales", "Annual Credit Sales ($)", 1200000, { min: 1, step: 25000 }),
      numField("avgAr", "Average Accounts Receivable ($)", 120000, { min: 1, step: 5000 }),
    ],
    compute: (v) => {
      const turn = Math.max(1, n(v.creditSales, 1200000)) / Math.max(1, n(v.avgAr, 120000));
      return { primary: { label: "Days Sales Outstanding (DSO)", value: `${fmtNum(365 / turn, 1)} days`, hint: `AR Turnover: ${fmtNum(turn, 2)}x / year` } };
    },
  }),
  calcDef({
    slug: "earnings-yield-vs-bond-yield",
    hub: "finance",
    title: "Stock Earnings Yield (E/P) vs Treasury Yield Spread",
    description: "Convert P/E ratio into Earnings Yield (1 ÷ P/E) and compare against risk-free 10-year bond yield.",
    keywords: ["earnings yield", "pe to yield", "equity risk premium"],
    fields: [
      numField("peRatio", "Stock / Index P/E Ratio", 22, { min: 1, max: 200, step: 1 }),
      numField("bondYieldPct", "10-Yr Risk-Free Bond Yield (%)", 4.3, { min: 0, max: 15, step: 0.1 }),
    ],
    compute: (v) => {
      const ey = (1 / Math.max(1, n(v.peRatio, 22))) * 100;
      const spread = ey - n(v.bondYieldPct, 4.3);
      return { primary: { label: "Earnings Yield", value: fmtPct(ey, 2), hint: `Spread over bond: ${spread >= 0 ? "+" : ""}${fmtPct(spread, 2)}` } };
    },
  }),
  calcDef({
    slug: "continuous-compounding-ert-calc",
    hub: "finance",
    title: "Continuous Compounding (A = P · e^(r·t)) Calculator",
    description: "Calculate theoretical maximum compounding interest using Euler's number e: A = P × e^(r×t).",
    keywords: ["continuous compounding", "e^rt formula", "euler finance"],
    fields: [
      numField("principal", "Principal ($)", 10000, { min: 1, step: 500 }),
      numField("ratePct", "Nominal Annual Rate (%)", 6, { min: 0, max: 50, step: 0.5 }),
      numField("years", "Years", 10, { min: 0.1, max: 60, step: 1 }),
    ],
    compute: (v) => {
      const p = Math.max(1, n(v.principal, 10000));
      const r = clamp(n(v.ratePct, 6), 0, 50) / 100;
      const t = Math.max(0.1, n(v.years, 10));
      const fv = p * Math.exp(r * t);
      return { primary: { label: "Future Value (Continuous)", value: fmtUsd(fv, 2), hint: `Total interest: ${fmtUsd(fv - p, 2)}` } };
    },
  }),
  calcDef({
    slug: "growing-perpetuity-present-value",
    hub: "finance",
    title: "Present Value of a Growing Perpetuity (CF₁ ÷ (r − g))",
    description: "Calculate present value of an infinite growing cashflow stream using discount rate r and growth rate g.",
    keywords: ["growing perpetuity", "pv perpetuity", "corporate finance"],
    fields: [
      numField("cf1", "Next Year Cash Flow CF₁ ($)", 5000, { min: 1, step: 250 }),
      numField("rPct", "Discount Rate r (%)", 9, { min: 1, max: 30, step: 0.5 }),
      numField("gPct", "Annual Growth Rate g (%)", 3, { min: -5, max: 20, step: 0.5 }),
    ],
    compute: (v) => {
      const r = clamp(n(v.rPct, 9), 1, 30) / 100;
      const g = Math.min(r - 0.005, n(v.gPct, 3) / 100);
      const pv = Math.max(1, n(v.cf1, 5000)) / (r - g);
      return { primary: { label: "Present Value", value: fmtUsd(pv, 0) } };
    },
  }),
  calcDef({
    slug: "margin-of-safety-breakeven-pct",
    hub: "finance",
    title: "Business Margin of Safety % Above Break-Even Sales",
    description: "Measure how far revenue can drop before a business hits break-even: (Actual Sales − Break-Even Sales) ÷ Actual Sales.",
    keywords: ["margin of safety", "breakeven buffer", "cost accounting"],
    fields: [
      numField("actualSales", "Current / Projected Sales ($)", 250000, { min: 1, step: 5000 }),
      numField("breakevenSales", "Break-Even Sales ($)", 175000, { min: 0, step: 5000 }),
    ],
    compute: (v) => {
      const act = Math.max(1, n(v.actualSales, 250000));
      const mos = ((act - Math.max(0, n(v.breakevenSales, 175000))) / act) * 100;
      return { primary: { label: "Margin of Safety", value: fmtPct(mos, 1), hint: `Dollar buffer: ${fmtUsd(act - Math.max(0, n(v.breakevenSales, 175000)), 0)}` } };
    },
  }),
  calcDef({
    slug: "markup-to-gross-margin-converter",
    hub: "finance",
    title: "Retail Markup % ↔ Gross Margin % Converter",
    description: "Convert Markup % on cost (e.g. 50% markup) into true Gross Margin % on selling price (33.3% margin).",
    keywords: ["markup vs margin", "retail markup to margin", "pricing formula"],
    fields: [numField("markupPct", "Markup % on Cost", 50, { min: 0, max: 1000, step: 5 })],
    compute: (v) => {
      const m = Math.max(0, n(v.markupPct, 50)) / 100;
      const margin = (m / (1 + m)) * 100;
      return { primary: { label: "Equivalent Gross Margin %", value: fmtPct(margin, 2), hint: `Multiplier on cost: ${fmtNum(1 + m, 2)}x` } };
    },
  }),
  calcDef({
    slug: "monthly-to-annual-churn-rate-calc",
    hub: "finance",
    title: "Monthly Churn Rate to Annual Compounded Churn",
    description: "Convert monthly customer/MRR churn % into true compounded annual churn (1 − (1 − m)¹²).",
    keywords: ["monthly to annual churn", "saas churn compounding", "retention"],
    fields: [numField("monthlyChurnPct", "Monthly Churn Rate (%)", 3.0, { min: 0, max: 50, step: 0.25 })],
    compute: (v) => {
      const m = clamp(n(v.monthlyChurnPct, 3), 0, 50) / 100;
      const annual = (1 - (1 - m) ** 12) * 100;
      const avgLifeMo = m > 0 ? 1 / m : 999;
      return { primary: { label: "Compounded Annual Churn", value: fmtPct(annual, 1), hint: `Implied avg customer lifespan: ${fmtNum(avgLifeMo, 1)} months` } };
    },
  }),
  calcDef({
    slug: "degree-of-operating-leverage-dol",
    hub: "finance",
    title: "Degree of Operating Leverage (DOL) Calculator",
    description: "Calculate DOL = Contribution Margin ÷ Operating Income (EBIT) to see how % sales changes amplify profit.",
    keywords: ["operating leverage dol", "contribution margin ebit", "profit sensitivity"],
    fields: [
      numField("contribMargin", "Total Contribution Margin ($)", 300000, { min: 1, step: 10000 }),
      numField("ebit", "Operating Income / EBIT ($)", 100000, { min: 1, step: 5000 }),
    ],
    compute: (v) => {
      const dol = Math.max(1, n(v.contribMargin, 300000)) / Math.max(1, n(v.ebit, 100000));
      return { primary: { label: "Degree of Operating Leverage", value: `${fmtNum(dol, 2)}x`, hint: `A 10% sales rise boosts EBIT by ${fmtPct(dol * 10, 1)}` } };
    },
  }),
  calcDef({
    slug: "tax-loss-harvesting-savings-calc",
    hub: "finance",
    title: "Tax-Loss Harvesting Capital Gains Offset Calculator",
    description: "Estimate immediate tax savings by harvesting unrealized investment losses to offset realized gains or ordinary income.",
    keywords: ["tax loss harvesting", "capital loss offset", "investment tax"],
    fields: [
      numField("harvestedLoss", "Unrealized Loss Harvested ($)", 8000, { min: 100, step: 500 }),
      numField("taxRatePct", "Applicable Tax Rate (%)", 22, { min: 5, max: 50, step: 1 }),
    ],
    compute: (v) => {
      const saved = Math.max(100, n(v.harvestedLoss, 8000)) * (clamp(n(v.taxRatePct, 22), 5, 50) / 100);
      return { primary: { label: "Estimated Tax Savings", value: fmtUsd(saved, 0), hint: "Watch 30-day wash-sale rules before rebuying" } };
    },
  }),
];
