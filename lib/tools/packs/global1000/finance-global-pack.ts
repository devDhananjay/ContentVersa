import type { CalcToolDef } from "../../verse-types";
import { calcDef, clamp, fmtNum, fmtPct, fmtUsd, n, numField, s, selField } from "./helpers";

const VAT_COUNTRIES: Array<{ slug: string; country: string; code: string; rate: number; cur: string }> = [
  { slug: "uae-vat-5-percent-calculator", country: "UAE", code: "AED", rate: 5, cur: "AED " },
  { slug: "saudi-arabia-vat-15-percent-calc", country: "Saudi Arabia", code: "SAR", rate: 15, cur: "SAR " },
  { slug: "germany-mwst-vat-19-percent-calc", country: "Germany (MwSt)", code: "EUR", rate: 19, cur: "€" },
  { slug: "france-tva-vat-20-percent-calc", country: "France (TVA)", code: "EUR", rate: 20, cur: "€" },
  { slug: "spain-iva-vat-21-percent-calc", country: "Spain (IVA)", code: "EUR", rate: 21, cur: "€" },
  { slug: "italy-iva-vat-22-percent-calc", country: "Italy (IVA)", code: "EUR", rate: 22, cur: "€" },
  { slug: "netherlands-btw-vat-21-percent-calc", country: "Netherlands (BTW)", code: "EUR", rate: 21, cur: "€" },
  { slug: "switzerland-mwst-vat-81-percent-calc", country: "Switzerland (MwSt)", code: "CHF", rate: 8.1, cur: "CHF " },
  { slug: "singapore-gst-9-percent-calculator", country: "Singapore GST", code: "SGD", rate: 9, cur: "S$" },
  { slug: "australia-gst-10-percent-calculator", country: "Australia GST", code: "AUD", rate: 10, cur: "A$" },
  { slug: "new-zealand-gst-15-percent-calc", country: "New Zealand GST", code: "NZD", rate: 15, cur: "NZ$" },
  { slug: "japan-consumption-tax-10-percent", country: "Japan Consumption Tax", code: "JPY", rate: 10, cur: "¥" },
  { slug: "south-korea-vat-10-percent-calc", country: "South Korea VAT", code: "KRW", rate: 10, cur: "₩" },
  { slug: "canada-ontario-hst-13-percent-calc", country: "Canada (Ontario HST)", code: "CAD", rate: 13, cur: "C$" },
  { slug: "canada-federal-gst-5-percent-calc", country: "Canada (Federal GST)", code: "CAD", rate: 5, cur: "C$" },
  { slug: "mexico-iva-16-percent-calculator", country: "Mexico (IVA)", code: "MXN", rate: 16, cur: "MX$" },
  { slug: "south-africa-vat-15-percent-calc", country: "South Africa VAT", code: "ZAR", rate: 15, cur: "R" },
  { slug: "malaysia-sst-8-percent-calculator", country: "Malaysia SST", code: "MYR", rate: 8, cur: "RM " },
  { slug: "thailand-vat-7-percent-calculator", country: "Thailand VAT", code: "THB", rate: 7, cur: "฿" },
  { slug: "indonesia-ppn-vat-11-percent-calc", country: "Indonesia (PPN)", code: "IDR", rate: 11, cur: "Rp " },
  { slug: "philippines-vat-12-percent-calc", country: "Philippines VAT", code: "PHP", rate: 12, cur: "₱" },
  { slug: "poland-vat-23-percent-calculator", country: "Poland VAT", code: "PLN", rate: 23, cur: "zł " },
  { slug: "sweden-moms-25-percent-calculator", country: "Sweden (Moms)", code: "SEK", rate: 25, cur: "kr " },
  { slug: "ireland-vat-23-percent-calculator", country: "Ireland VAT", code: "EUR", rate: 23, cur: "€" },
  { slug: "portugal-iva-23-percent-calculator", country: "Portugal (IVA)", code: "EUR", rate: 23, cur: "€" },
];

