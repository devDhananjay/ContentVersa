import { calcDef, numField, n, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

interface TopRateRegion {
  slug: string;
  region: string;
  note: string;
  stdDed: number;
  effBrackets: Array<[number, number]>; // [upTo, rate]
  currency?: string;
}

const REGIONS: TopRateRegion[] = [
  { slug: "california-state-income-tax-est", region: "California", note: "Single filer approx CA progressive brackets", stdDed: 5540, effBrackets: [[10756, 0.01], [25499, 0.02], [40245, 0.04], [55866, 0.06], [70606, 0.08], [360659, 0.093], [Infinity, 0.113]] },
  { slug: "new-york-state-income-tax-est", region: "New York State", note: "Single filer approx NY State brackets (excl. NYC)", stdDed: 8000, effBrackets: [[8500, 0.04], [11700, 0.045], [13900, 0.0525], [80650, 0.055], [215400, 0.06], [Infinity, 0.0685]] },
  { slug: "new-jersey-state-income-tax-est", region: "New Jersey", note: "Single filer approx NJ progressive brackets", stdDed: 1000, effBrackets: [[20000, 0.014], [35000, 0.0175], [40000, 0.035], [75000, 0.05525], [500000, 0.0637], [Infinity, 0.0897]] },
  { slug: "oregon-state-income-tax-est", region: "Oregon", note: "Single filer approx OR progressive brackets", stdDed: 2745, effBrackets: [[4300, 0.0475], [10750, 0.0675], [125000, 0.0875], [Infinity, 0.099]] },
  { slug: "minnesota-state-income-tax-est", region: "Minnesota", note: "Single filer approx MN progressive brackets", stdDed: 14575, effBrackets: [[31690, 0.0535], [104090, 0.068], [193240, 0.0785], [Infinity, 0.0985]] },
  { slug: "virginia-state-income-tax-est", region: "Virginia", note: "Single filer approx VA brackets", stdDed: 8500, effBrackets: [[3000, 0.02], [5000, 0.03], [17000, 0.05], [Infinity, 0.0575]] },
  { slug: "maryland-state-income-tax-est", region: "Maryland", note: "Single filer approx MD state brackets (excl. county)", stdDed: 2550, effBrackets: [[1000, 0.02], [2000, 0.03], [3000, 0.04], [100000, 0.0475], [125000, 0.05], [Infinity, 0.0575]] },
  { slug: "connecticut-state-income-tax-est", region: "Connecticut", note: "Single filer approx CT brackets", stdDed: 0, effBrackets: [[10000, 0.02], [50000, 0.045], [100000, 0.055], [200000, 0.06], [Infinity, 0.0699]] },
  { slug: "wisconsin-state-income-tax-est", region: "Wisconsin", note: "Single filer approx WI brackets", stdDed: 13230, effBrackets: [[14320, 0.035], [28640, 0.044], [315310, 0.053], [Infinity, 0.0765]] },
  { slug: "british-columbia-provincial-tax-est", region: "British Columbia", note: "BC provincial brackets (excl. Federal tax)", stdDed: 12580, effBrackets: [[47937, 0.0506], [95875, 0.077], [110076, 0.105], [133664, 0.1229], [Infinity, 0.147]], currency: "C$" },
];

const regionTools: CalcToolDef[] = REGIONS.map((reg) =>
  calcDef({
    slug: reg.slug,
    hub: "finance",
    title: `${reg.region} Income Tax Estimator`,
    description: `Estimate ${reg.region} progressive income tax and effective rate (${reg.note}).`,
    keywords: [`${reg.region.toLowerCase()} income tax calculator`, `${reg.region.toLowerCase()} state tax`],
    fields: [numField("gross", `Annual Gross Income (${reg.currency || "$"})`, 95000, { min: 0, max: 5e6 })],
    disclaimer: `${reg.note}; estimate only, excludes local/county surtaxes and payroll taxes.`,
    compute(v) {
      const g = Math.max(0, n(v.gross, 95000));
      const taxable = Math.max(0, g - reg.stdDed);
      let tax = 0, prev = 0;
      for (const [cap, rate] of reg.effBrackets) {
        if (taxable > prev) {
          tax += (Math.min(taxable, cap) - prev) * rate;
          prev = cap;
        }
      }
      const cur = reg.currency || "$";
      return {
        primary: { label: `Estimated ${reg.region} Tax`, value: `${cur}${fmtNum(tax, 0)}` },
        metrics: [{ label: "Effective Rate on Gross", value: fmtPct(g > 0 ? (tax / g) * 100 : 0, 2) }],
      };
    },
  })
);

export const calc: CalcToolDef[] = [
  ...regionTools,
  calcDef({
    slug: "debt-to-ebitda-leverage-calc",
    hub: "finance",
    title: "Net Debt / EBITDA Corporate Leverage Ratio Calculator",
    description: "Calculate Net Debt and Net Debt / EBITDA multiple to assess corporate credit capacity and M&A leverage.",
    keywords: ["net debt to ebitda", "corporate leverage ratio", "credit analysis"],
    fields: [
      numField("totalDebtM", "Total Debt ($M)", 350, { min: 0, max: 1e8 }),
      numField("cashM", "Cash & Equivalents ($M)", 80, { min: 0, max: 1e8 }),
      numField("ebitdaM", "Annual EBITDA ($M)", 90, { min: 0.1, max: 1e8 }),
    ],
    compute(v) {
      const netDebt = n(v.totalDebtM, 350) - Math.max(0, n(v.cashM, 80));
      const mult = netDebt / Math.max(0.1, n(v.ebitdaM, 90));
      return {
        primary: { label: "Net Debt / EBITDA", value: `${fmtNum(mult, 2)}×` },
        metrics: [{ label: "Net Debt", value: `$${fmtNum(netDebt, 1)}M` }],
      };
    },
  }),
  calcDef({
    slug: "dividend-coverage-payout-ratio-calc",
    hub: "finance",
    title: "Dividend Coverage Ratio & Payout Ratio Safety Calc",
    description: "Check dividend sustainability using EPS / DPS coverage ratio and Dividend Payout %.",
    keywords: ["dividend coverage ratio", "payout ratio calculator", "dividend safety"],
    fields: [
      numField("eps", "Annual EPS or FCF/Share ($)", 5.2, { min: 0.01, max: 1e5, step: 0.1 }),
      numField("dps", "Annual Dividend per Share ($)", 2.1, { min: 0.01, max: 1e5, step: 0.1 }),
    ],
    compute(v) {
      const eps = Math.max(0.01, n(v.eps, 5.2)), dps = Math.max(0.01, n(v.dps, 2.1));
      const cov = eps / dps;
      const payout = (dps / eps) * 100;
      return {
        primary: { label: "Dividend Coverage Ratio", value: `${fmtNum(cov, 2)}×` },
        metrics: [
          { label: "Payout Ratio", value: fmtPct(payout, 1) },
          { label: "Safety Signal", value: cov >= 2 ? "Safe (≥ 2.0×)" : cov >= 1.2 ? "Adequate (1.2×–1.9×)" : "At Risk (< 1.2×)" },
        ],
      };
    },
  }),
  calcDef({
    slug: "yield-curve-10y-2y-spread-calc",
    hub: "finance",
    title: "Treasury Yield Curve 10Y−2Y Spread (bps) Calculator",
    description: "Compute the 10-Year minus 2-Year government bond yield spread in basis points (bps) to check curve inversion.",
    keywords: ["10y 2y yield spread", "yield curve inversion", "macroeconomics"],
    fields: [
      numField("y10", "10-Year Treasury Yield (%)", 4.35, { min: -2, max: 20, step: 0.05 }),
      numField("y2", "2-Year Treasury Yield (%)", 4.15, { min: -2, max: 20, step: 0.05 }),
    ],
    compute(v) {
      const spreadBps = (n(v.y10, 4.35) - n(v.y2, 4.15)) * 100;
      return {
        primary: { label: "10Y − 2Y Yield Spread", value: `${fmtNum(spreadBps, 0)} bps` },
        metrics: [{ label: "Curve Shape", value: spreadBps < 0 ? "Inverted (< 0 bps)" : spreadBps < 25 ? "Flat (0–25 bps)" : "Normal / Steep" }],
      };
    },
  }),
  calcDef({
    slug: "annuity-due-vs-ordinary-fv-calc",
    hub: "finance",
    title: "Annuity Due vs Ordinary Annuity Future Value Calc",
    description: "Compare Future Value when payments occur at the beginning of each period (Annuity Due) vs end (Ordinary).",
    keywords: ["annuity due calculator", "ordinary annuity fv", "finance"],
    fields: [
      numField("pmt", "Annual Payment ($)", 5000, { min: 1, max: 1e9 }),
      numField("ratePct", "Annual Interest Rate (%)", 7, { min: 0.1, max: 50, step: 0.25 }),
      numField("years", "Number of Years", 15, { min: 1, max: 60 }),
    ],
    compute(v) {
      const p = Math.max(1, n(v.pmt, 5000));
      const r = Math.max(0.001, n(v.ratePct, 7) / 100);
      const y = Math.max(1, n(v.years, 15));
      const ordFv = p * ((Math.pow(1 + r, y) - 1) / r);
      const dueFv = ordFv * (1 + r);
      return {
        primary: { label: "Annuity Due FV (Start of Year)", value: fmtUsd(dueFv, 0) },
        metrics: [
          { label: "Ordinary Annuity FV (End of Year)", value: fmtUsd(ordFv, 0) },
          { label: "Timing Bonus", value: fmtUsd(dueFv - ordFv, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "arm-mortgage-rate-shock-payment-calc",
    hub: "finance",
    title: "Adjustable-Rate Mortgage (ARM) Rate Cap Shock Calc",
    description: "Stress-test your Adjustable-Rate Mortgage monthly payment if rates reset upward by +2% or to the lifetime cap.",
    keywords: ["arm mortgage calculator", "rate reset payment", "adjustable rate"],
    fields: [
      numField("balance", "Remaining Loan Balance ($)", 380000, { min: 1000, max: 1e8 }),
      numField("currRate", "Current Teaser Rate (%)", 5.25, { min: 1, max: 18, step: 0.125 }),
      numField("resetRate", "Reset / Stress Rate (%)", 7.25, { min: 1, max: 20, step: 0.125 }),
      numField("remYears", "Remaining Years", 25, { min: 1, max: 40 }),
    ],
    compute(v) {
      const L = Math.max(1000, n(v.balance, 380000));
      const mos = Math.max(12, Math.round(n(v.remYears, 25) * 12));
      const pmt = (rPct: number) => {
        const r = Math.max(0.001, rPct) / 100 / 12;
        return (L * r * Math.pow(1 + r, mos)) / (Math.pow(1 + r, mos) - 1);
      };
      const p1 = pmt(n(v.currRate, 5.25)), p2 = pmt(n(v.resetRate, 7.25));
      return {
        primary: { label: "Reset Monthly P&I Payment", value: fmtUsd(p2, 2) },
        metrics: [
          { label: "Current Monthly P&I", value: fmtUsd(p1, 2) },
          { label: "Monthly Payment Shock", value: `+${fmtUsd(Math.max(0, p2 - p1), 2)}/mo` },
        ],
      };
    },
  }),
];
