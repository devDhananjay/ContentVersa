import { calcDef, numField, n, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "car-20-4-10-affordability-calc",
    hub: "finance",
    title: "20/4/10 Car Affordability & Monthly Payment Calculator",
    description: "Check vehicle affordability using the 20% down, ≤4-year loan, ≤10% of gross monthly income rule.",
    keywords: ["20 4 10 car rule", "car affordability calculator", "auto loan budget"],
    fields: [
      numField("grossMo", "Gross Monthly Income ($)", 6500, { min: 500, max: 1e6 }),
      numField("carPrice", "Vehicle Out-the-Door Price ($)", 32000, { min: 1000, max: 500000 }),
      numField("downPct", "Down Payment (%)", 20, { min: 0, max: 80 }),
      numField("aprPct", "Auto Loan APR (%)", 6.5, { min: 0, max: 30, step: 0.25 }),
    ],
    compute(v) {
      const inc = Math.max(500, n(v.grossMo, 6500));
      const price = Math.max(1000, n(v.carPrice, 32000));
      const loan = price * (1 - Math.min(80, Math.max(0, n(v.downPct, 20))) / 100);
      const r = Math.max(0.0001, n(v.aprPct, 6.5) / 100 / 12);
      const pmt = (loan * r * Math.pow(1 + r, 48)) / (Math.pow(1 + r, 48) - 1);
      const pctInc = (pmt / inc) * 100;
      return {
        primary: { label: "48-Month Auto Payment", value: fmtUsd(pmt, 0) },
        metrics: [
          { label: "% of Gross Income", value: fmtPct(pctInc, 1) },
          { label: "Max 10% Rule Payment", value: fmtUsd(inc * 0.1, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "credit-utilization-ratio-paydown-calc",
    hub: "finance",
    title: "Credit Card Utilization Ratio & 10%/30% Target Paydown",
    description: "Calculate credit utilization % and exact payment needed to drop below the 30% or 10% credit score threshold.",
    keywords: ["credit utilization calculator", "credit score 30 percent rule", "card paydown"],
    fields: [
      numField("totalBalance", "Total Card Balances ($)", 4200, { min: 0, max: 1e7 }),
      numField("totalLimit", "Total Credit Limits ($)", 10000, { min: 100, max: 1e7 }),
    ],
    compute(v) {
      const bal = Math.max(0, n(v.totalBalance, 4200));
      const lim = Math.max(100, n(v.totalLimit, 10000));
      const util = (bal / lim) * 100;
      return {
        primary: { label: "Current Credit Utilization", value: fmtPct(util, 1) },
        metrics: [
          { label: "Paydown to Reach 30%", value: fmtUsd(Math.max(0, bal - lim * 0.3), 0) },
          { label: "Paydown to Reach 10%", value: fmtUsd(Math.max(0, bal - lim * 0.1), 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "mortgage-dti-front-back-ratio-calc",
    hub: "finance",
    title: "Mortgage Debt-to-Income (Front-End & Back-End DTI) Calc",
    description: "Check mortgage qualification by computing Front-End (Housing) and Back-End (Total Debt) DTI percentages.",
    keywords: ["dti calculator", "debt to income ratio", "mortgage qualification"],
    fields: [
      numField("grossMo", "Gross Monthly Income ($)", 8500, { min: 500, max: 1e7 }),
      numField("housingPmt", "Proposed Housing PITI ($)", 2200, { min: 0, max: 1e6 }),
      numField("otherDebt", "Other Monthly Debt Minimums ($)", 650, { min: 0, max: 1e6 }),
    ],
    compute(v) {
      const inc = Math.max(500, n(v.grossMo, 8500));
      const h = Math.max(0, n(v.housingPmt, 2200));
      const o = Math.max(0, n(v.otherDebt, 650));
      const front = (h / inc) * 100;
      const back = ((h + o) / inc) * 100;
      return {
        primary: { label: "Back-End DTI (Total Debt)", value: fmtPct(back, 1) },
        metrics: [
          { label: "Front-End DTI (Housing)", value: fmtPct(front, 1) },
          { label: "28/36 Guideline", value: front <= 28 && back <= 36 ? "Within 28/36 Standard" : back <= 43 ? "QM Limit (≤ 43%)" : "High DTI (> 43%)" },
        ],
      };
    },
  }),
  calcDef({
    slug: "capm-expected-return-beta-calc",
    hub: "finance",
    title: "CAPM Cost of Equity & Expected Return Calculator",
    description: "Compute Capital Asset Pricing Model expected return E(R) = R_f + β·(R_m − R_f).",
    keywords: ["capm calculator", "cost of equity beta", "expected return"],
    fields: [
      numField("rfPct", "Risk-Free Rate R_f (%)", 4.2, { min: 0, max: 20, step: 0.1 }),
      numField("beta", "Stock Beta (β)", 1.25, { min: -2, max: 5, step: 0.05 }),
      numField("rmPct", "Expected Market Return R_m (%)", 9.5, { min: 0, max: 30, step: 0.25 }),
    ],
    compute(v) {
      const rf = n(v.rfPct, 4.2);
      const beta = n(v.beta, 1.25);
      const rm = n(v.rmPct, 9.5);
      const er = rf + beta * (rm - rf);
      return {
        primary: { label: "CAPM Expected Return", value: fmtPct(er, 2) },
        metrics: [{ label: "Equity Risk Premium (β·ERP)", value: fmtPct(beta * (rm - rf), 2) }],
      };
    },
  }),
  calcDef({
    slug: "municipal-bond-tax-equivalent-yield-calc",
    hub: "finance",
    title: "Tax-Free Municipal Bond Equivalent Yield Calculator",
    description: "Compare a tax-exempt municipal bond yield against a taxable corporate/CD yield at your marginal tax bracket.",
    keywords: ["tax equivalent yield calculator", "muni bond yield", "tax bracket"],
    fields: [
      numField("muniPct", "Tax-Free Muni Yield (%)", 3.8, { min: 0.1, max: 20, step: 0.1 }),
      numField("taxPct", "Marginal Federal+State Tax Rate (%)", 32, { min: 0, max: 60 }),
    ],
    compute(v) {
      const y = Math.max(0.1, n(v.muniPct, 3.8));
      const t = Math.min(60, Math.max(0, n(v.taxPct, 32))) / 100;
      const tey = y / (1 - t);
      return {
        primary: { label: "Tax-Equivalent Yield", value: fmtPct(tey, 2) },
        metrics: [{ label: "Tax Shield Advantage", value: fmtPct(tey - y, 2) }],
      };
    },
  }),
  calcDef({
    slug: "stock-average-down-cost-basis-calc",
    hub: "finance",
    title: "Stock Average Down & Cost Basis Calculator",
    description: "Calculate new weighted average share price after buying additional shares at a lower or higher price.",
    keywords: ["stock average calculator", "average down cost basis", "share price"],
    fields: [
      numField("shares1", "Existing Shares Held", 100, { min: 0.001, max: 1e9 }),
      numField("price1", "Existing Avg Cost ($)", 150, { min: 0.001, max: 1e7 }),
      numField("shares2", "New Shares Purchased", 50, { min: 0.001, max: 1e9 }),
      numField("price2", "New Purchase Price ($)", 110, { min: 0.001, max: 1e7 }),
    ],
    compute(v) {
      const s1 = Math.max(0.001, n(v.shares1, 100)), p1 = Math.max(0.001, n(v.price1, 150));
      const s2 = Math.max(0.001, n(v.shares2, 50)), p2 = Math.max(0.001, n(v.price2, 110));
      const totShares = s1 + s2;
      const totCost = s1 * p1 + s2 * p2;
      return {
        primary: { label: "New Average Cost / Share", value: fmtUsd(totCost / totShares, 2) },
        metrics: [
          { label: "Total Shares", value: fmtNum(totShares, 2) },
          { label: "Total Cost Basis", value: fmtUsd(totCost, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "freelance-billable-hourly-rate-calc",
    hub: "finance",
    title: "Freelance / Consulting Hourly Rate Calculator",
    description: "Convert target annual take-home income, business overhead, PTO weeks, and billable utilization % into an hourly rate.",
    keywords: ["freelance hourly rate calculator", "consulting rate", "billable utilization"],
    fields: [
      numField("targetNet", "Target Annual Income ($)", 100000, { min: 5000, max: 1e7 }),
      numField("overhead", "Annual Overhead & Self-Emp Tax ($)", 28000, { min: 0, max: 1e7 }),
      numField("workWeeks", "Working Weeks / Year", 48, { min: 10, max: 52 }),
      numField("billableHrsWk", "Billable Hours / Week", 28, { min: 5, max: 70 }),
    ],
    compute(v) {
      const reqRev = Math.max(5000, n(v.targetNet, 100000)) + Math.max(0, n(v.overhead, 28000));
      const totHrs = Math.max(10, n(v.workWeeks, 48)) * Math.max(5, n(v.billableHrsWk, 28));
      const rate = reqRev / totHrs;
      return {
        primary: { label: "Recommended Hourly Rate", value: fmtUsd(rate, 2) },
        metrics: [
          { label: "Day Rate (8 hrs)", value: fmtUsd(rate * 8, 0) },
          { label: "Annual Billable Hours", value: `${fmtNum(totHrs, 0)} hrs` },
        ],
      };
    },
  }),
  calcDef({
    slug: "cd-ladder-blended-apy-calc",
    hub: "finance",
    title: "CD Ladder Blended APY & Annual Interest Calculator",
    description: "Compute average blended APY and annual interest across a 4-rung Certificate of Deposit (CD) ladder.",
    keywords: ["cd ladder calculator", "blended apy", "fixed income savings"],
    fields: [
      numField("rungAmt", "Amount per CD Rung ($)", 10000, { min: 100, max: 1e8 }),
      numField("apy1", "Rung 1 APY (%)", 4.6, { min: 0, max: 20, step: 0.1 }),
      numField("apy2", "Rung 2 APY (%)", 4.4, { min: 0, max: 20, step: 0.1 }),
      numField("apy3", "Rung 3 APY (%)", 4.2, { min: 0, max: 20, step: 0.1 }),
      numField("apy4", "Rung 4 APY (%)", 4.0, { min: 0, max: 20, step: 0.1 }),
    ],
    compute(v) {
      const amt = Math.max(100, n(v.rungAmt, 10000));
      const avgApy = (n(v.apy1, 4.6) + n(v.apy2, 4.4) + n(v.apy3, 4.2) + n(v.apy4, 4.0)) / 4;
      const totInt = amt * 4 * (avgApy / 100);
      return {
        primary: { label: "Blended Ladder APY", value: fmtPct(avgApy, 2) },
        metrics: [
          { label: "Total Ladder Principal", value: fmtUsd(amt * 4, 0) },
          { label: "Est. Annual Interest", value: fmtUsd(totInt, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "growing-perpetuity-valuation-calc",
    hub: "finance",
    title: "Growing Perpetuity Present Value (CF₁ / (r − g)) Calc",
    description: "Calculate present value of an infinite growing cash flow stream for terminal value and endowment planning.",
    keywords: ["perpetuity calculator", "terminal value", "dcf finance"],
    fields: [
      numField("cf1", "Next Period Cash Flow CF₁ ($)", 50000, { min: 1, max: 1e10 }),
      numField("rPct", "Discount Rate r (%)", 9, { min: 0.5, max: 50, step: 0.25 }),
      numField("gPct", "Perpetual Growth Rate g (%)", 2.5, { min: -5, max: 20, step: 0.25 }),
    ],
    compute(v) {
      const cf = Math.max(1, n(v.cf1, 50000));
      const g = n(v.gPct, 2.5) / 100;
      const r = Math.max(g + 0.005, n(v.rPct, 9) / 100);
      const pv = cf / (r - g);
      return {
        primary: { label: "Present Value", value: fmtUsd(pv, 0) },
        metrics: [{ label: "Implied Multiple", value: `${fmtNum(1 / (r - g), 2)}×` }],
      };
    },
  }),
];
