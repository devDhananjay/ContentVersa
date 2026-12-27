import { calcDef, numField, selField, n, s, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "cd-ladder-weighted-apy-calc",
    hub: "finance",
    title: "CD / Term Deposit Ladder Weighted APY Calculator",
    description: "Calculate blended APY and annual interest across a 3-rung Certificate of Deposit (CD) or term ladder.",
    keywords: ["cd ladder calculator", "blended apy", "term deposit ladder"],
    fields: [
      numField("amt1", "Rung 1 Amount ($)", 10000, { min: 0, max: 1e8 }),
      numField("apy1", "Rung 1 APY (%)", 4.4, { min: 0, max: 30, step: 0.05 }),
      numField("amt2", "Rung 2 Amount ($)", 10000, { min: 0, max: 1e8 }),
      numField("apy2", "Rung 2 APY (%)", 4.7, { min: 0, max: 30, step: 0.05 }),
      numField("amt3", "Rung 3 Amount ($)", 10000, { min: 0, max: 1e8 }),
      numField("apy3", "Rung 3 APY (%)", 5.0, { min: 0, max: 30, step: 0.05 }),
    ],
    compute(v) {
      const a1 = Math.max(0, n(v.amt1, 10000)), a2 = Math.max(0, n(v.amt2, 10000)), a3 = Math.max(0, n(v.amt3, 10000));
      const total = a1 + a2 + a3;
      const interest = a1 * (n(v.apy1, 4.4) / 100) + a2 * (n(v.apy2, 4.7) / 100) + a3 * (n(v.apy3, 5) / 100);
      return {
        primary: { label: "Blended Portfolio APY", value: fmtPct(total > 0 ? (interest / total) * 100 : 0, 2) },
        metrics: [{ label: "Est. Annual Interest", value: fmtUsd(interest, 2) }],
      };
    },
  }),
  calcDef({
    slug: "zero-coupon-bond-present-value-calc",
    hub: "finance",
    title: "Zero-Coupon Bond Fair Price & Implied Yield Calculator",
    description: "Determine the present value of a zero-coupon bond discounted semi-annually to maturity.",
    keywords: ["zero coupon bond calculator", "strip bond price", "present value bond"],
    fields: [
      numField("face", "Maturity Par Value ($)", 1000, { min: 10, max: 1e8 }),
      numField("ytmPct", "Required Annual YTM (%)", 5.2, { min: 0, max: 40, step: 0.1 }),
      numField("years", "Years to Maturity", 10, { min: 0.5, max: 50, step: 0.5 }),
    ],
    compute(v) {
      const F = Math.max(10, n(v.face, 1000));
      const r = Math.max(0, n(v.ytmPct, 5.2) / 100);
      const yrs = Math.max(0.5, n(v.years, 10));
      const pv = F / (1 + r / 2) ** (2 * yrs);
      return {
        primary: { label: "Fair Present Value", value: fmtUsd(pv, 2) },
        metrics: [{ label: "Total Implied Gain at Maturity", value: fmtUsd(F - pv, 2) }],
      };
    },
  }),
  calcDef({
    slug: "iron-condor-max-profit-risk-calc",
    hub: "finance",
    title: "Options Iron Condor Max Profit, Max Risk & Breakeven Calculator",
    description: "Calculate max credit, max loss, risk-reward ratio, and upper/lower breakevens for an Iron Condor.",
    keywords: ["iron condor calculator", "options spread risk", "credit spread"],
    fields: [
      numField("wingWidth", "Wing Width ($)", 5, { min: 0.5, max: 500 }),
      numField("netCredit", "Net Credit Received ($/share)", 1.65, { min: 0.01, max: 500, step: 0.05 }),
      numField("shortPut", "Short Put Strike ($)", 95, { min: 1, max: 1e6 }),
      numField("shortCall", "Short Call Strike ($)", 110, { min: 1, max: 1e6 }),
      numField("contracts", "Contracts (100 shares each)", 2, { min: 1, max: 1000 }),
    ],
    compute(v) {
      const w = Math.max(0.5, n(v.wingWidth, 5));
      const c = Math.min(w, Math.max(0.01, n(v.netCredit, 1.65)));
      const qty = Math.max(1, Math.round(n(v.contracts, 2))) * 100;
      const maxProfit = c * qty;
      const maxLoss = (w - c) * qty;
      return {
        primary: { label: "Max Profit", value: fmtUsd(maxProfit, 0) },
        metrics: [
          { label: "Max Risk (Collateral)", value: fmtUsd(maxLoss, 0) },
          { label: "Lower / Upper Breakevens", value: `${fmtUsd(n(v.shortPut, 95) - c, 2)} / ${fmtUsd(n(v.shortCall, 110) + c, 2)}` },
        ],
      };
    },
  }),
  calcDef({
    slug: "cash-secured-put-annualized-yield-calc",
    hub: "finance",
    title: "Cash-Secured Put (CSP) Collateral Yield Calculator",
    description: "Calculate cash-secured put return on collateral, annualized yield, and effective assignment cost basis.",
    keywords: ["cash secured put calculator", "csp yield", "options wheel return"],
    fields: [
      numField("strike", "Put Strike Price ($)", 95, { min: 0.5, max: 1e6 }),
      numField("premium", "Put Premium Received ($)", 2.1, { min: 0, max: 1e5, step: 0.05 }),
      numField("dte", "Days to Expiration (DTE)", 30, { min: 1, max: 730 }),
    ],
    compute(v) {
      const k = Math.max(0.5, n(v.strike, 95));
      const p = Math.max(0, n(v.premium, 2.1));
      const dte = Math.max(1, n(v.dte, 30));
      const roc = (p / k) * 100;
      const ann = roc * (365 / dte);
      return {
        primary: { label: "Annualized Return on Cash", value: fmtPct(ann, 1) },
        metrics: [
          { label: "Period Yield", value: fmtPct(roc, 2) },
          { label: "Effective Cost Basis if Assigned", value: fmtUsd(Math.max(0, k - p), 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "treynor-ratio-systematic-risk-calc",
    hub: "finance",
    title: "Treynor Ratio (Beta Risk-Adjusted Return) Calculator",
    description: "Measure portfolio excess return per unit of systematic market risk (Beta).",
    keywords: ["treynor ratio calculator", "beta risk adjusted return", "portfolio alpha"],
    fields: [
      numField("portPct", "Portfolio Return (%)", 13.5, { min: -100, max: 500, step: 0.1 }),
      numField("rfPct", "Risk-Free Rate (%)", 4.2, { min: 0, max: 30, step: 0.1 }),
      numField("beta", "Portfolio Beta (β)", 1.15, { min: 0.1, max: 5, step: 0.05 }),
    ],
    compute(v) {
      const tr = (n(v.portPct, 13.5) - n(v.rfPct, 4.2)) / Math.max(0.1, n(v.beta, 1.15));
      return {
        primary: { label: "Treynor Ratio", value: fmtNum(tr, 2) },
        metrics: [{ label: "Excess Return", value: fmtPct(n(v.portPct, 13.5) - n(v.rfPct, 4.2), 2) }],
      };
    },
  }),
  calcDef({
    slug: "jensens-alpha-portfolio-calc",
    hub: "finance",
    title: "Jensen's Alpha (CAPM Excess Return) Calculator",
    description: "Calculate active portfolio Alpha relative to its CAPM benchmark return.",
    keywords: ["jensens alpha calculator", "portfolio alpha", "capm benchmark"],
    fields: [
      numField("portPct", "Actual Portfolio Return (%)", 15, { min: -100, max: 500, step: 0.1 }),
      numField("mktPct", "Market Benchmark Return (%)", 11, { min: -100, max: 500, step: 0.1 }),
      numField("rfPct", "Risk-Free Rate (%)", 4.2, { min: 0, max: 30, step: 0.1 }),
      numField("beta", "Portfolio Beta (β)", 1.1, { min: -2, max: 5, step: 0.05 }),
    ],
    compute(v) {
      const rf = n(v.rfPct, 4.2);
      const expected = rf + n(v.beta, 1.1) * (n(v.mktPct, 11) - rf);
      const alpha = n(v.portPct, 15) - expected;
      return {
        primary: { label: "Jensen's Alpha (α)", value: `${alpha >= 0 ? "+" : ""}${fmtPct(alpha, 2)}` },
        metrics: [{ label: "CAPM Expected Return", value: fmtPct(expected, 2) }],
      };
    },
  }),
  calcDef({
    slug: "peg-ratio-growth-valuation-calc",
    hub: "finance",
    title: "PEG Ratio (Price/Earnings-to-Growth) Calculator",
    description: "Calculate stock P/E and PEG ratio from share price, EPS, and expected annual EPS growth rate.",
    keywords: ["peg ratio calculator", "pe to growth", "growth stock valuation"],
    fields: [
      numField("price", "Share Price ($)", 120, { min: 0.01, max: 1e6 }),
      numField("eps", "Trailing / Forward EPS ($)", 4.8, { min: 0.01, max: 1e5 }),
      numField("growthPct", "Expected EPS Growth (%/yr)", 18, { min: 0.5, max: 200 }),
    ],
    compute(v) {
      const pe = Math.max(0.01, n(v.price, 120)) / Math.max(0.01, n(v.eps, 4.8));
      const peg = pe / Math.max(0.5, n(v.growthPct, 18));
      return {
        primary: { label: "PEG Ratio", value: fmtNum(peg, 2) },
        metrics: [
          { label: "P/E Ratio", value: `${fmtNum(pe, 1)}×` },
          { label: "Valuation Signal", value: peg < 1 ? "Potentially Undervalued (< 1.0)" : peg <= 1.5 ? "Fairly Valued" : "Premium Multiple" },
        ],
      };
    },
  }),
  calcDef({
    slug: "roce-return-on-capital-employed-calc",
    hub: "finance",
    title: "ROCE (Return on Capital Employed) Calculator",
    description: "Calculate corporate Return on Capital Employed (EBIT ÷ (Total Assets − Current Liabilities)).",
    keywords: ["roce calculator", "return on capital employed", "ebit capital efficiency"],
    fields: [
      numField("ebit", "Operating Profit / EBIT ($M)", 120, { min: -1e7, max: 1e9 }),
      numField("totalAssets", "Total Assets ($M)", 900, { min: 1, max: 1e10 }),
      numField("currLiab", "Current Liabilities ($M)", 250, { min: 0, max: 1e10 }),
    ],
    compute(v) {
      const capEmp = Math.max(1, n(v.totalAssets, 900) - n(v.currLiab, 250));
      const roce = (n(v.ebit, 120) / capEmp) * 100;
      return {
        primary: { label: "ROCE", value: fmtPct(roce, 2) },
        metrics: [{ label: "Capital Employed", value: `$${fmtNum(capEmp, 1)}M` }],
      };
    },
  }),
  calcDef({
    slug: "biweekly-vs-monthly-mortgage-savings-calc",
    hub: "finance",
    title: "Bi-Weekly vs Monthly Mortgage Payoff Savings Calculator",
    description: "Compare total interest and years saved by making 26 half-payments (13 monthly payments/year) on a mortgage.",
    keywords: ["biweekly mortgage calculator", "mortgage payoff acceleration", "interest saved"],
    fields: [
      numField("loan", "Mortgage Principal ($)", 350000, { min: 1000, max: 1e8 }),
      numField("ratePct", "Annual Interest Rate (%)", 6.5, { min: 0.1, max: 25, step: 0.05 }),
      numField("years", "Loan Term (years)", 30, { min: 5, max: 40 }),
    ],
    compute(v) {
      const P = Math.max(1000, n(v.loan, 350000));
      const rM = Math.max(0.0001, n(v.ratePct, 6.5)) / 100 / 12;
      const nM = Math.max(12, Math.round(n(v.years, 30) * 12));
      const pmt = (P * rM * (1 + rM) ** nM) / ((1 + rM) ** nM - 1);
      const stdInterest = pmt * nM - P;
      const effMonthly = pmt * (13 / 12);
      const fastMonths = effMonthly > P * rM ? Math.ceil(-Math.log(1 - (rM * P) / effMonthly) / Math.log(1 + rM)) : nM;
      const fastInterest = Math.max(0, effMonthly * fastMonths - P);
      return {
        primary: { label: "Estimated Interest Saved", value: fmtUsd(Math.max(0, stdInterest - fastInterest), 0) },
        metrics: [
          { label: "Bi-Weekly Payment (every 2 wks)", value: fmtUsd(pmt / 2, 2) },
          { label: "Years Shaved Off", value: `${fmtNum((nM - fastMonths) / 12, 1)} yrs` },
        ],
      };
    },
  }),
  calcDef({
    slug: "arm-adjustable-mortgage-reset-calc",
    hub: "finance",
    title: "Adjustable-Rate Mortgage (ARM) Reset Payment Shock Calculator",
    description: "Estimate monthly mortgage payment change when an ARM resets after its initial fixed teaser period.",
    keywords: ["arm mortgage reset", "adjustable rate payment shock", "mortgage rate cap"],
    fields: [
      numField("remBal", "Remaining Balance at Reset ($)", 320000, { min: 1000, max: 1e9 }),
      numField("oldRate", "Initial Teaser Rate (%)", 4.75, { min: 0.1, max: 25, step: 0.05 }),
      numField("newRate", "New Indexed + Margin Rate (%)", 7.25, { min: 0.1, max: 25, step: 0.05 }),
      numField("remYears", "Remaining Years", 25, { min: 1, max: 40 }),
    ],
    compute(v) {
      const P = Math.max(1000, n(v.remBal, 320000));
      const m = Math.max(12, Math.round(n(v.remYears, 25) * 12));
      const pmt = (rPct: number) => {
        const r = Math.max(0.0001, rPct) / 100 / 12;
        return (P * r * (1 + r) ** m) / ((1 + r) ** m - 1);
      };
      const oldP = pmt(n(v.oldRate, 4.75));
      const newP = pmt(n(v.newRate, 7.25));
      return {
        primary: { label: "New Monthly Payment", value: fmtUsd(newP, 2) },
        metrics: [
          { label: "Previous Payment", value: fmtUsd(oldP, 2) },
          { label: "Monthly Payment Jump", value: `${newP - oldP >= 0 ? "+" : ""}${fmtUsd(newP - oldP, 2)}` },
        ],
      };
    },
  }),
  calcDef({
    slug: "annuity-present-value-payout-calc",
    hub: "finance",
    title: "Annuity Present Value & Monthly Income Calculator",
    description: "Calculate the lump-sum present value needed to fund a fixed monthly retirement payout for N years.",
    keywords: ["annuity present value", "retirement income lump sum", "payout annuity"],
    fields: [
      numField("monthlyPayout", "Desired Monthly Payout ($)", 3000, { min: 1, max: 1e7 }),
      numField("ratePct", "Discount / Return Rate (%)", 5.5, { min: 0.1, max: 25, step: 0.1 }),
      numField("years", "Payout Duration (years)", 20, { min: 1, max: 60 }),
    ],
    compute(v) {
      const pmt = Math.max(1, n(v.monthlyPayout, 3000));
      const r = Math.max(0.0001, n(v.ratePct, 5.5) / 100 / 12);
      const m = Math.max(1, Math.round(n(v.years, 20) * 12));
      const pv = pmt * ((1 - (1 + r) ** -m) / r);
      return {
        primary: { label: "Required Lump-Sum Capital", value: fmtUsd(pv, 0) },
        metrics: [{ label: "Total Payouts Received", value: fmtUsd(pmt * m, 0) }],
      };
    },
  }),
  calcDef({
    slug: "remittance-fx-spread-cost-calc",
    hub: "finance",
    title: "International Remittance FX Markup & Hidden Fee Calculator",
    description: "Calculate the hidden exchange-rate spread cost when sending money abroad compared to mid-market FX.",
    keywords: ["fx spread calculator", "remittance hidden fee", "currency transfer cost"],
    fields: [
      numField("sendUsd", "Amount Sent ($)", 2000, { min: 1, max: 1e8 }),
      numField("midRate", "Mid-Market FX Rate (e.g. 85.0)", 85.0, { min: 0.0001, max: 100000, step: 0.01 }),
      numField("offeredRate", "Provider Offered Rate (e.g. 83.2)", 83.2, { min: 0.0001, max: 100000, step: 0.01 }),
      numField("flatFee", "Upfront Transfer Fee ($)", 10, { min: 0, max: 10000 }),
    ],
    compute(v) {
      const send = Math.max(1, n(v.sendUsd, 2000));
      const mid = Math.max(0.0001, n(v.midRate, 85));
      const off = Math.max(0.0001, n(v.offeredRate, 83.2));
      const fee = Math.max(0, n(v.flatFee, 10));
      const fxMarkupPct = Math.max(0, ((mid - off) / mid) * 100);
      const hiddenLossUsd = send * (fxMarkupPct / 100);
      return {
        primary: { label: "Total Transfer Cost (Fee + FX Spread)", value: fmtUsd(fee + hiddenLossUsd, 2) },
        metrics: [
          { label: "Hidden FX Spread %", value: fmtPct(fxMarkupPct, 2) },
          { label: "Effective All-In Cost %", value: fmtPct(((fee + hiddenLossUsd) / send) * 100, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "private-equity-moic-dpi-tvpi-calc",
    hub: "finance",
    title: "Private Equity / VC Fund MOIC, DPI & TVPI Calculator",
    description: "Calculate Distributed to Paid-In (DPI), Residual Value (RVPI), and Total Value to Paid-In (TVPI / MOIC).",
    keywords: ["moic calculator", "dpi tvpi vc", "private equity fund metrics"],
    fields: [
      numField("paidIn", "Paid-In Capital ($M)", 50, { min: 0.1, max: 1e7 }),
      numField("distributed", "Cash Distributed ($M)", 35, { min: 0, max: 1e8 }),
      numField("nav", "Remaining Portfolio NAV ($M)", 95, { min: 0, max: 1e8 }),
    ],
    compute(v) {
      const p = Math.max(0.1, n(v.paidIn, 50));
      const d = Math.max(0, n(v.distributed, 35));
      const nav = Math.max(0, n(v.nav, 95));
      return {
        primary: { label: "TVPI / Gross MOIC", value: `${fmtNum((d + nav) / p, 2)}×` },
        metrics: [
          { label: "DPI (Realized Cash Multiple)", value: `${fmtNum(d / p, 2)}×` },
          { label: "RVPI (Unrealized Multiple)", value: `${fmtNum(nav / p, 2)}×` },
        ],
      };
    },
  }),
  calcDef({
    slug: "gold-karat-melt-value-calc",
    hub: "finance",
    title: "Gold Karat Purity (24K/22K/18K/14K) Melt Value Calculator",
    description: "Calculate exact pure gold content in grams/troy oz and melt value from gross weight, karat, and spot price.",
    keywords: ["gold melt value calculator", "22k 18k 14k gold purity", "scrap gold value"],
    fields: [
      numField("grams", "Jewelry Weight (grams)", 25, { min: 0, max: 100000 }),
      selField("karat", "Gold Karat Purity", "0.9167", [
        { label: "24K (99.9%)", value: "0.999" },
        { label: "22K (91.67%)", value: "0.9167" },
        { label: "18K (75.0%)", value: "0.75" },
        { label: "14K (58.33%)", value: "0.5833" },
        { label: "10K (41.67%)", value: "0.4167" },
      ]),
      numField("spotOzUsd", "24K Spot Price ($ / troy oz)", 2650, { min: 1, max: 50000 }),
    ],
    compute(v) {
      const pureGrams = Math.max(0, n(v.grams, 25)) * n(v.karat, 0.9167);
      const pureOz = pureGrams / 31.1034768;
      const val = pureOz * Math.max(1, n(v.spotOzUsd, 2650));
      return {
        primary: { label: "Estimated Melt Value", value: fmtUsd(val, 2) },
        metrics: [
          { label: "Pure Gold Content", value: `${fmtNum(pureGrams, 2)} g` },
          { label: "Troy Ounces", value: `${fmtNum(pureOz, 4)} ozt` },
        ],
      };
    },
  }),
];
