import { calcDef, numField, n, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "real-estate-1-percent-rule-rental-calc",
    hub: "finance",
    title: "Real Estate 1% Rule & 50% Expense Rule Screener",
    description: "Quickly screen rental properties using the 1% gross rent rule and 50% operating expense rule.",
    keywords: ["1 percent rule real estate", "50 percent rule rental", "property screener"],
    fields: [
      numField("price", "All-In Property Price ($)", 280000, { min: 1000, max: 1e9 }),
      numField("monthlyRent", "Expected Monthly Rent ($)", 2950, { min: 0, max: 1e7 }),
      numField("mortgagePI", "Monthly Mortgage P&I ($)", 1350, { min: 0, max: 1e7 }),
    ],
    compute(v) {
      const p = Math.max(1000, n(v.price, 280000));
      const r = Math.max(0, n(v.monthlyRent, 2950));
      const ratioPct = (r / p) * 100;
      const fiftyNet = r * 0.5 - Math.max(0, n(v.mortgagePI, 1350));
      return {
        primary: { label: "Monthly Rent-to-Price Ratio", value: `${fmtPct(ratioPct, 2)} (${ratioPct >= 1 ? "Passes ≥1%" : "Below 1%"})` },
        metrics: [{ label: "50% Rule Est. Cashflow", value: `${fmtUsd(fiftyNet, 0)}/mo` }],
      };
    },
  }),
  calcDef({
    slug: "real-estate-pmi-removal-80-ltv-calc",
    hub: "finance",
    title: "Mortgage PMI Removal (80% LTV) Principal Paydown Calculator",
    description: "Calculate how much principal paydown is needed to reach 80% LTV and cancel Private Mortgage Insurance.",
    keywords: ["pmi removal calculator", "80 ltv mortgage", "cancel pmi"],
    fields: [
      numField("homeVal", "Current Home Value ($)", 400000, { min: 1000, max: 1e9 }),
      numField("loanBal", "Current Mortgage Balance ($)", 348000, { min: 0, max: 1e9 }),
      numField("pmiMo", "Monthly PMI Cost ($)", 185, { min: 0, max: 10000 }),
    ],
    compute(v) {
      const target = Math.max(1000, n(v.homeVal, 400000)) * 0.8;
      const bal = Math.max(0, n(v.loanBal, 348000));
      const paydown = Math.max(0, bal - target);
      const pmiYr = Math.max(0, n(v.pmiMo, 185)) * 12;
      return {
        primary: { label: "Principal Needed for 80% LTV", value: fmtUsd(paydown, 0) },
        metrics: [
          { label: "Target 80% Loan Balance", value: fmtUsd(target, 0) },
          { label: "Annual PMI Savings", value: fmtUsd(pmiYr, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "hsa-triple-tax-advantage-growth-calc",
    hub: "finance",
    title: "HSA Triple-Tax-Advantage Retirement Growth Calculator",
    description: "Project Health Savings Account (HSA) tax-free compounding and immediate payroll/income tax savings.",
    keywords: ["hsa calculator", "triple tax advantage", "health savings retirement"],
    fields: [
      numField("annualContrib", "Annual HSA Contribution ($)", 4300, { min: 0, max: 20000 }),
      numField("taxPct", "Combined Income + FICA Tax (%)", 29.65, { min: 0, max: 60, step: 0.25 }),
      numField("years", "Years Invested", 20, { min: 1, max: 50 }),
      numField("returnPct", "Annual Return (%)", 7, { min: 0, max: 20, step: 0.1 }),
    ],
    compute(v) {
      const c = Math.max(0, n(v.annualContrib, 4300));
      const r = Math.max(0, n(v.returnPct, 7) / 100);
      const yrs = Math.max(1, n(v.years, 20));
      const fv = r > 0 ? c * (((1 + r) ** yrs - 1) / r) : c * yrs;
      const annualTaxSaved = c * (Math.min(60, Math.max(0, n(v.taxPct, 29.65))) / 100);
      return {
        primary: { label: `Projected Tax-Free HSA (${yrs} yrs)`, value: fmtUsd(fv, 0) },
        metrics: [{ label: "Immediate Annual Tax Savings", value: fmtUsd(annualTaxSaved, 0) }],
      };
    },
  }),
  calcDef({
    slug: "college-529-monthly-savings-target-calc",
    hub: "finance",
    title: "529 College Savings Monthly Contribution Calculator",
    description: "Calculate required monthly 529 savings to hit a future college tuition goal.",
    keywords: ["529 college savings calculator", "education fund target", "monthly 529"],
    fields: [
      numField("goal", "Future College Cost Goal ($)", 120000, { min: 1000, max: 1e7 }),
      numField("current", "Current 529 Balance ($)", 12000, { min: 0, max: 1e7 }),
      numField("years", "Years Until College", 12, { min: 1, max: 25 }),
      numField("returnPct", "Expected Annual Return (%)", 6.5, { min: 0, max: 20, step: 0.1 }),
    ],
    compute(v) {
      const g = Math.max(1000, n(v.goal, 120000));
      const cur = Math.max(0, n(v.current, 12000));
      const m = Math.max(12, Math.round(n(v.years, 12) * 12));
      const r = Math.max(0, n(v.returnPct, 6.5) / 100 / 12);
      const curFv = cur * (1 + r) ** m;
      const gap = Math.max(0, g - curFv);
      const pmt = gap === 0 ? 0 : r > 0 ? gap / (((1 + r) ** m - 1) / r) : gap / m;
      return {
        primary: { label: "Required Monthly Contribution", value: fmtUsd(pmt, 0) },
        metrics: [{ label: "Current Savings Future Value", value: fmtUsd(curFv, 0) }],
      };
    },
  }),
  calcDef({
    slug: "portfolio-parametric-var-95-calc",
    hub: "finance",
    title: "Portfolio Value-at-Risk (95% / 99% Parametric VaR) Calculator",
    description: "Estimate 1-day or 1-month Value-at-Risk (VaR) from portfolio value, mean return, and volatility.",
    keywords: ["var calculator", "value at risk portfolio", "risk management"],
    fields: [
      numField("portVal", "Portfolio Value ($)", 250000, { min: 100, max: 1e11 }),
      numField("annVolPct", "Annualized Volatility (%)", 16, { min: 0.5, max: 200, step: 0.5 }),
      numField("days", "Horizon (Trading Days, 1 or 21)", 21, { min: 1, max: 252 }),
    ],
    compute(v) {
      const val = Math.max(100, n(v.portVal, 250000));
      const volHorizon = (Math.max(0.5, n(v.annVolPct, 16)) / 100) * Math.sqrt(Math.max(1, n(v.days, 21)) / 252);
      const var95 = val * 1.64485 * volHorizon;
      const var99 = val * 2.32635 * volHorizon;
      return {
        primary: { label: "95% Value-at-Risk (VaR)", value: fmtUsd(var95, 0) },
        metrics: [
          { label: "99% Value-at-Risk (VaR)", value: fmtUsd(var99, 0) },
          { label: "Horizon Volatility", value: fmtPct(volHorizon * 100, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "crypto-staking-apy-compounding-calc",
    hub: "finance",
    title: "Crypto / Validator Staking APY & Token Reward Calculator",
    description: "Project staked token growth, net APY after validator commission, and daily/monthly token rewards.",
    keywords: ["crypto staking calculator", "validator apy", "staking rewards"],
    fields: [
      numField("tokens", "Staked Tokens", 1000, { min: 0, max: 1e12 }),
      numField("grossAprPct", "Protocol Staking APR (%)", 8.5, { min: 0, max: 200, step: 0.1 }),
      numField("commPct", "Validator Commission (%)", 5, { min: 0, max: 50 }),
      numField("years", "Staking Period (years)", 3, { min: 0.25, max: 30, step: 0.25 }),
    ],
    compute(v) {
      const t0 = Math.max(0, n(v.tokens, 1000));
      const netApr = (Math.max(0, n(v.grossAprPct, 8.5)) / 100) * (1 - Math.min(50, Math.max(0, n(v.commPct, 5))) / 100);
      const apy = (1 + netApr / 365) ** 365 - 1;
      const tEnd = t0 * (1 + apy) ** Math.max(0.25, n(v.years, 3));
      return {
        primary: { label: "Projected Token Balance", value: `${fmtNum(tEnd, 2)} tokens` },
        metrics: [
          { label: "Net Compounded APY", value: fmtPct(apy * 100, 2) },
          { label: "Total Rewards Earned", value: `${fmtNum(tEnd - t0, 2)} tokens` },
        ],
      };
    },
  }),
  calcDef({
    slug: "sinking-fund-monthly-savings-calc",
    hub: "finance",
    title: "Sinking Fund Monthly Savings Target Calculator",
    description: "Calculate exact monthly deposit needed to fund a planned future purchase (car, wedding, roof, tax bill).",
    keywords: ["sinking fund calculator", "savings goal monthly", "planned expense"],
    fields: [
      numField("target", "Target Expense Amount ($)", 15000, { min: 10, max: 1e9 }),
      numField("months", "Months Until Purchase", 18, { min: 1, max: 360 }),
      numField("apyPct", "HYSA APY (%)", 4.2, { min: 0, max: 25, step: 0.1 }),
    ],
    compute(v) {
      const tgt = Math.max(10, n(v.target, 15000));
      const m = Math.max(1, Math.round(n(v.months, 18)));
      const r = Math.max(0, n(v.apyPct, 4.2) / 100 / 12);
      const pmt = r > 0 ? tgt / (((1 + r) ** m - 1) / r) : tgt / m;
      return {
        primary: { label: "Monthly Sinking Fund Deposit", value: fmtUsd(pmt, 2) },
        metrics: [{ label: "Interest Earned", value: fmtUsd(Math.max(0, tgt - pmt * m), 2) }],
      };
    },
  }),
  calcDef({
    slug: "dupont-roe-3-factor-calc",
    hub: "finance",
    title: "DuPont 3-Factor ROE Breakdown Calculator",
    description: "Decompose Return on Equity (ROE) into Net Profit Margin × Asset Turnover × Equity Multiplier.",
    keywords: ["dupont analysis calculator", "3 factor roe", "financial statement analysis"],
    fields: [
      numField("netMarginPct", "Net Profit Margin (%)", 12, { min: -100, max: 100, step: 0.1 }),
      numField("assetTurnover", "Asset Turnover (×)", 1.4, { min: 0, max: 20, step: 0.05 }),
      numField("eqMult", "Equity Multiplier (Assets/Equity)", 1.8, { min: 1, max: 30, step: 0.1 }),
    ],
    compute(v) {
      const roe = n(v.netMarginPct, 12) * Math.max(0, n(v.assetTurnover, 1.4)) * Math.max(1, n(v.eqMult, 1.8));
      return { primary: { label: "DuPont ROE", value: fmtPct(roe, 2) }, metrics: [] };
    },
  }),
];
