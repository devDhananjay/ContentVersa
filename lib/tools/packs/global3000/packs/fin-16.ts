import { calcDef, numField, n, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import { normalCdf } from "../engine-helpers";
import type { CalcToolDef } from "../../../verse-types";

interface StateFlatTax {
  slug: string;
  state: string;
  ratePct: number;
}

const US_FLAT_STATES: StateFlatTax[] = [
  { slug: "arizona-flat-income-tax-2-5-calc", state: "Arizona", ratePct: 2.5 },
  { slug: "colorado-flat-income-tax-4-4-calc", state: "Colorado", ratePct: 4.4 },
  { slug: "georgia-flat-income-tax-5-39-calc", state: "Georgia", ratePct: 5.39 },
  { slug: "idaho-flat-income-tax-5-695-calc", state: "Idaho", ratePct: 5.695 },
  { slug: "illinois-flat-income-tax-4-95-calc", state: "Illinois", ratePct: 4.95 },
  { slug: "indiana-flat-income-tax-3-0-calc", state: "Indiana", ratePct: 3.0 },
  { slug: "iowa-flat-income-tax-3-8-calc", state: "Iowa", ratePct: 3.8 },
  { slug: "kentucky-flat-income-tax-4-0-calc", state: "Kentucky", ratePct: 4.0 },
  { slug: "massachusetts-flat-income-tax-5-0-calc", state: "Massachusetts", ratePct: 5.0 },
  { slug: "michigan-flat-income-tax-4-25-calc", state: "Michigan", ratePct: 4.25 },
  { slug: "north-carolina-flat-income-tax-4-25-calc", state: "North Carolina", ratePct: 4.25 },
  { slug: "pennsylvania-flat-income-tax-3-07-calc", state: "Pennsylvania", ratePct: 3.07 },
  { slug: "utah-flat-income-tax-4-55-calc", state: "Utah", ratePct: 4.55 },
];

const stateTaxTools: CalcToolDef[] = US_FLAT_STATES.map((st) =>
  calcDef({
    slug: st.slug,
    hub: "finance",
    title: `${st.state} State Income Tax (${st.ratePct}% Flat Rate) Estimator`,
    description: `Estimate ${st.state} state income tax withholding and monthly net pay at the ${st.ratePct}% flat state rate.`,
    keywords: [`${st.state.toLowerCase()} income tax calculator`, `${st.state.toLowerCase()} state tax`, "us paycheck"],
    fields: [numField("taxableUsd", `Taxable Annual Income ($)`, 85000, { min: 0, max: 1e8 })],
    disclaimer: `Applies ${st.state}'s ${st.ratePct}% flat state rate; excludes state personal exemptions/local surtaxes.`,
    compute(v) {
      const inc = Math.max(0, n(v.taxableUsd, 85000));
      const tax = inc * (st.ratePct / 100);
      return {
        primary: { label: `${st.state} State Tax`, value: fmtUsd(tax, 0) },
        metrics: [
          { label: "Monthly State Tax", value: fmtUsd(tax / 12, 0) },
          { label: "After-State-Tax Income", value: fmtUsd(inc - tax, 0) },
        ],
      };
    },
  })
);

export const calc: CalcToolDef[] = [
  ...stateTaxTools,
  calcDef({
    slug: "fix-and-flip-70-rule-mao-calc",
    hub: "finance",
    title: "Real Estate Fix & Flip 70% Rule Max Allowable Offer (MAO)",
    description: "Calculate Maximum Allowable Offer (MAO = ARV × 70% − Rehab Costs) for house flipping deals.",
    keywords: ["70 percent rule calculator", "fix and flip mao", "real estate wholesaling"],
    fields: [
      numField("arv", "After-Repair Value (ARV $)", 350000, { min: 10000, max: 1e8 }),
      numField("rehab", "Estimated Rehab / Repair Budget ($)", 55000, { min: 0, max: 1e7 }),
    ],
    compute(v) {
      const arv = Math.max(10000, n(v.arv, 350000));
      const rehab = Math.max(0, n(v.rehab, 55000));
      const mao = arv * 0.7 - rehab;
      return {
        primary: { label: "Max Allowable Offer (MAO)", value: fmtUsd(mao, 0) },
        metrics: [{ label: "30% Margin + Closing Buffer", value: fmtUsd(arv * 0.3, 0) }],
      };
    },
  }),
  calcDef({
    slug: "brrrr-refinance-cash-out-calc",
    hub: "finance",
    title: "BRRRR Real Estate Refinance Cash-Out & Leftover Equity",
    description: "Calculate cash pulled out on a 75% LTV BRRRR refinance and how much capital remains trapped in the deal.",
    keywords: ["brrrr calculator", "cash out refinance", "rental investing"],
    fields: [
      numField("allInCost", "Purchase + Rehab + Closing ($)", 220000, { min: 10000, max: 1e8 }),
      numField("arv", "Appraised After-Repair Value ($)", 310000, { min: 10000, max: 1e8 }),
      numField("ltvPct", "Refinance LTV (%)", 75, { min: 50, max: 85 }),
    ],
    compute(v) {
      const cost = Math.max(10000, n(v.allInCost, 220000));
      const arv = Math.max(10000, n(v.arv, 310000));
      const newLoan = arv * (Math.max(50, n(v.ltvPct, 75)) / 100);
      const cashLeft = Math.max(0, cost - newLoan);
      return {
        primary: { label: "New Refinance Loan", value: fmtUsd(newLoan, 0) },
        metrics: [
          { label: "Cash Left in Deal", value: cashLeft === 0 ? "$0 (Infinite Return!)" : fmtUsd(cashLeft, 0) },
          { label: "Retained Equity", value: fmtUsd(arv - newLoan, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "startup-post-money-safe-dilution-calc",
    hub: "finance",
    title: "Startup Post-Money SAFE Dilution & Ownership Calculator",
    description: "Calculate investor ownership % and founder dilution when raising on a YC Post-Money SAFE valuation cap.",
    keywords: ["post money safe calculator", "yc safe dilution", "startup fundraising"],
    fields: [
      numField("raised", "SAFE Amount Raised ($)", 1000000, { min: 10000, max: 1e9 }),
      numField("postCap", "Post-Money Valuation Cap ($)", 10000000, { min: 100000, max: 1e10 }),
      numField("preFounderPct", "Founder Ownership Before SAFE (%)", 90, { min: 1, max: 100 }),
    ],
    compute(v) {
      const cap = Math.max(100000, n(v.postCap, 10000000));
      const invPct = Math.min(99, (Math.max(10000, n(v.raised, 1000000)) / cap) * 100);
      const postFounder = Math.max(1, n(v.preFounderPct, 90)) * (1 - invPct / 100);
      return {
        primary: { label: "SAFE Investor Ownership", value: fmtPct(invPct, 2) },
        metrics: [{ label: "Founder Ownership Post-SAFE", value: fmtPct(postFounder, 2) }],
      };
    },
  }),
  calcDef({
    slug: "parametric-var-95-portfolio-calc",
    hub: "finance",
    title: "Parametric Value at Risk (VaR 95% / 99%) Calculator",
    description: "Estimate 1-day and 10-day portfolio Value at Risk using normal volatility z-scores (1.645 / 2.326).",
    keywords: ["value at risk calculator", "var 95 portfolio", "quantitative risk"],
    fields: [
      numField("portVal", "Portfolio Value ($)", 250000, { min: 100, max: 1e11 }),
      numField("dailyVolPct", "Daily Portfolio Volatility σ (%)", 1.2, { min: 0.05, max: 20, step: 0.05 }),
      numField("confPct", "Confidence Level (95 or 99%)", 95, { min: 90, max: 99.9 }),
    ],
    compute(v) {
      const pv = Math.max(100, n(v.portVal, 250000));
      const sig = Math.max(0.05, n(v.dailyVolPct, 1.2)) / 100;
      const conf = n(v.confPct, 95);
      const z = conf >= 99 ? 2.3263 : 1.6449;
      const var1d = pv * sig * z;
      const var10d = var1d * Math.sqrt(10);
      return {
        primary: { label: `1-Day VaR (${conf}%)`, value: fmtUsd(var1d, 0) },
        metrics: [
          { label: "10-Day Regulatory VaR", value: fmtUsd(var10d, 0) },
          { label: "Prob of Exceeding VaR", value: fmtPct((1 - normalCdf(z)) * 100, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "margin-call-trigger-price-calc",
    hub: "finance",
    title: "Stock Margin Call Trigger Price Calculator",
    description: "Calculate the exact stock price drop that triggers a brokerage maintenance margin call (25% or 30%).",
    keywords: ["margin call calculator", "maintenance margin price", "leveraged trading"],
    fields: [
      numField("buyPrice", "Stock Entry Price ($)", 100, { min: 0.1, max: 1e6 }),
      numField("initMarginPct", "Initial Margin Paid (%)", 50, { min: 25, max: 90 }),
      numField("maintPct", "Maintenance Margin Requirement (%)", 30, { min: 15, max: 60 }),
    ],
    compute(v) {
      const p0 = Math.max(0.1, n(v.buyPrice, 100));
      const im = Math.max(25, n(v.initMarginPct, 50)) / 100;
      const mm = Math.min(0.8, Math.max(0.15, n(v.maintPct, 30) / 100));
      const debtPerShare = p0 * (1 - im);
      const callPrice = debtPerShare / (1 - mm);
      const dropPct = ((p0 - callPrice) / p0) * 100;
      return {
        primary: { label: "Margin Call Trigger Price", value: fmtUsd(callPrice, 2) },
        metrics: [{ label: "Buffer Before Margin Call", value: fmtPct(Math.max(0, dropPct), 1) }],
      };
    },
  }),
  calcDef({
    slug: "invoice-factoring-effective-apr-calc",
    hub: "finance",
    title: "Invoice Factoring Fee & Effective Annual APR Calculator",
    description: "Convert a 30-day or 45-day B2B invoice factoring discount fee into true annualized APR cost.",
    keywords: ["invoice factoring calculator", "receivables financing apr", "b2b cashflow"],
    fields: [
      numField("invAmt", "Invoice Face Amount ($)", 50000, { min: 100, max: 1e9 }),
      numField("advancePct", "Advance Rate (%)", 85, { min: 50, max: 98 }),
      numField("feePct", "Total Factoring Fee (% of Invoice)", 3.0, { min: 0.2, max: 20, step: 0.25 }),
      numField("daysOut", "Days Until Customer Pays", 45, { min: 5, max: 180 }),
    ],
    compute(v) {
      const inv = Math.max(100, n(v.invAmt, 50000));
      const adv = inv * (Math.max(50, n(v.advancePct, 85)) / 100);
      const fee = inv * (Math.max(0.2, n(v.feePct, 3.0)) / 100);
      const days = Math.max(5, n(v.daysOut, 45));
      const apr = (fee / adv) * (365 / days) * 100;
      return {
        primary: { label: "Effective Factoring APR", value: fmtPct(apr, 1) },
        metrics: [
          { label: "Upfront Cash Advance", value: fmtUsd(adv, 0) },
          { label: "Factoring Fee Cost", value: fmtUsd(fee, 0) },
        ],
      };
    },
  }),
];
