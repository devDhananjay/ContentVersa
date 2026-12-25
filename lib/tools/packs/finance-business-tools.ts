import { formatInr, formatPct } from "../finance-rules";
import type { CalcToolDef } from "../verse-types";

const UPDATED = "2026-12-24";

function num(v: unknown, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

type LoanPreset = {
  slug: string;
  title: string;
  description: string;
  keywords: string[];
  defaultPrincipal: number;
  defaultRate: number;
  defaultYears: number;
};

function makeLoanTool(p: LoanPreset): CalcToolDef {
  return {
    slug: p.slug,
    hub: "finance",
    ymylKind: "finance",
    title: p.title,
    description: p.description,
    keywords: p.keywords,
    formula: "EMI = P × r × (1 + r)^n ÷ ((1 + r)^n − 1)",
    lastUpdated: UPDATED,
    disclaimer: "Indicative EMI calculation using reducing-balance formula. Bank processing fees and floating rate resets vary.",
    fields: [
      { id: "principal", label: "Loan Amount (₹)", type: "number", defaultValue: p.defaultPrincipal, min: 1000, step: 5000 },
      { id: "annualRate", label: "Interest Rate (% p.a.)", type: "number", defaultValue: p.defaultRate, min: 1, max: 40, step: 0.1 },
      { id: "years", label: "Tenure (Years)", type: "number", defaultValue: p.defaultYears, min: 1, max: 35, step: 1 },
    ],
    compute(v) {
      const P = Math.max(1000, num(v.principal, p.defaultPrincipal));
      const r = num(v.annualRate, p.defaultRate) / 1200;
      const n = Math.max(1, Math.round(num(v.years, p.defaultYears) * 12));
      const emi = r > 0 ? (P * r * Math.pow(1 + r, n)) / (Math.pow(1 + r, n) - 1) : P / n;
      const total = emi * n;
      const interest = total - P;
      return {
        metrics: [
          { label: "Monthly EMI", value: formatInr(emi), highlight: true },
          { label: "Total Interest", value: formatInr(interest) },
          { label: "Total Payable", value: formatInr(total) },
        ],
        chart: [
          { label: "Principal", value: P, formatted: formatInr(P), colorClass: "bg-emerald-500" },
          { label: "Interest", value: interest, formatted: formatInr(interest), colorClass: "bg-amber-500" },
        ],
      };
    },
  };
}

type SavingsPreset = {
  slug: string;
  title: string;
  description: string;
  keywords: string[];
  defaultPrincipal: number;
  defaultRate: number;
  defaultYears: number;
  compoundsPerYear: number;
  note: string;
};

function makeCompoundSavingsTool(p: SavingsPreset): CalcToolDef {
  return {
    slug: p.slug,
    hub: "finance",
    ymylKind: "finance",
    title: p.title,
    description: p.description,
    keywords: p.keywords,
    formula: "Maturity = P × (1 + r / k)^(k × t)",
    lastUpdated: UPDATED,
    disclaimer: p.note,
    fields: [
      { id: "principal", label: "Deposit / Investment Amount (₹)", type: "number", defaultValue: p.defaultPrincipal, min: 500, step: 5000 },
      { id: "rate", label: "Annual Interest Rate (%)", type: "number", defaultValue: p.defaultRate, min: 1, max: 20, step: 0.1 },
      { id: "years", label: "Tenure (Years)", type: "number", defaultValue: p.defaultYears, min: 1, max: 35, step: 1 },
    ],
    compute(v) {
      const P = Math.max(500, num(v.principal, p.defaultPrincipal));
      const r = num(v.rate, p.defaultRate) / 100;
      const t = Math.max(1, num(v.years, p.defaultYears));
      const k = p.compoundsPerYear;
      const maturity = P * Math.pow(1 + r / k, k * t);
      const interest = maturity - P;
      return {
        metrics: [
          { label: "Maturity Value", value: formatInr(maturity), highlight: true },
          { label: "Total Interest Earned", value: formatInr(interest) },
          { label: "Effective Yield", value: formatPct((Math.pow(1 + r / k, k) - 1) * 100) },
        ],
      };
    },
  };
}

const LOAN_PRESETS: LoanPreset[] = [
  { slug: "home-loan-emi", title: "Home Loan EMI & Interest Calculator (India)", description: "Calculate monthly home loan EMI, total interest and principal-vs-interest ratio.", keywords: ["home loan emi calculator", "housing loan emi"], defaultPrincipal: 4500000, defaultRate: 8.5, defaultYears: 20 },
  { slug: "car-loan-emi", title: "Car Loan EMI Calculator (New & Used Auto)", description: "Estimate monthly car loan EMI and total interest outgo for 1–7 year tenures.", keywords: ["car loan emi calculator", "auto loan emi"], defaultPrincipal: 900000, defaultRate: 9.2, defaultYears: 5 },
  { slug: "personal-loan-emi", title: "Personal Loan EMI & Cost Calculator", description: "Calculate personal loan monthly EMI and total interest cost.", keywords: ["personal loan emi calculator"], defaultPrincipal: 500000, defaultRate: 11.5, defaultYears: 3 },
  { slug: "education-loan-emi", title: "Education Loan EMI Calculator (India & Abroad)", description: "Estimate monthly repayment EMI for higher education loans.", keywords: ["education loan emi calculator", "student loan emi"], defaultPrincipal: 1500000, defaultRate: 9.5, defaultYears: 10 },
  { slug: "gold-loan-emi", title: "Gold Loan EMI & Interest Estimator", description: "Calculate monthly EMI and interest on gold-backed loans.", keywords: ["gold loan emi calculator", "gold loan interest"], defaultPrincipal: 200000, defaultRate: 9.0, defaultYears: 2 },
  { slug: "bike-two-wheeler-emi", title: "Bike & Two-Wheeler Loan EMI Calculator", description: "Estimate monthly EMI for motorcycle or electric scooter financing.", keywords: ["bike loan emi calculator", "two wheeler emi"], defaultPrincipal: 110000, defaultRate: 10.5, defaultYears: 3 },
  { slug: "loan-against-property-emi", title: "Loan Against Property (LAP) EMI Calculator", description: "Calculate mortgage LAP EMI and total interest over 5–15 years.", keywords: ["lap emi calculator", "loan against property"], defaultPrincipal: 3500000, defaultRate: 9.75, defaultYears: 15 },
  { slug: "business-msme-loan-emi", title: "MSME & Business Term Loan EMI Calculator", description: "Estimate monthly EMI for Mudra, CGTMSE and MSME working capital term loans.", keywords: ["business loan emi", "msme loan calculator", "mudra loan emi"], defaultPrincipal: 1000000, defaultRate: 11.0, defaultYears: 5 },
];

const SAVINGS_PRESETS: SavingsPreset[] = [
  { slug: "scss-senior-citizen-savings", title: "Senior Citizen Savings Scheme (SCSS) Calculator", description: "Calculate quarterly and total interest for SCSS (8.2% indicative rate).", keywords: ["scss calculator", "senior citizen savings scheme"], defaultPrincipal: 1500000, defaultRate: 8.2, defaultYears: 5, compoundsPerYear: 4, note: "SCSS pays quarterly interest; verify current Govt of India quarterly rate." },
  { slug: "mahila-samman-savings-mssc", title: "Mahila Samman Savings Certificate (MSSC) Calculator", description: "Estimate 2-year MSSC maturity with quarterly compounding.", keywords: ["mssc calculator", "mahila samman savings"], defaultPrincipal: 200000, defaultRate: 7.5, defaultYears: 2, compoundsPerYear: 4, note: "Indicative MSSC quarterly compounding calculation." },
  { slug: "post-office-td-calculator", title: "India Post Time Deposit (1–5 Year TD) Calculator", description: "Calculate Post Office 1, 2, 3, or 5-year Time Deposit maturity.", keywords: ["post office td calculator", "india post time deposit"], defaultPrincipal: 300000, defaultRate: 7.5, defaultYears: 5, compoundsPerYear: 4, note: "Quarterly compounding; 5-year TD qualifies u/s 80C (Old Regime)." },
  { slug: "sovereign-gold-bond-sgb-return", title: "Sovereign Gold Bond (SGB) 8-Year Return Calculator", description: "Estimate SGB 2.5% annual interest + gold price appreciation over 8 years.", keywords: ["sgb return calculator", "sovereign gold bond"], defaultPrincipal: 250000, defaultRate: 10.5, defaultYears: 8, compoundsPerYear: 1, note: "Includes 2.5% fixed coupon + assumed gold CAGR; capital gains at maturity are exempt for individuals." },
  { slug: "rbi-floating-rate-bond-calc", title: "RBI Floating Rate Savings Bond (7-Year) Estimator", description: "Estimate half-yearly interest and cumulative return on RBI FRSB.", keywords: ["rbi floating rate bond calculator", "frsb calculator"], defaultPrincipal: 500000, defaultRate: 8.05, defaultYears: 7, compoundsPerYear: 2, note: "FRSB rate is linked to NSC + 0.35% spread and resets every 6 months." },
  { slug: "corporate-fd-yield-calculator", title: "Corporate / NBFC Fixed Deposit Yield Calculator", description: "Calculate maturity and effective annual yield on cumulative corporate FDs.", keywords: ["corporate fd calculator", "nbfc fd yield"], defaultPrincipal: 400000, defaultRate: 8.6, defaultYears: 3, compoundsPerYear: 4, note: "Check credit rating (AAA/AA+) and TDS rules before investing." },
  { slug: "nre-nro-fd-maturity", title: "NRE / NRO Fixed Deposit Maturity Calculator", description: "Estimate NRE (tax-free in India) or NRO (subject to TDS) FD maturity.", keywords: ["nre fd calculator", "nro fd calculator"], defaultPrincipal: 1000000, defaultRate: 7.25, defaultYears: 3, compoundsPerYear: 4, note: "NRO interest is subject to 30% + surcharge/cess TDS unless DTAA applies." },
  { slug: "simple-interest-calculator", title: "Simple Interest (SI) Calculator", description: "Calculate simple interest and total amount for short-term loans and deposits.", keywords: ["simple interest calculator", "si calculator"], defaultPrincipal: 100000, defaultRate: 9.0, defaultYears: 2, compoundsPerYear: 1, note: "Standard P × R × T ÷ 100 simple interest calculation." },
];

type GoalSipPreset = {
  slug: string;
  title: string;
  description: string;
  keywords: string[];
  defaultGoal: number;
  defaultYears: number;
  defaultRate: number;
};

function makeGoalSipTool(p: GoalSipPreset): CalcToolDef {
  return {
    slug: p.slug,
    hub: "finance",
    ymylKind: "finance",
    title: p.title,
    description: p.description,
    keywords: p.keywords,
    lastUpdated: UPDATED,
    disclaimer: "Illustrative goal-planning estimate assuming constant monthly compounding.",
    fields: [
      { id: "goal", label: "Target Goal Amount (₹)", type: "number", defaultValue: p.defaultGoal, min: 10000, step: 50000 },
      { id: "years", label: "Years to Goal", type: "number", defaultValue: p.defaultYears, min: 1, max: 40, step: 1 },
      { id: "rate", label: "Expected Annual Return (%)", type: "number", defaultValue: p.defaultRate, min: 1, max: 25, step: 0.5 },
    ],
    compute(v) {
      const target = Math.max(1000, num(v.goal, p.defaultGoal));
      const years = Math.max(1, num(v.years, p.defaultYears));
      const r = num(v.rate, p.defaultRate) / 1200;
      const n = years * 12;
      const sip = r > 0 ? (target * r) / ((Math.pow(1 + r, n) - 1) * (1 + r)) : target / n;
      const invested = sip * n;
      return {
        metrics: [
          { label: "Required Monthly SIP", value: formatInr(sip), highlight: true },
          { label: "Total Invested", value: formatInr(invested) },
          { label: "Estimated Wealth Gain", value: formatInr(Math.max(0, target - invested)) },
        ],
      };
    },
  };
}

const GOAL_SIP_PRESETS: GoalSipPreset[] = [
  { slug: "child-education-goal-sip", title: "Child Higher Education Goal SIP Calculator", description: "Calculate monthly SIP needed for college or overseas education.", keywords: ["child education calculator", "education goal sip"], defaultGoal: 2500000, defaultYears: 12, defaultRate: 12 },
  { slug: "marriage-goal-sip-planner", title: "Wedding / Marriage Goal SIP Planner", description: "Plan monthly SIP savings for a future family wedding budget.", keywords: ["marriage goal calculator", "wedding sip planner"], defaultGoal: 1500000, defaultYears: 8, defaultRate: 11 },
  { slug: "house-down-payment-sip", title: "Home Down Payment SIP Savings Calculator", description: "Calculate monthly investment needed for a 20% home down payment.", keywords: ["house down payment calculator", "home down payment sip"], defaultGoal: 1200000, defaultYears: 4, defaultRate: 9 },
  { slug: "car-purchase-goal-sip", title: "Debt-Free Car Purchase Goal Calculator", description: "Save via monthly SIP to buy your next car without an auto loan.", keywords: ["car goal sip", "save for car calculator"], defaultGoal: 1000000, defaultYears: 3, defaultRate: 8.5 },
  { slug: "vacation-travel-goal-sip", title: "International Vacation Savings Goal Calculator", description: "Calculate monthly savings required for a family trip.", keywords: ["vacation savings calculator", "travel goal sip"], defaultGoal: 300000, defaultYears: 2, defaultRate: 7.5 },
  { slug: "crorepati-goal-sip", title: "1 Crore / Multi-Crorepati SIP Calculator", description: "Find monthly SIP needed to reach ₹1 Crore or ₹5 Crore.", keywords: ["crorepati calculator", "1 crore sip calculator"], defaultGoal: 10000000, defaultYears: 15, defaultRate: 12 },
];

const EXTRA_FINANCE_TOOLS: CalcToolDef[] = [
  ...LOAN_PRESETS.map(makeLoanTool),
  ...SAVINGS_PRESETS.map(makeCompoundSavingsTool),
  ...GOAL_SIP_PRESETS.map(makeGoalSipTool),
  {
    slug: "crypto-vda-tax-india",
    hub: "finance",
    ymylKind: "finance",
    title: "Crypto / VDA 30% Tax & 1% TDS Calculator (Section 115BBH)",
    description: "Calculate flat 30% tax + 4% cess and 1% TDS on Virtual Digital Assets (crypto/NFT) in India.",
    keywords: ["crypto tax calculator india", "115bbh calculator", "1 percent tds crypto"],
    lastUpdated: UPDATED,
    disclaimer: "Under Section 115BBH, losses from VDA cannot be set off against other income or carried forward.",
    fields: [
      { id: "buy", label: "Total Buy Cost (₹)", type: "number", defaultValue: 100000, min: 0, step: 5000 },
      { id: "sell", label: "Total Sell Value (₹)", type: "number", defaultValue: 160000, min: 0, step: 5000 },
    ],
    compute(v) {
      const buy = num(v.buy, 100000), sell = num(v.sell, 160000);
      const gain = Math.max(0, sell - buy);
      const tax = gain * 0.3 * 1.04;
      const tds = sell * 0.01;
      return {
        metrics: [
          { label: "Total Tax (30% + 4% Cess)", value: formatInr(tax), highlight: true },
          { label: "1% TDS on Sale (Sec 194S)", value: formatInr(tds) },
          { label: "Net Post-Tax Profit", value: formatInr(sell - buy - tax) },
        ],
      };
    },
  },
  {
    slug: "rule-of-72-114-144",
    hub: "finance",
    ymylKind: "finance",
    title: "Rule of 72, 114 & 144 Money Multiplier Calculator",
    description: "Estimate years to double (2x), triple (3x) or quadruple (4x) your money at any return rate.",
    keywords: ["rule of 72 calculator", "money doubling calculator", "rule of 114"],
    lastUpdated: UPDATED,
    fields: [{ id: "rate", label: "Annual Return Rate (%)", type: "number", defaultValue: 12, min: 0.5, max: 50, step: 0.5 }],
    compute(v) {
      const r = Math.max(0.5, num(v.rate, 12));
      return {
        metrics: [
          { label: "Double (2x — Rule of 72)", value: `${(72 / r).toFixed(2)} yrs`, highlight: true },
          { label: "Triple (3x — Rule of 114)", value: `${(114 / r).toFixed(2)} yrs` },
          { label: "Quadruple (4x — Rule of 144)", value: `${(144 / r).toFixed(2)} yrs` },
        ],
      };
    },
  },
  {
    slug: "fire-retirement-number",
    hub: "finance",
    ymylKind: "finance",
    title: "FIRE (Financial Independence) Corpus Calculator India",
    description: "Calculate Lean FIRE, Standard FIRE (25x–30x) and Fat FIRE corpus from monthly expenses.",
    keywords: ["fire calculator india", "financial independence calculator", "25x rule"],
    lastUpdated: UPDATED,
    fields: [
      { id: "monthly", label: "Current Monthly Expenses (₹)", type: "number", defaultValue: 60000, min: 5000, step: 5000 },
      { id: "years", label: "Years Until Retirement", type: "number", defaultValue: 15, min: 0, max: 40, step: 1 },
      { id: "inf", label: "Expected Inflation (%)", type: "number", defaultValue: 6, min: 1, max: 12, step: 0.5 },
    ],
    compute(v) {
      const annual = num(v.monthly, 60000) * 12;
      const futureAnnual = annual * Math.pow(1 + num(v.inf, 6) / 100, num(v.years, 15));
      return {
        metrics: [
          { label: "Standard FIRE (28x)", value: formatInr(futureAnnual * 28), highlight: true },
          { label: "Lean FIRE (22x)", value: formatInr(futureAnnual * 22) },
          { label: "Fat FIRE (35x)", value: formatInr(futureAnnual * 35) },
        ],
      };
    },
  },
  {
    slug: "rental-yield-property-roi",
    hub: "finance",
    ymylKind: "finance",
    title: "Property Rental Yield & Net Cap Rate Calculator",
    description: "Calculate gross and net rental yield % on residential or commercial property in India.",
    keywords: ["rental yield calculator india", "property cap rate"],
    lastUpdated: UPDATED,
    fields: [
      { id: "price", label: "Property Value (₹)", type: "number", defaultValue: 7500000, min: 100000, step: 100000 },
      { id: "rent", label: "Monthly Rent (₹)", type: "number", defaultValue: 26000, min: 0, step: 1000 },
      { id: "annualExp", label: "Annual Tax & Maintenance (₹)", type: "number", defaultValue: 36000, min: 0, step: 2000 },
    ],
    compute(v) {
      const price = Math.max(1, num(v.price, 7500000)), annualRent = num(v.rent, 26000) * 12, exp = num(v.annualExp, 36000);
      return {
        metrics: [
          { label: "Net Rental Yield", value: formatPct(((annualRent - exp) / price) * 100), highlight: true },
          { label: "Gross Rental Yield", value: formatPct((annualRent / price) * 100) },
          { label: "Net Annual Rent", value: formatInr(annualRent - exp) },
        ],
      };
    },
  },
  {
    slug: "credit-card-minimum-due-trap",
    hub: "finance",
    ymylKind: "finance",
    title: "Credit Card Minimum Due vs Full Payment Interest Calculator",
    description: "See how many months and extra interest paying only 5% minimum due costs at 36–42% APR.",
    keywords: ["credit card interest calculator", "minimum due calculator"],
    lastUpdated: UPDATED,
    fields: [
      { id: "bal", label: "Card Outstanding Balance (₹)", type: "number", defaultValue: 50000, min: 500, step: 1000 },
      { id: "apr", label: "Annual Interest Rate (%)", type: "number", defaultValue: 40, min: 12, max: 54, step: 1 },
    ],
    compute(v) {
      let b = num(v.bal, 50000);
      const mr = num(v.apr, 40) / 1200;
      let months = 0, totalPaid = 0;
      while (b > 1 && months < 360) {
        const interest = b * mr;
        const due = Math.min(b + interest, Math.max(500, (b + interest) * 0.05));
        b = b + interest - due;
        totalPaid += due;
        months++;
      }
      return {
        metrics: [
          { label: "Months to Clear (5% Min Due)", value: `${months} months`, highlight: true },
          { label: "Total Interest Paid", value: formatInr(Math.max(0, totalPaid - num(v.bal, 50000))) },
          { label: "Total Outflow", value: formatInr(totalPaid) },
        ],
      };
    },
  },
  {
    slug: "stock-pe-peg-intrinsic-check",
    hub: "finance",
    ymylKind: "finance",
    title: "Stock P/E, EPS & PEG Valuation Ratio Calculator",
    description: "Evaluate stock P/E, Earnings Yield and PEG ratio from share price, EPS and growth rate.",
    keywords: ["pe ratio calculator", "peg ratio calculator", "stock valuation"],
    lastUpdated: UPDATED,
    fields: [
      { id: "price", label: "Current Share Price (₹)", type: "number", defaultValue: 450, min: 1, step: 10 },
      { id: "eps", label: "TTM Earnings Per Share — EPS (₹)", type: "number", defaultValue: 22.5, min: 0.1, step: 0.5 },
      { id: "growth", label: "Expected EPS Growth (% p.a.)", type: "number", defaultValue: 18, min: 1, step: 1 },
    ],
    compute(v) {
      const pe = num(v.price, 450) / Math.max(0.01, num(v.eps, 22.5));
      const peg = pe / Math.max(0.1, num(v.growth, 18));
      return {
        metrics: [
          { label: "P/E Ratio", value: `${pe.toFixed(2)}x`, highlight: true },
          { label: "PEG Ratio", value: peg.toFixed(2), highlight: true },
          { label: "Earnings Yield", value: formatPct((1 / pe) * 100) },
        ],
      };
    },
  },
  {
    slug: "dividend-yield-income-calc",
    hub: "finance",
    ymylKind: "finance",
    title: "Stock Dividend Yield & Annual Income Calculator",
    description: "Calculate dividend yield % and total annual dividend income from share count and DPS.",
    keywords: ["dividend yield calculator", "dividend income india"],
    lastUpdated: UPDATED,
    fields: [
      { id: "price", label: "Share Price (₹)", type: "number", defaultValue: 300, min: 1, step: 10 },
      { id: "dps", label: "Annual Dividend per Share (₹)", type: "number", defaultValue: 12, min: 0, step: 1 },
      { id: "shares", label: "Number of Shares Held", type: "number", defaultValue: 500, min: 1, step: 10 },
    ],
    compute(v) {
      const price = Math.max(1, num(v.price, 300)), dps = num(v.dps, 12), shares = num(v.shares, 500);
      return {
        metrics: [
          { label: "Dividend Yield", value: formatPct((dps / price) * 100), highlight: true },
          { label: "Annual Dividend Income", value: formatInr(dps * shares), highlight: true },
          { label: "Portfolio Value", value: formatInr(price * shares) },
        ],
      };
    },
  },
  {
    slug: "roe-roce-financial-ratios",
    hub: "finance",
    ymylKind: "finance",
    title: "ROE, ROCE & Net Profit Margin Calculator",
    description: "Compute Return on Equity (ROE), Return on Capital Employed (ROCE) and Net Margin.",
    keywords: ["roe calculator", "roce calculator", "company profitability ratio"],
    lastUpdated: UPDATED,
    fields: [
      { id: "netProfit", label: "Net Profit / PAT (₹ Cr)", type: "number", defaultValue: 120, step: 5 },
      { id: "ebit", label: "Operating Profit / EBIT (₹ Cr)", type: "number", defaultValue: 175, step: 5 },
      { id: "equity", label: "Shareholders' Equity (₹ Cr)", type: "number", defaultValue: 600, min: 1, step: 10 },
      { id: "debt", label: "Total Debt (₹ Cr)", type: "number", defaultValue: 200, min: 0, step: 10 },
    ],
    compute(v) {
      const eq = Math.max(1, num(v.equity, 600)), cap = eq + num(v.debt, 200);
      return {
        metrics: [
          { label: "ROE", value: formatPct((num(v.netProfit, 120) / eq) * 100), highlight: true },
          { label: "ROCE", value: formatPct((num(v.ebit, 175) / cap) * 100), highlight: true },
          { label: "Debt-to-Equity", value: `${(num(v.debt, 200) / eq).toFixed(2)}x` },
        ],
      };
    },
  },
  {
    slug: "emergency-fund-runway",
    hub: "finance",
    ymylKind: "finance",
    title: "Emergency Fund Runway & Target Calculator",
    description: "Find how many months your current liquid savings cover and your 6-to-12 month target.",
    keywords: ["emergency fund calculator", "financial runway calculator"],
    lastUpdated: UPDATED,
    fields: [
      { id: "expenses", label: "Essential Monthly Expenses + EMIs (₹)", type: "number", defaultValue: 45000, min: 1000, step: 2500 },
      { id: "savings", label: "Current Liquid Savings (₹)", type: "number", defaultValue: 180000, min: 0, step: 10000 },
      { id: "targetMonths", label: "Target Months Cover", type: "number", defaultValue: 6, min: 3, max: 24, step: 1 },
    ],
    compute(v) {
      const exp = Math.max(1, num(v.expenses, 45000)), sav = num(v.savings, 180000), tgt = num(v.targetMonths, 6) * exp;
      return {
        metrics: [
          { label: "Current Runway", value: `${(sav / exp).toFixed(1)} months`, highlight: true },
          { label: "Target Emergency Fund", value: formatInr(tgt) },
          { label: "Shortfall / Surplus", value: formatInr(sav - tgt) },
        ],
      };
    },
  },
  {
    slug: "net-worth-tracker-calc",
    hub: "finance",
    ymylKind: "finance",
    title: "Personal Net Worth & Debt Ratio Calculator",
    description: "Calculate total net worth (assets minus liabilities) and debt-to-asset ratio.",
    keywords: ["net worth calculator india", "assets liabilities calculator"],
    lastUpdated: UPDATED,
    fields: [
      { id: "cashFd", label: "Bank Cash + FD + EPF/PPF (₹)", type: "number", defaultValue: 850000, min: 0, step: 25000 },
      { id: "investments", label: "Stocks + Mutual Funds + Gold (₹)", type: "number", defaultValue: 1200000, min: 0, step: 25000 },
      { id: "property", label: "Property / Real Estate Value (₹)", type: "number", defaultValue: 4500000, min: 0, step: 100000 },
      { id: "loans", label: "Total Home/Car/Card Loans (₹)", type: "number", defaultValue: 2200000, min: 0, step: 50000 },
    ],
    compute(v) {
      const assets = num(v.cashFd) + num(v.investments) + num(v.property);
      const loans = num(v.loans);
      return {
        metrics: [
          { label: "Net Worth", value: formatInr(assets - loans), highlight: true },
          { label: "Total Assets", value: formatInr(assets) },
          { label: "Debt-to-Asset Ratio", value: formatPct(assets > 0 ? (loans / assets) * 100 : 0) },
        ],
      };
    },
  },
  {
    slug: "effective-annual-rate-ear",
    hub: "finance",
    ymylKind: "finance",
    title: "Nominal vs Effective Annual Interest Rate (EAR) Calculator",
    description: "Convert nominal annual interest rate with monthly/quarterly/daily compounding into true EAR.",
    keywords: ["effective annual rate calculator", "ear vs apr calculator"],
    lastUpdated: UPDATED,
    fields: [
      { id: "nominal", label: "Nominal Annual Rate (%)", type: "number", defaultValue: 8.0, min: 0.1, max: 50, step: 0.25 },
      {
        id: "freq",
        label: "Compounding Frequency",
        type: "select",
        defaultValue: "4",
        options: [
          { label: "Monthly (12/yr)", value: "12" },
          { label: "Quarterly (4/yr)", value: "4" },
          { label: "Half-Yearly (2/yr)", value: "2" },
          { label: "Daily (365/yr)", value: "365" },
        ],
      },
    ],
    compute(v) {
      const r = num(v.nominal, 8) / 100, k = Math.max(1, num(v.freq, 4));
      const ear = (Math.pow(1 + r / k, k) - 1) * 100;
      return {
        metrics: [
          { label: "Effective Annual Rate (EAR)", value: formatPct(ear), highlight: true },
          { label: "Extra Yield vs Simple Annual", value: `+${(ear - r * 100).toFixed(3)}%` },
        ],
      };
    },
  },
  {
    slug: "present-value-future-value-pv-fv",
    hub: "finance",
    ymylKind: "finance",
    title: "Present Value (PV) & Future Value (FV) Lump-Sum Calculator",
    description: "Discount a future lump-sum into today's Present Value or compound today's money into Future Value.",
    keywords: ["present value calculator", "future value calculator", "time value of money"],
    lastUpdated: UPDATED,
    fields: [
      { id: "amount", label: "Amount (₹)", type: "number", defaultValue: 500000, min: 100, step: 10000 },
      { id: "rate", label: "Discount / Growth Rate (% p.a.)", type: "number", defaultValue: 8, min: 0.5, max: 40, step: 0.5 },
      { id: "years", label: "Time Period (Years)", type: "number", defaultValue: 10, min: 1, max: 50, step: 1 },
    ],
    compute(v) {
      const a = num(v.amount, 500000), r = num(v.rate, 8) / 100, t = num(v.years, 10);
      return {
        metrics: [
          { label: "Future Value (FV)", value: formatInr(a * Math.pow(1 + r, t)), highlight: true },
          { label: "Present Value (PV)", value: formatInr(a / Math.pow(1 + r, t)), highlight: true },
        ],
      };
    },
  },
];

const EXTRA_BUSINESS_TOOLS: CalcToolDef[] = [
  {
    slug: "d2c-roas-mer-calculator",
    hub: "business",
    title: "D2C ROAS, Break-Even ROAS & MER Calculator",
    description: "Calculate Return on Ad Spend (ROAS), Marketing Efficiency Ratio (MER) and break-even ROAS from gross margin.",
    keywords: ["roas calculator", "break even roas", "d2c mer calculator"],
    lastUpdated: UPDATED,
    fields: [
      { id: "revenue", label: "Monthly Ad-Attributed Revenue (₹)", type: "number", defaultValue: 500000, min: 0, step: 10000 },
      { id: "adSpend", label: "Monthly Ad Spend (₹)", type: "number", defaultValue: 125000, min: 1, step: 5000 },
      { id: "marginPct", label: "Gross Margin Before Ads (%)", type: "number", defaultValue: 45, min: 1, max: 95, step: 1 },
    ],
    compute(v) {
      const rev = num(v.revenue, 500000), spend = Math.max(1, num(v.adSpend, 125000)), margin = Math.max(1, num(v.marginPct, 45)) / 100;
      const roas = rev / spend;
      const beRoas = 1 / margin;
      const netContrib = rev * margin - spend;
      return {
        metrics: [
          { label: "Actual ROAS", value: `${roas.toFixed(2)}x`, highlight: true },
          { label: "Break-Even ROAS", value: `${beRoas.toFixed(2)}x` },
          { label: "Contribution After Ads", value: formatInr(netContrib), highlight: true },
        ],
      };
    },
  },
  {
    slug: "saas-cac-ltv-payback",
    hub: "business",
    title: "SaaS & Subscription CAC, LTV & Payback Period Calculator",
    description: "Compute Customer Lifetime Value (LTV), LTV:CAC ratio and CAC payback months.",
    keywords: ["ltv cac calculator", "saas metrics calculator", "cac payback period"],
    lastUpdated: UPDATED,
    fields: [
      { id: "arpu", label: "Monthly ARPU (₹)", type: "number", defaultValue: 1999, min: 1, step: 100 },
      { id: "gmPct", label: "Gross Margin (%)", type: "number", defaultValue: 80, min: 1, max: 100, step: 1 },
      { id: "churnPct", label: "Monthly Churn (%)", type: "number", defaultValue: 4, min: 0.1, max: 50, step: 0.5 },
      { id: "cac", label: "Customer Acquisition Cost — CAC (₹)", type: "number", defaultValue: 12000, min: 1, step: 500 },
    ],
    compute(v) {
      const arpu = num(v.arpu, 1999), gm = num(v.gmPct, 80) / 100, churn = Math.max(0.001, num(v.churnPct, 4) / 100), cac = Math.max(1, num(v.cac, 12000));
      const ltv = (arpu * gm) / churn;
      const payback = cac / Math.max(1, arpu * gm);
      return {
        metrics: [
          { label: "Customer LTV", value: formatInr(ltv), highlight: true },
          { label: "LTV : CAC Ratio", value: `${(ltv / cac).toFixed(2)} : 1`, highlight: true },
          { label: "CAC Payback Period", value: `${payback.toFixed(1)} months` },
        ],
      };
    },
  },
  {
    slug: "startup-burn-rate-runway",
    hub: "business",
    title: "Startup Monthly Burn Rate & Cash Runway Calculator",
    description: "Calculate gross burn, net burn and months of cash runway remaining.",
    keywords: ["burn rate calculator", "startup runway calculator"],
    lastUpdated: UPDATED,
    fields: [
      { id: "cash", label: "Cash in Bank (₹)", type: "number", defaultValue: 4500000, min: 0, step: 100000 },
      { id: "rev", label: "Monthly Revenue (₹)", type: "number", defaultValue: 350000, min: 0, step: 25000 },
      { id: "exp", label: "Monthly Operating Expenses (₹)", type: "number", defaultValue: 750000, min: 0, step: 25000 },
    ],
    compute(v) {
      const cash = num(v.cash, 4500000), netBurn = num(v.exp, 750000) - num(v.rev, 350000);
      return {
        metrics: [
          { label: "Net Monthly Burn", value: netBurn <= 0 ? "Cash-Flow Positive" : formatInr(netBurn), highlight: true },
          { label: "Cash Runway", value: netBurn <= 0 ? "Infinite (Profitable)" : `${(cash / netBurn).toFixed(1)} months`, highlight: true },
          { label: "Gross Monthly Burn", value: formatInr(num(v.exp, 750000)) },
        ],
      };
    },
  },
  {
    slug: "eoq-inventory-reorder-point",
    hub: "business",
    title: "Inventory EOQ & Reorder Point Calculator",
    description: "Calculate Economic Order Quantity (EOQ) and Reorder Point for retail/warehouse stock.",
    keywords: ["eoq calculator", "reorder point calculator", "inventory management"],
    lastUpdated: UPDATED,
    fields: [
      { id: "demand", label: "Annual Demand (Units)", type: "number", defaultValue: 6000, min: 1, step: 100 },
      { id: "orderCost", label: "Cost per Purchase Order (₹)", type: "number", defaultValue: 800, min: 1, step: 50 },
      { id: "holdCost", label: "Annual Holding Cost per Unit (₹)", type: "number", defaultValue: 40, min: 1, step: 5 },
      { id: "leadDays", label: "Supplier Lead Time (Days)", type: "number", defaultValue: 7, min: 1, step: 1 },
    ],
    compute(v) {
      const D = num(v.demand, 6000), S = num(v.orderCost, 800), H = Math.max(0.1, num(v.holdCost, 40)), lead = num(v.leadDays, 7);
      const eoq = Math.round(Math.sqrt((2 * D * S) / H));
      const rop = Math.ceil((D / 365) * lead);
      return {
        metrics: [
          { label: "Optimal Order Qty (EOQ)", value: `${eoq.toLocaleString("en-IN")} units`, highlight: true },
          { label: "Reorder Point (Lead Demand)", value: `${rop.toLocaleString("en-IN")} units` },
          { label: "Orders per Year", value: `${(D / Math.max(1, eoq)).toFixed(1)}` },
        ],
      };
    },
  },
  {
    slug: "volumetric-courier-weight",
    hub: "business",
    title: "Courier Volumetric Weight Calculator (L×W×H ÷ 5000)",
    description: "Calculate air/surface volumetric weight vs dead weight for Shiprocket, Delhivery, BlueDart and Amazon.",
    keywords: ["volumetric weight calculator", "courier chargeable weight", "shiprocket weight calculator"],
    lastUpdated: UPDATED,
    fields: [
      { id: "l", label: "Length (cm)", type: "number", defaultValue: 30, min: 1, step: 1 },
      { id: "w", label: "Width (cm)", type: "number", defaultValue: 25, min: 1, step: 1 },
      { id: "h", label: "Height (cm)", type: "number", defaultValue: 20, min: 1, step: 1 },
      { id: "deadKg", label: "Actual Dead Weight (kg)", type: "number", defaultValue: 1.8, min: 0.05, step: 0.1 },
    ],
    compute(v) {
      const volKg = (num(v.l, 30) * num(v.w, 25) * num(v.h, 20)) / 5000;
      const dead = num(v.deadKg, 1.8);
      const chargeable = Math.max(volKg, dead);
      return {
        metrics: [
          { label: "Chargeable Weight", value: `${chargeable.toFixed(2)} kg`, highlight: true },
          { label: "Volumetric Weight", value: `${volKg.toFixed(2)} kg` },
          { label: "Billed Slab (0.5 kg steps)", value: `${(Math.ceil(chargeable * 2) / 2).toFixed(1)} kg` },
        ],
      };
    },
  },
  {
    slug: "cod-rto-margin-impact",
    hub: "business",
    title: "E-Commerce COD vs Prepaid RTO Profit Impact Calculator",
    description: "Measure how Return-to-Origin (RTO %) on Cash-on-Delivery orders erodes net profit.",
    keywords: ["rto impact calculator", "cod rto loss calculator", "ecommerce profit india"],
    lastUpdated: UPDATED,
    fields: [
      { id: "orders", label: "Monthly COD Orders", type: "number", defaultValue: 500, min: 1, step: 25 },
      { id: "aov", label: "Average Order Value (₹)", type: "number", defaultValue: 999, min: 50, step: 50 },
      { id: "rtoPct", label: "COD RTO Rate (%)", type: "number", defaultValue: 22, min: 0, max: 90, step: 1 },
      { id: "shipCost", label: "Two-Way Shipping + Packaging Loss/RTO (₹)", type: "number", defaultValue: 130, min: 0, step: 10 },
      { id: "marginPct", label: "Net Product Margin on Delivered (%)", type: "number", defaultValue: 30, min: 1, max: 90, step: 1 },
    ],
    compute(v) {
      const ord = num(v.orders, 500), aov = num(v.aov, 999), rto = num(v.rtoPct, 22) / 100, ship = num(v.shipCost, 130), gm = num(v.marginPct, 30) / 100;
      const delivered = Math.round(ord * (1 - rto));
      const rtoCount = ord - delivered;
      const grossProfit = delivered * aov * gm;
      const rtoLoss = rtoCount * ship;
      return {
        metrics: [
          { label: "Net Profit After RTO", value: formatInr(grossProfit - rtoLoss), highlight: true },
          { label: "Delivered vs RTO Orders", value: `${delivered} / ${rtoCount}` },
          { label: "Direct RTO Logistics Loss", value: formatInr(rtoLoss) },
        ],
      };
    },
  },
  {
    slug: "gst-composition-scheme-tax",
    hub: "business",
    title: "GST Composition Scheme Tax Calculator (1% / 5% / 6%)",
    description: "Calculate quarterly Composition GST liability for Traders/Manufacturers (1%), Restaurants (5%) or Services (6%).",
    keywords: ["gst composition scheme calculator", "1 percent gst calculator"],
    lastUpdated: UPDATED,
    fields: [
      { id: "turnover", label: "Quarterly Taxable Turnover (₹)", type: "number", defaultValue: 1200000, min: 0, step: 25000 },
      {
        id: "rate",
        label: "Composition Rate",
        type: "select",
        defaultValue: "1",
        options: [
          { label: "Traders / Manufacturers (1%)", value: "1" },
          { label: "Restaurants (Non-Alcohol) (5%)", value: "5" },
          { label: "Service Providers u/s 10(2A) (6%)", value: "6" },
        ],
      },
    ],
    compute(v) {
      const t = num(v.turnover, 1200000), r = num(v.rate, 1) / 100;
      const tax = t * r;
      return {
        metrics: [
          { label: "Composition Tax Payable", value: formatInr(tax), highlight: true },
          { label: "CGST / SGST Split", value: `${formatInr(tax / 2)} + ${formatInr(tax / 2)}` },
        ],
      };
    },
  },
  {
    slug: "trade-discount-chain-calc",
    hub: "business",
    title: "Series / Trade Discount Chain Calculator (e.g. 20% + 10% + 5%)",
    description: "Compute true effective discount and net invoice price for multi-tier wholesale discounts.",
    keywords: ["chain discount calculator", "series discount calculator", "wholesale discount"],
    lastUpdated: UPDATED,
    fields: [
      { id: "mrp", label: "List / MRP Price (₹)", type: "number", defaultValue: 10000, min: 1, step: 100 },
      { id: "d1", label: "First Discount (%)", type: "number", defaultValue: 20, min: 0, max: 99, step: 1 },
      { id: "d2", label: "Second Discount (%)", type: "number", defaultValue: 10, min: 0, max: 99, step: 1 },
      { id: "d3", label: "Cash / Early Discount (%)", type: "number", defaultValue: 5, min: 0, max: 99, step: 1 },
    ],
    compute(v) {
      const mrp = num(v.mrp, 10000);
      const net = mrp * (1 - num(v.d1) / 100) * (1 - num(v.d2) / 100) * (1 - num(v.d3) / 100);
      const eff = ((mrp - net) / Math.max(1, mrp)) * 100;
      return {
        metrics: [
          { label: "Net Invoice Price", value: formatInr(net, 2), highlight: true },
          { label: "Single Equivalent Discount", value: formatPct(eff) },
          { label: "Total Savings", value: formatInr(mrp - net, 2) },
        ],
      };
    },
  },
  {
    slug: "restaurant-food-cost-menu-price",
    hub: "business",
    title: "Restaurant Food Cost % & Menu Pricing Calculator",
    description: "Calculate dish food cost percentage and suggested menu price for target 28–32% food cost.",
    keywords: ["food cost percentage calculator", "restaurant menu pricing"],
    lastUpdated: UPDATED,
    fields: [
      { id: "ingCost", label: "Ingredient Cost per Plate (₹)", type: "number", defaultValue: 75, min: 1, step: 5 },
      { id: "targetPct", label: "Target Food Cost (%)", type: "number", defaultValue: 30, min: 10, max: 70, step: 1 },
    ],
    compute(v) {
      const cost = num(v.ingCost, 75), pct = Math.max(5, num(v.targetPct, 30)) / 100;
      const menu = cost / pct;
      return {
        metrics: [
          { label: "Suggested Menu Price (excl. GST)", value: formatInr(Math.ceil(menu)), highlight: true },
          { label: "Gross Margin per Plate", value: formatInr(menu - cost) },
          { label: "Menu Price incl. 5% GST", value: formatInr(Math.ceil(menu * 1.05)) },
        ],
      };
    },
  },
  {
    slug: "agency-billable-rate-utilization",
    hub: "business",
    title: "Agency / Consultant Billable Hourly Rate & Utilization Calculator",
    description: "Determine minimum hourly rate from target annual income, overhead and billable utilization %.",
    keywords: ["consultant hourly rate", "agency utilization calculator"],
    lastUpdated: UPDATED,
    fields: [
      { id: "targetAnnual", label: "Target Annual Take-Home + Overhead (₹)", type: "number", defaultValue: 2400000, min: 100000, step: 100000 },
      { id: "utilPct", label: "Billable Utilization (%)", type: "number", defaultValue: 65, min: 20, max: 95, step: 5 },
      { id: "weeks", label: "Working Weeks / Year", type: "number", defaultValue: 48, min: 20, max: 52, step: 1 },
    ],
    compute(v) {
      const hours = num(v.weeks, 48) * 40 * (num(v.utilPct, 65) / 100);
      const rate = num(v.targetAnnual, 2400000) / Math.max(1, hours);
      return {
        metrics: [
          { label: "Required Hourly Rate", value: `${formatInr(Math.ceil(rate))}/hr`, highlight: true },
          { label: "Day Rate (8 hrs)", value: `${formatInr(Math.ceil(rate * 8))}/day` },
          { label: "Annual Billable Hours", value: `${Math.round(hours)} hrs` },
        ],
      };
    },
  },
];

export const financeExtraPack: CalcToolDef[] = EXTRA_FINANCE_TOOLS;
export const businessExtraPack: CalcToolDef[] = EXTRA_BUSINESS_TOOLS;