const vatTools: CalcToolDef[] = VAT_COUNTRIES.map((c) =>
  calcDef({
    slug: c.slug,
    hub: "finance",
    title: `${c.country} ${c.rate}% VAT / GST Add & Reverse Calculator`,
    description: `Add ${c.rate}% ${c.country} tax to a net price or extract included ${c.rate}% tax from a gross receipt (${c.code}).`,
    keywords: [c.slug.replaceAll("-", " "), `${c.country.toLowerCase()} tax`, "reverse vat"],
    fields: [
      numField("amount", `Amount (${c.code})`, 1000, { min: 0, step: 50 }),
      selField("mode", "Calculation", "add", [
        { label: `Add ${c.rate}% Tax (Net → Gross)`, value: "add" },
        { label: `Remove ${c.rate}% Tax (Gross → Net)`, value: "remove" },
      ]),
    ],
    compute: (v) => {
      const amt = Math.max(0, n(v.amount, 1000));
      const r = c.rate / 100;
      if (s(v.mode, "add") === "add") {
        const tax = amt * r;
        return { primary: { label: "Gross Total (incl. Tax)", value: `${c.cur}${fmtNum(amt + tax, 2)}`, hint: `Tax (${c.rate}%): ${c.cur}${fmtNum(tax, 2)}` } };
      }
      const net = amt / (1 + r);
      return { primary: { label: "Net Price (excl. Tax)", value: `${c.cur}${fmtNum(net, 2)}`, hint: `Included Tax (${c.rate}%): ${c.cur}${fmtNum(amt - net, 2)}` } };
    },
  })
);

