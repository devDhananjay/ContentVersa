import type { CalcToolDef } from "../../verse-types";
import { calcDef, clamp, fmtInr, fmtNum, fmtPct, fmtUsd, n, numField, s, selField } from "./helpers";

export const global1000Finance2: CalcToolDef[] = [
  calcDef({
    slug: "us-capital-gains-tax-estimator",
    hub: "finance",
    title: "US Short-Term vs Long-Term Capital Gains Tax Estimator",
    description: "Compare federal US capital gains tax on stocks/crypto held ≤1 year (ordinary rate) vs >1 year (0%/15%/20% LTCG).",
    keywords: ["us capital gains tax", "ltcg vs stcg us", "stock tax estimator"],
    disclaimer: "Federal estimate only; excludes state taxes and 3.8% NIIT above $200k/$250k MAGI.",
    fields: [
      numField("gain", "Realized Capital Gain ($)", 25000, { min: 0, step: 500 }),
      numField("ordinaryPct", "Your Ordinary Marginal Bracket (%)", 24, { min: 10, max: 37, step: 1 }),
      selField("ltcgRate", "Long-Term Bracket", "15", [
        { label: "0% (Lower Income)", value: "0" },
        { label: "15% (Most Filers)", value: "15" },
        { label: "20% (High Income)", value: "20" },
      ]),
    ],
    compute: (v) => {
      const g = Math.max(0, n(v.gain, 25000));
      const st = g * (clamp(n(v.ordinaryPct, 24), 10, 37) / 100);
      const lt = g * (clamp(n(v.ltcgRate, 15), 0, 20) / 100);
      return {
        primary: { label: "Tax Saved by Holding >1 Year", value: fmtUsd(Math.max(0, st - lt), 0), hint: `LTCG Tax: ${fmtUsd(lt, 0)} vs STCG Tax: ${fmtUsd(st, 0)}` },
      };
    },
  }),
  calcDef({
    slug: "uk-isa-tax-free-compounding-calc",
    hub: "finance",
    title: "UK Stocks & Shares ISA £20K Allowance Growth Calculator",
    description: "Project UK ISA tax-free investment growth over 5–40 years with annual contributions up to £20,000.",
    keywords: ["uk isa calculator", "stocks and shares isa", "20000 allowance"],
    fields: [
      numField("annualGbp", "Annual ISA Contribution (£)", 12000, { min: 100, max: 20000, step: 500 }),
      numField("years", "Investment Years", 20, { min: 1, max: 45, step: 1 }),
      numField("returnPct", "Annual Return (%)", 7, { min: 0, max: 18, step: 0.5 }),
    ],
    compute: (v) => {
      const c = clamp(n(v.annualGbp, 12000), 100, 20000);
      const r = clamp(n(v.returnPct, 7), 0, 18) / 100;
      const yrs = Math.round(clamp(n(v.years, 20), 1, 45));
      const fv = r === 0 ? c * yrs : c * (((1 + r) ** yrs - 1) / r);
      return {
        primary: { label: "Projected Tax-Free ISA", value: `£${fmtNum(fv, 0)}`, hint: `Total contributed: £${fmtNum(c * yrs, 0)}` },
        metrics: [{ label: "Tax-Free Gains", value: `£${fmtNum(fv - c * yrs, 0)}` }],
      };
    },
  }),
  calcDef({
    slug: "uk-vat-add-remove-20pct-calc",
    hub: "finance",
    title: "UK / EU VAT (20% / 19% / 5%) Add & Reverse Calculator",
    description: "Add or extract VAT from net or gross invoice totals for UK (20%), Germany (19%), and reduced 5% VAT rates.",
    keywords: ["uk vat calculator", "reverse vat 20%", "net to gross vat"],
    fields: [
      numField("amount", "Amount (£ / €)", 1200, { min: 0, step: 10 }),
      numField("vatPct", "VAT Rate (%)", 20, { min: 0, max: 30, step: 1 }),
      selField("mode", "Direction", "remove", [
        { label: "Extract VAT from Gross Total", value: "remove" },
        { label: "Add VAT to Net Amount", value: "add" },
      ]),
    ],
    compute: (v) => {
      const amt = Math.max(0, n(v.amount, 1200));
      const r = clamp(n(v.vatPct, 20), 0, 30) / 100;
      if (s(v.mode) === "add") {
        const vat = amt * r;
        return { primary: { label: "Gross Total (incl. VAT)", value: fmtNum(amt + vat, 2), hint: `VAT amount: ${fmtNum(vat, 2)}` } };
      }
      const net = amt / (1 + r);
      return { primary: { label: "Net Amount (excl. VAT)", value: fmtNum(net, 2), hint: `Included VAT: ${fmtNum(amt - net, 2)}` } };
    },
  }),
  calcDef({
    slug: "bond-current-yield-vs-coupon-calc",
    hub: "finance",
    title: "Bond Current Yield & Annual Coupon Income Calculator",
    description: "Calculate annual coupon cashflow and current yield for corporate or government bonds trading at discount or premium.",
    keywords: ["bond current yield", "coupon income", "bond discount premium"],
    fields: [
      numField("faceVal", "Face / Par Value ($)", 1000, { min: 100, step: 100 }),
      numField("couponPct", "Coupon Rate (%)", 5.0, { min: 0, max: 20, step: 0.25 }),
      numField("marketPrice", "Current Market Price ($)", 940, { min: 10, step: 10 }),
    ],
    compute: (v) => {
      const F = Math.max(100, n(v.faceVal, 1000));
      const c = Math.max(0, n(v.couponPct, 5)) / 100;
      const P = Math.max(10, n(v.marketPrice, 940));
      const annualCoupon = F * c;
      const curYield = (annualCoupon / P) * 100;
      return {
        primary: { label: "Current Yield", value: fmtPct(curYield, 2), hint: `Annual coupon: ${fmtUsd(annualCoupon, 2)} (${P < F ? "Trading at Discount" : P > F ? "Trading at Premium" : "At Par"})` },
      };
    },
  }),
  calcDef({
    slug: "zero-coupon-bond-price-calc",
    hub: "finance",
    title: "Zero-Coupon Bond Fair Price & Yield Calculator",
    description: "Calculate the present value purchase price of a zero-coupon bond given face value, YTM, and years to maturity.",
    keywords: ["zero coupon bond", "bond present value", "discount bond price"],
    fields: [
      numField("faceVal", "Maturity Face Value ($)", 1000, { min: 100, step: 100 }),
      numField("ytmPct", "Target Annual Yield (%)", 5.5, { min: 0.1, max: 25, step: 0.25 }),
      numField("years", "Years to Maturity", 10, { min: 1, max: 50, step: 1 }),
    ],
    compute: (v) => {
      const F = Math.max(100, n(v.faceVal, 1000));
      const y = clamp(n(v.ytmPct, 5.5), 0.1, 25) / 100;
      const yrs = Math.max(1, n(v.years, 10));
      const price = F / (1 + y) ** yrs;
      return {
        primary: { label: "Fair Present Value Price", value: fmtUsd(price, 2), hint: `Total gain at maturity: ${fmtUsd(F - price, 2)}` },
      };
    },
  }),
  calcDef({
    slug: "portfolio-alpha-benchmark-calc",
    hub: "finance",
    title: "Jensen's Alpha (Portfolio Outperformance) Calculator",
    description: "Measure active portfolio manager alpha vs CAPM expected return given Beta and benchmark index return.",
    keywords: ["jensens alpha", "portfolio alpha calculator", "benchmark outperformance"],
    fields: [
      numField("portPct", "Actual Portfolio Return (%)", 16, { min: -90, max: 200, step: 0.5 }),
      numField("benchPct", "Benchmark Return (%)", 11, { min: -90, max: 200, step: 0.5 }),
      numField("rfPct", "Risk-Free Rate (%)", 4, { min: 0, max: 20, step: 0.25 }),
      numField("beta", "Portfolio Beta (β)", 1.1, { min: 0, max: 4, step: 0.05 }),
    ],
    compute: (v) => {
      const rf = n(v.rfPct, 4);
      const capm = rf + n(v.beta, 1.1) * (n(v.benchPct, 11) - rf);
      const alpha = n(v.portPct, 16) - capm;
      return {
        primary: { label: "Jensen's Alpha (α)", value: `${alpha >= 0 ? "+" : ""}${fmtPct(alpha, 2)}`, hint: `CAPM expected return: ${fmtPct(capm, 2)}` },
      };
    },
  }),
  calcDef({
    slug: "real-estate-gross-rent-multiplier",
    hub: "finance",
    title: "Real Estate GRM (Gross Rent Multiplier) & 1% Rule Check",
    description: "Screen rental properties quickly using Gross Rent Multiplier (Price ÷ Annual Rent) and the 1% monthly rent rule.",
    keywords: ["gross rent multiplier", "1 percent rule real estate", "property screen"],
    fields: [
      numField("price", "Property Purchase Price ($)", 280000, { min: 10000, step: 5000 }),
      numField("monthlyRent", "Monthly Gross Rent ($)", 2400, { min: 100, step: 100 }),
    ],
    compute: (v) => {
      const p = Math.max(10000, n(v.price, 280000));
      const r = Math.max(100, n(v.monthlyRent, 2400));
      const grm = p / (r * 12);
      const pctRule = (r / p) * 100;
      return {
        primary: { label: "Gross Rent Multiplier (GRM)", value: `${fmtNum(grm, 2)} yrs`, hint: `Monthly rent/price ratio: ${fmtPct(pctRule, 2)} (1% rule target: ≥1.0%)` },
      };
    },
  }),
  calcDef({
    slug: "escrow-closing-costs-buyer-est",
    hub: "finance",
    title: "Home Buyer Closing Costs & Cash-to-Close Estimator",
    description: "Estimate total cash needed at closing (down payment + origination, appraisal, title, and prepaid escrow).",
    keywords: ["closing costs calculator", "cash to close", "home buyer fees"],
    fields: [
      numField("price", "Home Purchase Price ($)", 400000, { min: 10000, step: 5000 }),
      numField("downPct", "Down Payment (%)", 10, { min: 0, max: 90, step: 1 }),
      numField("closingPct", "Estimated Closing Costs (%)", 3.2, { min: 0.5, max: 8, step: 0.2 }),
    ],
    compute: (v) => {
      const p = Math.max(10000, n(v.price, 400000));
      const down = p * (clamp(n(v.downPct, 10), 0, 90) / 100);
      const close = p * (clamp(n(v.closingPct, 3.2), 0.5, 8) / 100);
      return {
        primary: { label: "Total Cash to Close", value: fmtUsd(down + close, 0), hint: `Down payment: ${fmtUsd(down, 0)} + Closing: ${fmtUsd(close, 0)}` },
      };
    },
  }),
  calcDef({
    slug: "emergency-fund-3-6-12-months-calc",
    hub: "finance",
    title: "Household Emergency Fund Target (3 / 6 / 12 Months)",
    description: "Calculate exact emergency reserve targets for essential monthly expenses across 3-month, 6-month, and 12-month buffers.",
    keywords: ["emergency fund target", "rainy day fund", "household buffer"],
    fields: [
      numField("housing", "Monthly Rent / Mortgage ($)", 1800, { min: 0, step: 100 }),
      numField("utilitiesFood", "Groceries, Utilities & Transport ($)", 1100, { min: 0, step: 100 }),
      numField("debtInsurance", "Minimum Debt & Insurance ($)", 600, { min: 0, step: 50 }),
      numField("currentSaved", "Current Emergency Savings ($)", 8000, { min: 0, step: 500 }),
    ],
    compute: (v) => {
      const monthly = Math.max(0, n(v.housing, 1800)) + Math.max(0, n(v.utilitiesFood, 1100)) + Math.max(0, n(v.debtInsurance, 600));
      const cur = Math.max(0, n(v.currentSaved, 8000));
      const sixMo = monthly * 6;
      return {
        primary: { label: "6-Month Target", value: fmtUsd(sixMo, 0), hint: `Current runway: ${fmtNum(monthly ? cur / monthly : 0, 1)} months` },
        metrics: [
          { label: "3-Month Target", value: fmtUsd(monthly * 3, 0) },
          { label: "12-Month Target", value: fmtUsd(monthly * 12, 0) },
          { label: "Gap to 6-Month Goal", value: fmtUsd(Math.max(0, sixMo - cur), 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "net-worth-fire-coast-number-calc",
    hub: "finance",
    title: "Coast FIRE Number & Age Readiness Calculator",
    description: "Calculate how much invested today will compound to your full retirement FIRE number without adding another dollar.",
    keywords: ["coast fire calculator", "fire number", "financial independence"],
    fields: [
      numField("annualSpend", "Target Retirement Annual Spend ($)", 60000, { min: 5000, step: 2500 }),
      numField("swrPct", "Safe Withdrawal Rate (%)", 4, { min: 2, max: 6, step: 0.25 }),
      numField("yearsToRetire", "Years Until Traditional Retirement", 25, { min: 1, max: 50, step: 1 }),
      numField("realReturnPct", "Real Return After Inflation (%)", 6, { min: 1, max: 15, step: 0.5 }),
    ],
    compute: (v) => {
      const fireNum = Math.max(5000, n(v.annualSpend, 60000)) / (clamp(n(v.swrPct, 4), 2, 6) / 100);
      const r = clamp(n(v.realReturnPct, 6), 1, 15) / 100;
      const yrs = Math.max(1, n(v.yearsToRetire, 25));
      const coastNum = fireNum / (1 + r) ** yrs;
      return {
        primary: { label: "Coast FIRE Number Today", value: fmtUsd(coastNum, 0), hint: `Full FIRE target (${n(v.swrPct, 4)}% SWR): ${fmtUsd(fireNum, 0)}` },
      };
    },
  }),
  calcDef({
    slug: "freelance-hourly-rate-target-calc",
    hub: "finance",
    title: "Freelancer Target Hourly Rate & Billable Utilization Calc",
    description: "Convert desired annual net income, business overhead, taxes, and non-billable time into a minimum hourly billing rate.",
    keywords: ["freelance hourly rate", "consultant rate calculator", "billable hours"],
    fields: [
      numField("targetNet", "Desired Annual Take-Home ($)", 90000, { min: 5000, step: 2500 }),
      numField("expenses", "Annual Business Overhead ($)", 8000, { min: 0, step: 500 }),
      numField("taxPct", "Self-Employment + Income Tax (%)", 28, { min: 0, max: 55, step: 1 }),
      numField("billableHrsWk", "Billable Hours / Week", 25, { min: 5, max: 60, step: 1 }),
      numField("weeksYr", "Working Weeks / Year", 48, { min: 10, max: 52, step: 1 }),
    ],
    compute: (v) => {
      const grossNeeded = Math.max(5000, n(v.targetNet, 90000)) / (1 - clamp(n(v.taxPct, 28), 0, 55) / 100) + Math.max(0, n(v.expenses, 8000));
      const hrs = Math.max(5, n(v.billableHrsWk, 25)) * Math.max(10, n(v.weeksYr, 48));
      const rate = grossNeeded / hrs;
      return {
        primary: { label: "Minimum Hourly Rate", value: fmtUsd(rate, 2) + "/hr", hint: `Required gross revenue: ${fmtUsd(grossNeeded, 0)}/yr (${hrs} billable hrs)` },
        metrics: [{ label: "Equivalent Day Rate (8h)", value: fmtUsd(rate * 8, 0) }],
      };
    },
  }),
  calcDef({
    slug: "india-credit-card-emi-gst-fee-calc",
    hub: "finance",
    title: "India Credit Card EMI + 18% GST on Interest & Processing Fee",
    description: "Calculate true Indian credit card EMI cost including 18% GST charged on monthly interest and processing fee.",
    keywords: ["credit card emi gst", "india card emi", "18% gst on interest"],
    fields: [
      numField("amount", "Purchase Amount (₹)", 60000, { min: 1000, step: 1000 }),
      numField("ratePct", "Annual Interest Rate (%)", 15, { min: 0, max: 45, step: 0.5 }),
      numField("months", "Tenure (months)", 12, { min: 3, max: 36, step: 3 }),
      numField("procFee", "Processing Fee (₹)", 299, { min: 0, step: 50 }),
    ],
    compute: (v) => {
      const P = Math.max(1000, n(v.amount, 60000));
      const m = Math.max(3, n(v.months, 12));
      const r = clamp(n(v.ratePct, 15), 0, 45) / 100 / 12;
      const emi = r === 0 ? P / m : (P * r * (1 + r) ** m) / ((1 + r) ** m - 1);
      const totalInt = Math.max(0, emi * m - P);
      const proc = Math.max(0, n(v.procFee, 299));
      const gst = (totalInt + proc) * 0.18;
      return {
        primary: { label: "True Total Outflow", value: fmtInr(P + totalInt + proc + gst), hint: `18% GST on interest & fee: ${fmtInr(gst)}` },
        metrics: [
          { label: "Base Monthly EMI", value: fmtInr(emi) },
          { label: "Total Interest + Fee", value: fmtInr(totalInt + proc) },
        ],
      };
    },
  }),
  calcDef({
    slug: "india-fixed-deposit-quarterly-compounding",
    hub: "finance",
    title: "India Bank FD Quarterly Compounding & Post-Tax Yield",
    description: "Calculate exact Indian bank FD maturity with quarterly compounding and post-tax return across 10%/20%/30% slabs.",
    keywords: ["india fd quarterly compounding", "post tax fd return", "bank fd maturity"],
    fields: [
      numField("principal", "FD Deposit (₹)", 500000, { min: 1000, step: 10000 }),
      numField("ratePct", "FD Interest Rate (% p.a.)", 7.25, { min: 1, max: 15, step: 0.25 }),
      numField("years", "Tenure (years)", 3, { min: 0.25, max: 10, step: 0.25 }),
      numField("taxSlabPct", "Income Tax Slab (%)", 30, { min: 0, max: 35, step: 5 }),
    ],
    compute: (v) => {
      const P = Math.max(1000, n(v.principal, 500000));
      const r = clamp(n(v.ratePct, 7.25), 1, 15) / 100;
      const yrs = Math.max(0.25, n(v.years, 3));
      const mat = P * (1 + r / 4) ** (4 * yrs);
      const interest = mat - P;
      const tax = interest * (clamp(n(v.taxSlabPct, 30), 0, 35) / 100);
      const postTaxMat = mat - tax;
      const postTaxCagr = ((postTaxMat / P) ** (1 / yrs) - 1) * 100;
      return {
        primary: { label: "Post-Tax Maturity", value: fmtInr(postTaxMat), hint: `Pre-tax maturity: ${fmtInr(mat)} | Post-tax CAGR: ${fmtPct(postTaxCagr, 2)}` },
        metrics: [
          { label: "Gross Interest", value: fmtInr(interest) },
          { label: "Est. Tax Liability", value: fmtInr(tax) },
        ],
      };
    },
  }),
  calcDef({
    slug: "rule-of-300-retirement-corpus-check",
    hub: "finance",
    title: "Rule of 300 / 25x Annual Expense Retirement Check",
    description: "Quickly calculate your 25x annual expense (300x monthly expense) target and current progress percentage.",
    keywords: ["rule of 300", "25x retirement rule", "fire readiness"],
    fields: [
      numField("monthlySpend", "Monthly Retirement Expenses ($ or ₹)", 4000, { min: 100, step: 250 }),
      numField("currentCorpus", "Current Invested Portfolio", 350000, { min: 0, step: 5000 }),
    ],
    compute: (v) => {
      const target = Math.max(100, n(v.monthlySpend, 4000)) * 300;
      const cur = Math.max(0, n(v.currentCorpus, 350000));
      return {
        primary: { label: "300x Retirement Target", value: fmtNum(target, 0), hint: `Progress: ${fmtPct((cur / target) * 100, 1)}` },
        metrics: [{ label: "Remaining Gap", value: fmtNum(Math.max(0, target - cur), 0) }],
      };
    },
  }),
  calcDef({
    slug: "car-depreciation-resale-value-calc",
    hub: "finance",
    title: "Car Depreciation & 5-Year Resale Value Estimator",
    description: "Estimate vehicle depreciation year-by-year (20% Year 1, 15%/yr thereafter) and total ownership value loss.",
    keywords: ["car depreciation calculator", "vehicle resale value", "auto depreciation"],
    fields: [
      numField("newPrice", "Purchase Price ($ or ₹)", 35000, { min: 1000, step: 1000 }),
      numField("years", "Ownership Years", 5, { min: 1, max: 15, step: 1 }),
    ],
    compute: (v) => {
      const p = Math.max(1000, n(v.newPrice, 35000));
      const yrs = Math.round(clamp(n(v.years, 5), 1, 15));
      const val = p * 0.8 * 0.85 ** Math.max(0, yrs - 1);
      return {
        primary: { label: `Est. Resale Value (Yr ${yrs})`, value: fmtNum(val, 0), hint: `Total depreciation: ${fmtNum(p - val, 0)} (${fmtPct(((p - val) / p) * 100, 1)})` },
      };
    },
  }),
  calcDef({
    slug: "savings-bond-inflation-i-bond-calc",
    hub: "finance",
    title: "Inflation-Linked Bond (TIPS / I-Bond) Composite Yield",
    description: "Calculate composite annualized return from fixed base rate + semiannual inflation rate.",
    keywords: ["i bond calculator", "tips yield", "inflation linked bond"],
    fields: [
      numField("fixedPct", "Fixed Rate (%)", 1.2, { min: 0, max: 10, step: 0.1 }),
      numField("inflPct", "Annualized Inflation Rate (%)", 3.1, { min: -2, max: 20, step: 0.1 }),
    ],
    compute: (v) => {
      const f = Math.max(0, n(v.fixedPct, 1.2)) / 100;
      const inf = n(v.inflPct, 3.1) / 100;
      const comp = (f + inf + f * (inf / 2)) * 100;
      return { primary: { label: "Composite Annual Yield", value: fmtPct(comp, 2) } };
    },
  }),
  calcDef({
    slug: "paycheck-biweekly-vs-semimonthly",
    hub: "finance",
    title: "Bi-Weekly (26) vs Semi-Monthly (24) Paycheck Converter",
    description: "Convert annual salary into per-paycheck gross amounts for Weekly, Bi-Weekly, Semi-Monthly, and Monthly cycles.",
    keywords: ["biweekly vs semimonthly", "paycheck frequency", "26 vs 24 paychecks"],
    fields: [
      numField("annualSalary", "Annual Gross Salary ($)", 85000, { min: 1000, step: 1000 }),
    ],
    compute: (v) => {
      const sal = Math.max(1000, n(v.annualSalary, 85000));
      return {
        primary: { label: "Bi-Weekly Gross (26/yr)", value: fmtUsd(sal / 26, 2), hint: `Semi-Monthly (24/yr): ${fmtUsd(sal / 24, 2)}` },
        metrics: [
          { label: "Weekly (52/yr)", value: fmtUsd(sal / 52, 2) },
          { label: "Monthly (12/yr)", value: fmtUsd(sal / 12, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "credit-card-payoff-months-calc",
    hub: "finance",
    title: "Credit Card Payoff Months & Total Interest Calculator",
    description: "Find exact months to become debt-free and total interest paid given balance, APR, and fixed monthly payment.",
    keywords: ["credit card payoff months", "debt free date", "apr payoff"],
    fields: [
      numField("balance", "Card Balance ($)", 6500, { min: 50, step: 100 }),
      numField("aprPct", "Card APR (%)", 21.99, { min: 0, max: 45, step: 0.5 }),
      numField("monthlyPay", "Fixed Monthly Payment ($)", 280, { min: 10, step: 20 }),
    ],
    compute: (v) => {
      let bal = Math.max(50, n(v.balance, 6500));
      const r = clamp(n(v.aprPct, 21.99), 0, 45) / 100 / 12;
      const pmt = Math.max(10, n(v.monthlyPay, 280));
      if (pmt <= bal * r) {
        return { primary: { label: "Payoff Status", value: "Never Pays Off", hint: `Payment must exceed monthly interest (${fmtUsd(bal * r, 2)})` } };
      }
      let mo = 0, totalInt = 0;
      while (bal > 0.01 && mo < 600) {
        const interest = bal * r;
        totalInt += interest;
        bal = bal + interest - pmt;
        mo++;
      }
      return {
        primary: { label: "Months to Debt-Free", value: `${mo} months`, hint: `${fmtNum(mo / 12, 1)} years · Total interest: ${fmtUsd(totalInt, 0)}` },
      };
    },
  }),
  calcDef({
    slug: "forex-lot-margin-required-calc",
    hub: "finance",
    title: "Forex Margin Required & Leverage Calculator",
    description: "Calculate required account margin for Standard (100k), Mini (10k), and Micro (1k) forex lots at a chosen leverage.",
    keywords: ["forex margin calculator", "leverage margin", "lot size margin"],
    fields: [
      numField("lots", "Position Size (Standard Lots)", 0.5, { min: 0.01, step: 0.1 }),
      numField("leverage", "Account Leverage (e.g. 50 for 50:1)", 50, { min: 1, max: 500, step: 10 }),
      numField("pairPrice", "Pair Exchange Rate (e.g. 1.08)", 1.08, { min: 0.01, step: 0.01 }),
    ],
    compute: (v) => {
      const units = Math.max(0.01, n(v.lots, 0.5)) * 100000;
      const notional = units * Math.max(0.01, n(v.pairPrice, 1.08));
      const margin = notional / Math.max(1, n(v.leverage, 50));
      return {
        primary: { label: "Required Margin", value: fmtUsd(margin, 2), hint: `Notional exposure: ${fmtUsd(notional, 0)}` },
      };
    },
  }),
  calcDef({
    slug: "india-nps-tier1-tax-benefit-80ccd",
    hub: "finance",
    title: "India NPS 80CCD(1B) + 80CCD(2) Corporate Tax Saver",
    description: "Calculate combined Indian income tax savings from personal ₹50,000 80CCD(1B) and employer 80CCD(2) NPS contributions.",
    keywords: ["nps 80ccd 2", "nps corporate tax", "india nps tax saver"],
    fields: [
      numField("basicDa", "Annual Basic + DA (₹)", 900000, { min: 100000, step: 50000 }),
      numField("empNpsPct", "Employer NPS % (up to 14% New Regime)", 10, { min: 0, max: 14, step: 1 }),
      numField("slabPct", "Tax Slab (%) incl. 4% cess", 31.2, { min: 0, max: 43, step: 1 }),
    ],
    compute: (v) => {
      const empyr = Math.max(100000, n(v.basicDa, 900000)) * (clamp(n(v.empNpsPct, 10), 0, 14) / 100);
      const slab = clamp(n(v.slabPct, 31.2), 0, 43) / 100;
      const savedNew = empyr * slab;
      const savedOld = (empyr + 50000) * slab;
      return {
        primary: { label: "Annual Tax Saved (New Regime)", value: fmtInr(savedNew), hint: `Old Regime (incl. ₹50k 80CCD(1B)): ${fmtInr(savedOld)}` },
        metrics: [{ label: "Employer Annual NPS", value: fmtInr(empyr) }],
      };
    },
  }),
  calcDef({
    slug: "gift-tax-annual-exclusion-planner",
    hub: "finance",
    title: "Multi-Recipient Annual Gift Transfer Planner",
    description: "Calculate total tax-free annual gifts across multiple recipients and spouses under a per-recipient annual exclusion.",
    keywords: ["annual gift exclusion", "family wealth transfer", "gift planner"],
    fields: [
      numField("exclusionPerPerson", "Annual Exclusion per Recipient ($)", 19000, { min: 1000, step: 1000 }),
      numField("recipients", "Number of Recipients", 4, { min: 1, max: 50, step: 1 }),
      numField("donors", "Number of Donors (1=Single, 2=Couple)", 2, { min: 1, max: 2, step: 1 }),
    ],
    compute: (v) => {
      const total = Math.max(1000, n(v.exclusionPerPerson, 19000)) * Math.max(1, n(v.recipients, 4)) * Math.round(clamp(n(v.donors, 2), 1, 2));
      return {
        primary: { label: "Annual Exclusion Capacity", value: fmtUsd(total, 0), hint: `Over 5 years: ${fmtUsd(total * 5, 0)}` },
      };
    },
  }),
  calcDef({
    slug: "dollar-cost-averaging-vs-lump-sum",
    hub: "finance",
    title: "Lump Sum vs 12-Month DCA Return Comparison",
    description: "Compare ending value of investing a lump sum immediately vs spreading into 12 equal monthly DCA installments.",
    keywords: ["lump sum vs dca", "dollar cost averaging", "sip vs lumpsum"],
    fields: [
      numField("totalCapital", "Total Capital to Invest ($)", 60000, { min: 1000, step: 1000 }),
      numField("annualReturnPct", "Expected Annual Market Return (%)", 10, { min: -30, max: 50, step: 1 }),
      numField("cashApyPct", "Idle Cash Savings APY (%)", 4, { min: 0, max: 15, step: 0.5 }),
    ],
    compute: (v) => {
      const cap = Math.max(1000, n(v.totalCapital, 60000));
      const rMo = n(v.annualReturnPct, 10) / 100 / 12;
      const cMo = n(v.cashApyPct, 4) / 100 / 12;
      const lumpFv = cap * (1 + rMo) ** 12;
      const step = cap / 12;
      let dcaFv = 0;
      for (let m = 0; m < 12; m++) dcaFv += step * (1 + rMo) ** (12 - m);
      // Add idle cash interest on remaining balance
      for (let m = 1; m < 12; m++) dcaFv += (cap - step * m) * cMo;
      return {
        primary: { label: "12-Month Lump Sum vs DCA", value: `${fmtUsd(lumpFv, 0)} vs ${fmtUsd(dcaFv, 0)}`, hint: `Difference: ${fmtUsd(Math.abs(lumpFv - dcaFv), 0)}` },
      };
    },
  }),
  calcDef({
    slug: "stock-options-rsu-vesting-tax-calc",
    hub: "finance",
    title: "RSU Vesting Schedule & Net After-Tax Shares Calculator",
    description: "Calculate vested RSU value, tax withholding shares sold-to-cover, and net shares delivered per vesting event.",
    keywords: ["rsu vesting calculator", "sell to cover rsu", "tech equity tax"],
    fields: [
      numField("totalShares", "Total RSU Grant (Shares)", 1000, { min: 1, step: 50 }),
      numField("sharePrice", "Current Share Price ($)", 180, { min: 1, step: 5 }),
      numField("vestPct", "Shares Vesting This Event (%)", 25, { min: 1, max: 100, step: 5 }),
      numField("withholdPct", "Tax Withholding Rate (%)", 30, { min: 0, max: 55, step: 2 }),
    ],
    compute: (v) => {
      const vested = Math.max(1, n(v.totalShares, 1000)) * (clamp(n(v.vestPct, 25), 1, 100) / 100);
      const price = Math.max(1, n(v.sharePrice, 180));
      const gross = vested * price;
      const tax = gross * (clamp(n(v.withholdPct, 30), 0, 55) / 100);
      const netShares = vested * (1 - clamp(n(v.withholdPct, 30), 0, 55) / 100);
      return {
        primary: { label: "Net Take-Home Value", value: fmtUsd(gross - tax, 0), hint: `Net shares kept: ${fmtNum(netShares, 1)} of ${fmtNum(vested, 1)} vested` },
        metrics: [{ label: "Tax Withheld", value: fmtUsd(tax, 0) }],
      };
    },
  }),
  calcDef({
    slug: "precious-metal-gold-carat-value-calc",
    hub: "finance",
    title: "Gold Scrap / Purity Value (24K / 22K / 18K / 14K) Calculator",
    description: "Calculate pure gold content in grams and fair melt value for 24K, 22K, 18K, and 14K jewelry.",
    keywords: ["gold carat value", "22k 18k melt value", "gold purity calculator"],
    fields: [
      numField("grams", "Jewelry Weight (grams)", 20, { min: 0.1, step: 1 }),
      selField("karat", "Gold Purity", "22", [
        { label: "24K (99.9%)", value: "24" },
        { label: "22K (91.6%)", value: "22" },
        { label: "18K (75.0%)", value: "18" },
        { label: "14K (58.5%)", value: "14" },
      ]),
      numField("rate24k", "24K Spot Rate per Gram (₹ or $)", 8200, { min: 1, step: 50 }),
    ],
    compute: (v) => {
      const g = Math.max(0.1, n(v.grams, 20));
      const k = n(v.karat, 22);
      const purity = k === 24 ? 0.999 : k === 22 ? 0.916 : k === 18 ? 0.75 : 0.585;
      const pureGrams = g * purity;
      const val = pureGrams * Math.max(1, n(v.rate24k, 8200));
      return {
        primary: { label: "Fair Gold Melt Value", value: fmtNum(val, 0), hint: `Pure 24K gold content: ${fmtNum(pureGrams, 2)} g` },
      };
    },
  }),
  calcDef({
    slug: "mortgage-arm-rate-reset-shock-calc",
    hub: "finance",
    title: "Adjustable-Rate Mortgage (ARM) Reset Payment Shock",
    description: "Calculate how much a monthly mortgage payment jumps when an introductory ARM resets to a higher indexed rate.",
    keywords: ["arm mortgage reset", "payment shock calculator", "adjustable rate mortgage"],
    fields: [
      numField("balance", "Remaining Balance at Reset ($)", 320000, { min: 1000, step: 5000 }),
      numField("remYears", "Remaining Years", 25, { min: 1, max: 30, step: 1 }),
      numField("oldRate", "Intro Rate (%)", 4.5, { min: 0.5, max: 20, step: 0.25 }),
      numField("newRate", "Reset Rate (%)", 7.25, { min: 0.5, max: 20, step: 0.25 }),
    ],
    compute: (v) => {
      const P = Math.max(1000, n(v.balance, 320000));
      const m = Math.round(clamp(n(v.remYears, 25), 1, 30)) * 12;
      const pmt = (rate: number) => {
        const r = Math.max(0.01, rate) / 100 / 12;
        return (P * r * (1 + r) ** m) / ((1 + r) ** m - 1);
      };
      const oldP = pmt(n(v.oldRate, 4.5)), newP = pmt(n(v.newRate, 7.25));
      return {
        primary: { label: "Monthly Payment Jump", value: `+${fmtUsd(newP - oldP, 2)}/mo`, hint: `Old: ${fmtUsd(oldP, 0)} → New: ${fmtUsd(newP, 0)}` },
      };
    },
  }),
  calcDef({
    slug: "pet-ownership-annual-budget-calc",
    hub: "finance",
    title: "Pet Ownership Monthly & Annual Cost Estimator",
    description: "Budget monthly and annual costs for food, vet care, pet insurance, grooming, and supplies.",
    keywords: ["pet cost calculator", "dog annual budget", "vet insurance budget"],
    fields: [
      numField("foodMo", "Monthly Food & Treats ($)", 85, { min: 0, step: 10 }),
      numField("insMo", "Monthly Pet Insurance ($)", 45, { min: 0, step: 5 }),
      numField("vetAnnual", "Annual Routine Vet & Vaccines ($)", 400, { min: 0, step: 50 }),
      numField("groomAnnual", "Annual Grooming & Boarding ($)", 500, { min: 0, step: 50 }),
    ],
    compute: (v) => {
      const annual = (Math.max(0, n(v.foodMo, 85)) + Math.max(0, n(v.insMo, 45))) * 12 + Math.max(0, n(v.vetAnnual, 400)) + Math.max(0, n(v.groomAnnual, 500));
      return {
        primary: { label: "Annual Pet Budget", value: fmtUsd(annual, 0), hint: `Monthly average: ${fmtUsd(annual / 12, 2)}/mo` },
      };
    },
  }),
];
