import { calcDef, numField, n, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "quick-ratio-acid-test-liquidity-calc",
    hub: "finance",
    title: "Quick Ratio (Acid-Test) & Current Ratio Calculator",
    description: "Measure short-term corporate liquidity using Current Ratio and Quick Ratio (excluding inventory).",
    keywords: ["quick ratio calculator", "acid test ratio", "balance sheet liquidity"],
    fields: [
      numField("currAssets", "Total Current Assets ($)", 450000, { min: 0, max: 1e12 }),
      numField("inventory", "Inventory ($)", 120000, { min: 0, max: 1e12 }),
      numField("currLiab", "Total Current Liabilities ($)", 220000, { min: 1, max: 1e12 }),
    ],
    compute(v) {
      const ca = Math.max(0, n(v.currAssets, 450000));
      const inv = Math.min(ca, Math.max(0, n(v.inventory, 120000)));
      const cl = Math.max(1, n(v.currLiab, 220000));
      return {
        primary: { label: "Quick Ratio (Acid-Test)", value: `${fmtNum((ca - inv) / cl, 2)}×` },
        metrics: [{ label: "Current Ratio", value: `${fmtNum(ca / cl, 2)}×` }],
      };
    },
  }),
  calcDef({
    slug: "cash-conversion-cycle-ccc-calc",
    hub: "finance",
    title: "Cash Conversion Cycle (CCC = DIO + DSO − DPO) Calc",
    description: "Calculate how many days cash is tied up in inventory and receivables before supplier payables are settled.",
    keywords: ["cash conversion cycle calculator", "dio dso dpo", "working capital"],
    fields: [
      numField("dio", "Days Inventory Outstanding (DIO)", 45, { min: 0, max: 365 }),
      numField("dso", "Days Sales Outstanding (DSO)", 32, { min: 0, max: 365 }),
      numField("dpo", "Days Payable Outstanding (DPO)", 38, { min: 0, max: 365 }),
    ],
    compute(v) {
      const ccc = n(v.dio, 45) + n(v.dso, 32) - n(v.dpo, 38);
      return {
        primary: { label: "Cash Conversion Cycle", value: `${fmtNum(ccc, 1)} days` },
        metrics: [{ label: "Interpretation", value: ccc < 0 ? "Negative CCC (Vendor-Financed)" : "Positive CCC (Cash Needed)" }],
      };
    },
  }),
  calcDef({
    slug: "roic-vs-wacc-value-spread-calc",
    hub: "finance",
    title: "Return on Invested Capital (ROIC) & Economic Spread Calc",
    description: "Compute NOPAT / Invested Capital and compare ROIC against WACC to measure economic value creation.",
    keywords: ["roic calculator", "return on invested capital", "economic value added"],
    fields: [
      numField("nopat", "Annual NOPAT ($M)", 85, { min: -1e6, max: 1e8 }),
      numField("invCap", "Total Invested Capital ($M)", 500, { min: 1, max: 1e8 }),
      numField("waccPct", "Company WACC (%)", 9.5, { min: 0.5, max: 40, step: 0.25 }),
    ],
    compute(v) {
      const roic = (n(v.nopat, 85) / Math.max(1, n(v.invCap, 500))) * 100;
      const spread = roic - n(v.waccPct, 9.5);
      return {
        primary: { label: "ROIC", value: fmtPct(roic, 2) },
        metrics: [{ label: "ROIC − WACC Spread", value: fmtPct(spread, 2) }],
      };
    },
  }),
  calcDef({
    slug: "continuous-compounding-pert-calc",
    hub: "finance",
    title: "Continuous Compounding (A = P·e^(r·t)) Calculator",
    description: "Calculate future value under continuous compounding for quantitative finance and theoretical yield benchmarks.",
    keywords: ["continuous compounding calculator", "pert formula", "exponential interest"],
    fields: [
      numField("p", "Principal P ($)", 10000, { min: 1, max: 1e10 }),
      numField("rPct", "Annual Rate r (%)", 6, { min: 0, max: 100, step: 0.25 }),
      numField("t", "Time t (Years)", 10, { min: 0.1, max: 100 }),
    ],
    compute(v) {
      const p = Math.max(1, n(v.p, 10000));
      const r = Math.max(0, n(v.rPct, 6) / 100);
      const t = Math.max(0.1, n(v.t, 10));
      const fv = p * Math.exp(r * t);
      return {
        primary: { label: "Future Value (Continuous)", value: fmtUsd(fv, 2) },
        metrics: [{ label: "Effective Annual Yield (e^r − 1)", value: fmtPct((Math.exp(r) - 1) * 100, 3) }],
      };
    },
  }),
  calcDef({
    slug: "sinking-fund-monthly-deposit-calc",
    hub: "finance",
    title: "Sinking Fund Monthly Savings Goal Calculator",
    description: "Calculate fixed monthly deposit needed to accumulate a target future lump sum at a given annual return.",
    keywords: ["sinking fund calculator", "savings goal monthly deposit", "future value annuity"],
    fields: [
      numField("goal", "Target Future Sum ($)", 100000, { min: 100, max: 1e10 }),
      numField("ratePct", "Annual Interest Rate (%)", 6.5, { min: 0, max: 30, step: 0.25 }),
      numField("years", "Years to Goal", 8, { min: 1, max: 60 }),
    ],
    compute(v) {
      const fv = Math.max(100, n(v.goal, 100000));
      const rMo = n(v.ratePct, 6.5) / 100 / 12;
      const mos = Math.max(1, Math.round(n(v.years, 8) * 12));
      const pmt = rMo > 0 ? (fv * rMo) / (Math.pow(1 + rMo, mos) - 1) : fv / mos;
      return {
        primary: { label: "Required Monthly Deposit", value: fmtUsd(pmt, 2) },
        metrics: [{ label: "Total Principal Contributed", value: fmtUsd(pmt * mos, 0) }],
      };
    },
  }),
  calcDef({
    slug: "double-declining-depreciation-calc",
    hub: "finance",
    title: "Double-Declining Balance vs Straight-Line Depreciation",
    description: "Compare Year 1 & Year 2 accelerated Double-Declining Balance (DDB) depreciation against Straight-Line.",
    keywords: ["double declining depreciation", "accounting depreciation", "asset book value"],
    fields: [
      numField("cost", "Asset Cost ($)", 50000, { min: 100, max: 1e9 }),
      numField("salvage", "Salvage Value ($)", 5000, { min: 0, max: 1e9 }),
      numField("lifeYrs", "Useful Life (Years)", 5, { min: 2, max: 50 }),
    ],
    compute(v) {
      const c = Math.max(100, n(v.cost, 50000));
      const s = Math.min(c, Math.max(0, n(v.salvage, 5000)));
      const life = Math.max(2, Math.round(n(v.lifeYrs, 5)));
      const sl = (c - s) / life;
      const ddbRate = 2 / life;
      const ddb1 = Math.min(c - s, c * ddbRate);
      const ddb2 = Math.min(c - s - ddb1, (c - ddb1) * ddbRate);
      return {
        primary: { label: "DDB Year 1 Depreciation", value: fmtUsd(ddb1, 0) },
        metrics: [
          { label: "DDB Year 2 Depreciation", value: fmtUsd(ddb2, 0) },
          { label: "Straight-Line Annual", value: fmtUsd(sl, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "us-self-employment-tax-15-3-calc",
    hub: "finance",
    title: "US Self-Employment Tax (15.3% SE Tax) Estimator",
    description: "Estimate US Social Security (12.4% up to wage base) + Medicare (2.9%) tax on 92.35% of net Schedule C profit.",
    keywords: ["self employment tax calculator", "1099 tax 15.3", "schedule c se tax"],
    fields: [numField("netProfit", "Net Schedule C Profit ($)", 90000, { min: 0, max: 5e6 })],
    disclaimer: "Applies 92.35% multiplier and $176,100 Social Security wage base; excludes income tax and QBI deduction.",
    compute(v) {
      const net = Math.max(0, n(v.netProfit, 90000));
      const seBase = net * 0.9235;
      const ss = Math.min(seBase, 176100) * 0.124;
      const med = seBase * 0.029 + Math.max(0, seBase - 200000) * 0.009;
      const total = ss + med;
      return {
        primary: { label: "Estimated SE Tax", value: fmtUsd(total, 0) },
        metrics: [
          { label: "Deductible Half (50% SE)", value: fmtUsd(total / 2, 0) },
          { label: "Quarterly Estimated Payment", value: fmtUsd(total / 4, 0) },
        ],
      };
    },
  }),
];