export const global1000FinanceGlobalPack: CalcToolDef[] = [
  ...vatTools,
  calcDef({
    slug: "price-to-sales-ps-ratio-calc",
    hub: "finance",
    title: "Price-to-Sales (P/S) Stock Valuation Ratio Calculator",
    description: "Calculate Price-to-Sales (P/S) ratio from market capitalization and trailing 12-month revenue.",
    keywords: ["price to sales ratio", "ps ratio", "stock valuation"],
    fields: [
      numField("mktCapM", "Market Cap ($M)", 500, { min: 1, step: 25 }),
      numField("revM", "Annual Revenue ($M)", 125, { min: 0.1, step: 10 }),
    ],
    compute: (v) => ({
      primary: { label: "Price-to-Sales (P/S)", value: `${fmtNum(Math.max(1, n(v.mktCapM, 500)) / Math.max(0.1, n(v.revM, 125)), 2)}x` },
    }),
  }),
  calcDef({
    slug: "price-to-book-pb-ratio-calc",
    hub: "finance",
    title: "Price-to-Book (P/B) & Tangible Book Value Calculator",
    description: "Calculate P/B ratio from share price and book value per share (Assets − Liabilities ÷ Shares).",
    keywords: ["price to book", "pb ratio", "value investing"],
    fields: [
      numField("price", "Share Price ($)", 48, { min: 0.1, step: 1 }),
      numField("bookPerShare", "Book Value per Share ($)", 20, { min: 0.1, step: 1 }),
    ],
    compute: (v) => ({
      primary: { label: "Price-to-Book (P/B)", value: `${fmtNum(Math.max(0.1, n(v.price, 48)) / Math.max(0.1, n(v.bookPerShare, 20)), 2)}x` },
    }),
  }),
  calcDef({
    slug: "free-cash-flow-yield-calc",
    hub: "finance",
    title: "Free Cash Flow (FCF) Yield & Price-to-FCF Calculator",
    description: "Measure cash generation yield: (Annual Free Cash Flow ÷ Market Cap) × 100.",
    keywords: ["fcf yield", "price to fcf", "cash flow valuation"],
    fields: [
      numField("fcfM", "Annual Free Cash Flow ($M)", 65, { step: 5 }),
      numField("mktCapM", "Market Cap ($M)", 1000, { min: 1, step: 50 }),
    ],
    compute: (v) => {
      const fcf = n(v.fcfM, 65), mc = Math.max(1, n(v.mktCapM, 1000));
      return {
        primary: { label: "FCF Yield", value: fmtPct((fcf / mc) * 100, 2), hint: fcf > 0 ? `Price / FCF: ${fmtNum(mc / fcf, 1)}x` : "Negative FCF" },
      };
    },
  }),
  calcDef({
    slug: "dividend-payout-ratio-safety-calc",
    hub: "finance",
    title: "Dividend Payout Ratio & Earnings Coverage Calculator",
    description: "Check dividend sustainability from Annual Dividend per Share ÷ Earnings per Share (EPS).",
    keywords: ["dividend payout ratio", "dividend safety", "eps coverage"],
    fields: [
      numField("dps", "Annual Dividend / Share ($)", 2.4, { min: 0, step: 0.1 }),
      numField("eps", "Earnings per Share EPS ($)", 6.0, { min: 0.01, step: 0.25 }),
    ],
    compute: (v) => {
      const payout = (Math.max(0, n(v.dps, 2.4)) / Math.max(0.01, n(v.eps, 6))) * 100;
      const note = payout <= 50 ? "Very Safe (≤50%)" : payout <= 75 ? "Moderate (50–75%)" : payout <= 100 ? "Elevated (75–100%)" : "Unsustainable (>100% of EPS)";
      return { primary: { label: "Dividend Payout Ratio", value: fmtPct(payout, 1), hint: note } };
    },
  }),
  calcDef({
    slug: "roic-return-on-invested-capital",
    hub: "finance",
    title: "ROIC (Return on Invested Capital) Calculator",
    description: "Compute NOPAT ÷ Invested Capital to measure capital allocation efficiency vs WACC.",
    keywords: ["roic calculator", "return on invested capital", "nopat"],
    fields: [
      numField("nopatM", "Net Operating Profit After Tax ($M)", 120, { step: 5 }),
      numField("investedCapM", "Total Invested Capital ($M)", 600, { min: 1, step: 25 }),
    ],
    compute: (v) => ({
      primary: { label: "ROIC", value: fmtPct((n(v.nopatM, 120) / Math.max(1, n(v.investedCapM, 600))) * 100, 2) },
    }),
  }),
  calcDef({
    slug: "debt-to-equity-leverage-ratio",
    hub: "finance",
    title: "Debt-to-Equity (D/E) & Net Debt-to-EBITDA Calculator",
    description: "Evaluate balance sheet leverage using Total Debt ÷ Shareholders' Equity and Debt ÷ EBITDA.",
    keywords: ["debt to equity ratio", "leverage ratio", "solvency"],
    fields: [
      numField("debtM", "Total Debt ($M)", 300, { min: 0, step: 10 }),
      numField("equityM", "Shareholders' Equity ($M)", 450, { min: 1, step: 10 }),
      numField("ebitdaM", "Annual EBITDA ($M)", 150, { min: 1, step: 10 }),
    ],
    compute: (v) => {
      const d = Math.max(0, n(v.debtM, 300));
      return {
        primary: { label: "Debt-to-Equity (D/E)", value: `${fmtNum(d / Math.max(1, n(v.equityM, 450)), 2)}x`, hint: `Debt / EBITDA: ${fmtNum(d / Math.max(1, n(v.ebitdaM, 150)), 2)}x` },
      };
    },
  }),
  calcDef({
    slug: "inventory-turnover-days-dio-calc",
    hub: "finance",
    title: "Inventory Turnover Ratio & Days Sales of Inventory (DSI)",
    description: "Calculate how many times inventory turns over per year: COGS ÷ Average Inventory.",
    keywords: ["inventory turnover", "days sales of inventory", "dsi calculator"],
    fields: [
      numField("cogs", "Annual COGS ($)", 600000, { min: 1, step: 10000 }),
      numField("avgInv", "Average Inventory ($)", 100000, { min: 1, step: 5000 }),
    ],
    compute: (v) => {
      const turn = Math.max(1, n(v.cogs, 600000)) / Math.max(1, n(v.avgInv, 100000));
      return { primary: { label: "Inventory Turnover", value: `${fmtNum(turn, 2)}x / yr`, hint: `Days in inventory (DSI): ${fmtNum(365 / turn, 1)} days` } };
    },
  }),
  calcDef({
    slug: "municipal-tax-equivalent-yield-calc",
    hub: "finance",
    title: "Municipal Bond Tax-Equivalent Yield Calculator",
    description: "Compare tax-free municipal bond yield against taxable corporate bonds or CDs: Tax-Free Yield ÷ (1 − Tax Rate).",
    keywords: ["tax equivalent yield", "muni bond yield", "tax free bond"],
    fields: [
      numField("muniYieldPct", "Tax-Free Muni Yield (%)", 3.8, { min: 0.1, max: 15, step: 0.1 }),
      numField("taxBracketPct", "Combined Federal+State Bracket (%)", 32, { min: 0, max: 55, step: 1 }),
    ],
    compute: (v) => {
      const tey = Math.max(0.1, n(v.muniYieldPct, 3.8)) / (1 - clamp(n(v.taxBracketPct, 32), 0, 55) / 100);
      return { primary: { label: "Tax-Equivalent Yield", value: fmtPct(tey, 2), hint: "Taxable bond must pay this rate to match after-tax" } };
    },
  }),
  calcDef({
    slug: "sortino-downside-risk-ratio-calc",
    hub: "finance",
    title: "Sortino Ratio (Downside Risk-Adjusted Return) Calculator",
    description: "Calculate Sortino Ratio = (Portfolio Return − Risk-Free Rate) ÷ Downside Deviation.",
    keywords: ["sortino ratio", "downside deviation", "risk adjusted return"],
    fields: [
      numField("portPct", "Portfolio Return (%)", 15, { min: -90, max: 200, step: 0.5 }),
      numField("rfPct", "Risk-Free / MAR Rate (%)", 4, { min: 0, max: 20, step: 0.25 }),
      numField("downsideDevPct", "Downside Deviation (%)", 8, { min: 0.1, max: 100, step: 0.5 }),
    ],
    compute: (v) => {
      const sRatio = (n(v.portPct, 15) - n(v.rfPct, 4)) / Math.max(0.1, n(v.downsideDevPct, 8));
      return { primary: { label: "Sortino Ratio", value: fmtNum(sRatio, 2) } };
    },
  }),
  calcDef({
    slug: "calmar-ratio-max-drawdown-calc",
    hub: "finance",
    title: "Calmar Ratio (CAGR ÷ Max Drawdown) Calculator",
    description: "Measure fund return relative to worst peak-to-trough drawdown: Annualized Return ÷ |Max Drawdown|.",
    keywords: ["calmar ratio", "max drawdown", "hedge fund ratio"],
    fields: [
      numField("cagrPct", "3-Yr Annualized CAGR (%)", 18, { min: -50, max: 150, step: 1 }),
      numField("maxDdPct", "Max Drawdown (%)", 15, { min: 0.5, max: 99, step: 1 }),
    ],
    compute: (v) => ({
      primary: { label: "Calmar Ratio", value: fmtNum(n(v.cagrPct, 18) / Math.max(0.5, n(v.maxDdPct, 15)), 2) },
    }),
  }),
  calcDef({
    slug: "value-at-risk-var-parametric-calc",
    hub: "finance",
    title: "Parametric Portfolio Value-at-Risk (VaR 95% / 99%)",
    description: "Estimate 1-day or N-day Value-at-Risk (VaR) from portfolio value, daily volatility %, and confidence Z-score.",
    keywords: ["value at risk var", "portfolio risk", "95% var"],
    fields: [
      numField("portVal", "Portfolio Value ($)", 100000, { min: 100, step: 5000 }),
      numField("dailyVolPct", "Daily Volatility σ (%)", 1.2, { min: 0.1, max: 20, step: 0.1 }),
      numField("days", "Horizon (days)", 10, { min: 1, max: 252, step: 1 }),
      selField("conf", "Confidence Level", "1.645", [
        { label: "95% (Z = 1.645)", value: "1.645" },
        { label: "99% (Z = 2.326)", value: "2.326" },
      ]),
    ],
    compute: (v) => {
      const varAmt = Math.max(100, n(v.portVal, 100000)) * (clamp(n(v.dailyVolPct, 1.2), 0.1, 20) / 100) * n(v.conf, 1.645) * Math.sqrt(Math.max(1, n(v.days, 10)));
      return { primary: { label: "Estimated Value-at-Risk (VaR)", value: fmtUsd(varAmt, 0), hint: `${fmtPct((varAmt / Math.max(100, n(v.portVal, 100000))) * 100, 2)} of portfolio` } };
    },
  }),
  calcDef({
    slug: "bull-call-spread-max-profit-calc",
    hub: "finance",
    title: "Bull Call Spread Options Max Profit, Loss & Breakeven",
    description: "Calculate max profit, max risk, and breakeven for a vertical Bull Call debit spread (Long Lower Strike + Short Higher Strike).",
    keywords: ["bull call spread", "vertical debit spread", "options payoff"],
    fields: [
      numField("longStrike", "Long Call Strike ($)", 100, { min: 1, step: 1 }),
      numField("shortStrike", "Short Call Strike ($)", 110, { min: 1, step: 1 }),
      numField("netDebit", "Net Debit Paid ($/share)", 3.5, { min: 0.05, step: 0.25 }),
    ],
    compute: (v) => {
      const k1 = Math.max(1, n(v.longStrike, 100)), k2 = Math.max(k1 + 0.5, n(v.shortStrike, 110));
      const debit = Math.max(0.05, n(v.netDebit, 3.5));
      const maxProf = Math.max(0, k2 - k1 - debit) * 100;
      return {
        primary: { label: "Max Profit / Contract", value: fmtUsd(maxProf, 0), hint: `Max Loss: ${fmtUsd(debit * 100, 0)} · Breakeven: ${fmtUsd(k1 + debit, 2)}` },
      };
    },
  }),
  calcDef({
    slug: "crypto-staking-apy-vs-apr-calc",
    hub: "finance",
    title: "Crypto Staking APR to APY Compounding Calculator",
    description: "Convert nominal staking APR into effective APY for daily, weekly, or monthly auto-compounding.",
    keywords: ["staking apy vs apr", "crypto compounding", "defi apy"],
    fields: [
      numField("principal", "Staked Amount ($)", 5000, { min: 10, step: 250 }),
      numField("aprPct", "Nominal APR (%)", 12, { min: 0.1, max: 200, step: 1 }),
      selField("freq", "Compounding Frequency", "365", [
        { label: "Daily (365/yr)", value: "365" },
        { label: "Weekly (52/yr)", value: "52" },
        { label: "Monthly (12/yr)", value: "12" },
      ]),
    ],
    compute: (v) => {
      const f = Math.max(1, n(v.freq, 365));
      const apr = clamp(n(v.aprPct, 12), 0.1, 200) / 100;
      const apy = ((1 + apr / f) ** f - 1) * 100;
      const yrVal = Math.max(10, n(v.principal, 5000)) * (1 + apy / 100);
      return { primary: { label: "Effective APY", value: fmtPct(apy, 2), hint: `1-Year Value: ${fmtUsd(yrVal, 2)}` } };
    },
  }),
  calcDef({
    slug: "college-529-plan-tax-free-growth",
    hub: "finance",
    title: "US 529 College Savings Plan Growth Calculator",
    description: "Project 529 education fund balance from initial deposit, monthly contribution, years to college, and return rate.",
    keywords: ["529 plan calculator", "college savings", "education fund"],
    fields: [
      numField("initial", "Initial Deposit ($)", 5000, { min: 0, step: 500 }),
      numField("monthly", "Monthly Contribution ($)", 350, { min: 0, step: 50 }),
      numField("years", "Years Until College", 15, { min: 1, max: 25, step: 1 }),
      numField("returnPct", "Annual Return (%)", 7, { min: 0, max: 15, step: 0.5 }),
    ],
    compute: (v) => {
      const r = clamp(n(v.returnPct, 7), 0, 15) / 100 / 12;
      const m = Math.round(clamp(n(v.years, 15), 1, 25)) * 12;
      const fvInit = Math.max(0, n(v.initial, 5000)) * (1 + r) ** m;
      const fvMo = r === 0 ? Math.max(0, n(v.monthly, 350)) * m : Math.max(0, n(v.monthly, 350)) * (((1 + r) ** m - 1) / r);
      return { primary: { label: "Projected 529 Balance", value: fmtUsd(fvInit + fvMo, 0) } };
    },
  }),
  calcDef({
    slug: "rmd-required-minimum-distribution",
    hub: "finance",
    title: "IRS RMD (Required Minimum Distribution) Estimator",
    description: "Estimate annual Required Minimum Distribution from Traditional IRA / 401(k) using IRS Uniform Lifetime Table divisors.",
    keywords: ["rmd calculator", "required minimum distribution", "ira withdrawal"],
    disclaimer: "Uses IRS Uniform Lifetime Table approximate divisors for ages 73–95.",
    fields: [
      numField("balance", "Prior Dec 31 Account Balance ($)", 650000, { min: 1000, step: 10000 }),
      numField("age", "Account Owner Age (73–95)", 75, { min: 73, max: 95, step: 1 }),
    ],
    compute: (v) => {
      const age = Math.round(clamp(n(v.age, 75), 73, 95));
      const divisor = Math.max(8.4, 26.5 - (age - 73) * 0.9);
      const rmd = Math.max(1000, n(v.balance, 650000)) / divisor;
      return { primary: { label: `Annual RMD (Age ${age})`, value: fmtUsd(rmd, 0), hint: `IRS Uniform Divisor: ${fmtNum(divisor, 1)} (${fmtUsd(rmd / 12, 0)}/mo)` } };
    },
  }),
  calcDef({
    slug: "auto-lease-money-factor-to-apr",
    hub: "finance",
    title: "Car Lease Money Factor to Equivalent APR Converter",
    description: "Convert a dealership car lease Money Factor (e.g. 0.0025) into equivalent annual interest rate (APR = MF × 2400).",
    keywords: ["money factor to apr", "car lease apr", "lease calculator"],
    fields: [numField("mf", "Lease Money Factor (e.g. 0.0025)", 0.0025, { min: 0.0001, max: 0.02, step: 0.0001 })],
    compute: (v) => {
      const apr = Math.max(0.0001, n(v.mf, 0.0025)) * 2400;
      return { primary: { label: "Equivalent Lease APR", value: fmtPct(apr, 2), hint: "Formula: Money Factor × 2,400" } };
    },
  }),
  calcDef({
    slug: "uk-national-insurance-class1-calc",
    hub: "finance",
    title: "UK Class 1 Employee National Insurance (8% / 2%) Estimator",
    description: "Estimate annual and monthly UK Employee National Insurance contributions on gross salary.",
    keywords: ["uk national insurance", "ni class 1 calculator", "uk payroll"],
    disclaimer: "Uses standard 8% (£12,570–£50,270) and 2% (>£50,270) employee Class 1 thresholds.",
    fields: [numField("salaryGbp", "Annual Gross Salary (£)", 45000, { min: 1000, step: 1000 })],
    compute: (v) => {
      const sal = Math.max(1000, n(v.salaryGbp, 45000));
      const band1 = Math.max(0, Math.min(sal, 50270) - 12570) * 0.08;
      const band2 = Math.max(0, sal - 50270) * 0.02;
      const ni = band1 + band2;
      return { primary: { label: "Annual National Insurance", value: `£${fmtNum(ni, 0)}`, hint: `Monthly: £${fmtNum(ni / 12, 2)}` } };
    },
  }),
  calcDef({
    slug: "balloon-loan-monthly-final-payment",
    hub: "finance",
    title: "Balloon Loan Monthly Payment & Final Lump-Sum Calculator",
    description: "Calculate reduced monthly payments and final balloon payoff for commercial, equipment, or auto balloon loans.",
    keywords: ["balloon loan calculator", "balloon payment", "commercial loan"],
    fields: [
      numField("loan", "Loan Amount ($)", 100000, { min: 1000, step: 5000 }),
      numField("balloon", "Balloon Payment at End ($)", 40000, { min: 0, step: 5000 }),
      numField("ratePct", "Annual Interest Rate (%)", 7.0, { min: 0.5, max: 25, step: 0.25 }),
      numField("months", "Term (months)", 60, { min: 12, max: 120, step: 12 }),
    ],
    compute: (v) => {
      const P = Math.max(1000, n(v.loan, 100000));
      const B = Math.min(P, Math.max(0, n(v.balloon, 40000)));
      const r = clamp(n(v.ratePct, 7), 0.1, 25) / 100 / 12;
      const m = Math.max(12, n(v.months, 60));
      const pvB = B / (1 + r) ** m;
      const pmt = ((P - pvB) * r * (1 + r) ** m) / ((1 + r) ** m - 1);
      return { primary: { label: "Monthly Payment", value: fmtUsd(pmt, 2), hint: `Final balloon due at month ${m}: ${fmtUsd(B, 0)}` } };
    },
  }),
];
