import type { CalcToolDef } from "../../verse-types";
import { calcDef, clamp, fmtInr, fmtNum, fmtPct, fmtUsd, n, numField, s, selField } from "./helpers";

export const global1000Finance1: CalcToolDef[] = [
  calcDef({
    slug: "us-401k-employer-match-growth-calc",
    hub: "finance",
    title: "401(k) Contribution & Employer Match Retirement Calculator",
    description: "Project US 401(k) retirement balance with employee deferral, employer match cap, annual salary growth, and compounding.",
    keywords: ["401k calculator", "employer match", "us retirement savings"],
    disclaimer: "Illustrative projection; assumes constant annual return and does not model IRS annual contribution cap changes.",
    fields: [
      numField("salary", "Annual Gross Salary ($)", 90000, { min: 1000, step: 1000 }),
      numField("empPct", "Employee Contribution (%)", 8, { min: 0, max: 50, step: 0.5 }),
      numField("matchPct", "Employer Match (% of salary)", 4, { min: 0, max: 20, step: 0.5 }),
      numField("years", "Years to Retirement", 25, { min: 1, max: 50, step: 1 }),
      numField("returnPct", "Expected Annual Return (%)", 7.5, { min: 0, max: 20, step: 0.5 }),
    ],
    compute: (v) => {
      const sal = Math.max(1000, n(v.salary, 90000));
      const annualContrib = sal * ((clamp(n(v.empPct, 8), 0, 50) + clamp(n(v.matchPct, 4), 0, 20)) / 100);
      const r = clamp(n(v.returnPct, 7.5), 0, 20) / 100 / 12;
      const m = Math.round(clamp(n(v.years, 25), 1, 50)) * 12;
      const monthly = annualContrib / 12;
      const fv = r === 0 ? monthly * m : monthly * (((1 + r) ** m - 1) / r);
      const totalEmp = sal * (clamp(n(v.empPct, 8), 0, 50) / 100) * (m / 12);
      const totalMatch = sal * (clamp(n(v.matchPct, 4), 0, 20) / 100) * (m / 12);
      return {
        primary: { label: "Projected 401(k) Balance", value: fmtUsd(fv, 0), hint: `Free employer match contributed: ${fmtUsd(totalMatch, 0)}` },
        metrics: [
          { label: "Your Contributions", value: fmtUsd(totalEmp, 0) },
          { label: "Investment Growth", value: fmtUsd(Math.max(0, fv - totalEmp - totalMatch), 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "roth-vs-traditional-ira-breakeven",
    hub: "finance",
    title: "Roth IRA vs Traditional IRA Tax-Bracket Break-Even",
    description: "Compare after-tax retirement corpus between Roth (tax-now) and Traditional IRA (tax-deferred) across tax brackets.",
    keywords: ["roth vs traditional ira", "tax bracket retirement", "ira comparison"],
    disclaimer: "Educational estimate assuming flat contribution and withdrawal tax rates.",
    fields: [
      numField("preTaxContrib", "Annual Pre-Tax Equivalent ($)", 7000, { min: 100, step: 500 }),
      numField("curTaxPct", "Current Marginal Tax Rate (%)", 22, { min: 0, max: 50, step: 1 }),
      numField("retTaxPct", "Expected Retirement Tax Rate (%)", 18, { min: 0, max: 50, step: 1 }),
      numField("years", "Investment Horizon (years)", 25, { min: 1, max: 50, step: 1 }),
      numField("returnPct", "Annual Return (%)", 7, { min: 0, max: 20, step: 0.5 }),
    ],
    compute: (v) => {
      const c = Math.max(100, n(v.preTaxContrib, 7000));
      const tCur = clamp(n(v.curTaxPct, 22), 0, 50) / 100;
      const tRet = clamp(n(v.retTaxPct, 18), 0, 50) / 100;
      const r = clamp(n(v.returnPct, 7), 0, 20) / 100;
      const yrs = Math.round(clamp(n(v.years, 25), 1, 50));
      const factor = r === 0 ? yrs : ((1 + r) ** yrs - 1) / r;
      const tradAfterTax = c * factor * (1 - tRet);
      const rothAfterTax = c * (1 - tCur) * factor;
      const winner = rothAfterTax >= tradAfterTax ? "Roth IRA" : "Traditional IRA";
      return {
        primary: { label: "Higher After-Tax Value", value: `${winner} (+${fmtUsd(Math.abs(rothAfterTax - tradAfterTax), 0)})` },
        metrics: [
          { label: "Roth After-Tax Corpus", value: fmtUsd(rothAfterTax, 0) },
          { label: "Traditional After-Tax", value: fmtUsd(tradAfterTax, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "hsa-triple-tax-advantage-growth",
    hub: "finance",
    title: "HSA Triple-Tax Advantage Wealth Estimator",
    description: "Calculate long-term tax-free compounding of a Health Savings Account (HSA) plus immediate payroll/income tax savings.",
    keywords: ["hsa growth calculator", "triple tax advantage", "health savings account"],
    fields: [
      numField("annualContrib", "Annual HSA Contribution ($)", 4150, { min: 100, step: 100 }),
      numField("taxRatePct", "Combined Marginal + FICA Rate (%)", 29.65, { min: 0, max: 55, step: 0.5 }),
      numField("years", "Years Invested", 20, { min: 1, max: 45, step: 1 }),
      numField("returnPct", "Annual Return (%)", 7, { min: 0, max: 18, step: 0.5 }),
    ],
    compute: (v) => {
      const c = Math.max(100, n(v.annualContrib, 4150));
      const r = clamp(n(v.returnPct, 7), 0, 18) / 100;
      const yrs = Math.round(clamp(n(v.years, 20), 1, 45));
      const fv = r === 0 ? c * yrs : c * (((1 + r) ** yrs - 1) / r);
      const taxSaved = c * (clamp(n(v.taxRatePct, 29.65), 0, 55) / 100) * yrs;
      return {
        primary: { label: "Projected Tax-Free HSA", value: fmtUsd(fv, 0), hint: `Cumulative upfront tax saved: ${fmtUsd(taxSaved, 0)}` },
        metrics: [
          { label: "Total Contributed", value: fmtUsd(c * yrs, 0) },
          { label: "Tax-Free Growth", value: fmtUsd(fv - c * yrs, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "us-piti-mortgage-payment-calc",
    hub: "finance",
    title: "US PITI Mortgage Payment Calculator (Principal, Interest, Tax, Insurance)",
    description: "Calculate complete monthly US homeownership payment including P&I, property taxes, homeowners insurance, and PMI.",
    keywords: ["piti mortgage calculator", "us home loan", "property tax insurance pmi"],
    fields: [
      numField("homePrice", "Home Price ($)", 450000, { min: 10000, step: 5000 }),
      numField("downPct", "Down Payment (%)", 15, { min: 0, max: 90, step: 1 }),
      numField("ratePct", "30-Yr Mortgage Rate (%)", 6.5, { min: 0.5, max: 20, step: 0.125 }),
      numField("propTaxAnnual", "Annual Property Tax ($)", 5400, { min: 0, step: 100 }),
      numField("insAnnual", "Annual Homeowners Insurance ($)", 1800, { min: 0, step: 100 }),
    ],
    compute: (v) => {
      const price = Math.max(10000, n(v.homePrice, 450000));
      const downPct = clamp(n(v.downPct, 15), 0, 90);
      const loan = price * (1 - downPct / 100);
      const r = clamp(n(v.ratePct, 6.5), 0.1, 20) / 100 / 12;
      const nMonths = 360;
      const pi = (loan * r * (1 + r) ** nMonths) / ((1 + r) ** nMonths - 1);
      const taxMo = Math.max(0, n(v.propTaxAnnual, 5400)) / 12;
      const insMo = Math.max(0, n(v.insAnnual, 1800)) / 12;
      const pmiMo = downPct < 20 ? (loan * 0.0055) / 12 : 0;
      const total = pi + taxMo + insMo + pmiMo;
      return {
        primary: { label: "Total Monthly PITI", value: fmtUsd(total, 2), hint: `Loan amount: ${fmtUsd(loan, 0)}` },
        metrics: [
          { label: "Principal & Interest", value: fmtUsd(pi, 2) },
          { label: "Property Tax + Insurance", value: fmtUsd(taxMo + insMo, 2) },
          { label: "Est. PMI (0.55% if <20% down)", value: fmtUsd(pmiMo, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "mortgage-15yr-vs-30yr-savings",
    hub: "finance",
    title: "15-Year vs 30-Year Mortgage Interest & Payment Comparator",
    description: "Compare monthly payment difference and lifetime interest saved between a 15-year and 30-year fixed mortgage.",
    keywords: ["15 vs 30 year mortgage", "mortgage interest comparison"],
    fields: [
      numField("loan", "Loan Amount ($)", 350000, { min: 5000, step: 5000 }),
      numField("rate30", "30-Yr Rate (%)", 6.75, { min: 0.5, max: 20, step: 0.125 }),
      numField("rate15", "15-Yr Rate (%)", 6.0, { min: 0.5, max: 20, step: 0.125 }),
    ],
    compute: (v) => {
      const P = Math.max(5000, n(v.loan, 350000));
      const pmt = (ratePct: number, yrs: number) => {
        const r = Math.max(0.01, ratePct) / 100 / 12;
        const m = yrs * 12;
        return (P * r * (1 + r) ** m) / ((1 + r) ** m - 1);
      };
      const p30 = pmt(n(v.rate30, 6.75), 30);
      const p15 = pmt(n(v.rate15, 6.0), 15);
      const int30 = p30 * 360 - P;
      const int15 = p15 * 180 - P;
      return {
        primary: { label: "Lifetime Interest Saved (15-Yr)", value: fmtUsd(int32(int30 - int15), 0), hint: `Extra monthly payment: +${fmtUsd(p15 - p30, 0)}/mo` },
        metrics: [
          { label: "30-Yr Monthly / Total Interest", value: `${fmtUsd(p30, 0)} / ${fmtUsd(int30, 0)}` },
          { label: "15-Yr Monthly / Total Interest", value: `${fmtUsd(p15, 0)} / ${fmtUsd(int15, 0)}` },
        ],
      };
      function int32(x: number) { return Math.max(0, x); }
    },
  }),
  calcDef({
    slug: "brrrr-rental-cash-on-cash-roi",
    hub: "finance",
    title: "Rental Property Cash-on-Cash Return & Monthly Cashflow",
    description: "Evaluate a buy-and-hold rental property using gross rent, vacancy, operating expenses, debt service, and cash invested.",
    keywords: ["cash on cash return", "rental property cashflow", "real estate roi"],
    fields: [
      numField("cashInvested", "Total Cash Invested ($)", 80000, { min: 1000, step: 1000 }),
      numField("monthlyRent", "Gross Monthly Rent ($)", 2800, { min: 100, step: 50 }),
      numField("opexPct", "OpEx + Vacancy + CapEx (% of rent)", 35, { min: 5, max: 80, step: 5 }),
      numField("mortgageMo", "Monthly Mortgage P&I ($)", 1450, { min: 0, step: 50 }),
    ],
    compute: (v) => {
      const cash = Math.max(1000, n(v.cashInvested, 80000));
      const rent = Math.max(100, n(v.monthlyRent, 2800));
      const noiMo = rent * (1 - clamp(n(v.opexPct, 35), 5, 80) / 100);
      const cfMo = noiMo - Math.max(0, n(v.mortgageMo, 1450));
      const coc = ((cfMo * 12) / cash) * 100;
      return {
        primary: { label: "Cash-on-Cash Return", value: fmtPct(coc, 2), hint: `Net monthly cashflow: ${fmtUsd(cfMo, 0)}/mo` },
        metrics: [
          { label: "Annual Pre-Tax Cashflow", value: fmtUsd(cfMo * 12, 0) },
          { label: "Monthly NOI", value: fmtUsd(noiMo, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "dscr-debt-service-coverage-calc",
    hub: "finance",
    title: "DSCR (Debt Service Coverage Ratio) Loan Qualifier",
    description: "Calculate commercial or investment property DSCR (NOI ÷ Annual Debt Service) to check lender approval thresholds.",
    keywords: ["dscr calculator", "debt service coverage ratio", "commercial loan"],
    fields: [
      numField("annualNoi", "Annual Net Operating Income ($)", 48000, { min: 100, step: 1000 }),
      numField("annualDebt", "Annual Debt Service ($)", 36000, { min: 100, step: 1000 }),
    ],
    compute: (v) => {
      const dscr = Math.max(0, n(v.annualNoi, 48000)) / Math.max(1, n(v.annualDebt, 36000));
      const status = dscr >= 1.25 ? "Strong (Meets 1.25x+ bank standard)" : dscr >= 1.0 ? "Marginal (1.0x–1.24x)" : "Negative Cashflow (<1.0x)";
      return {
        primary: { label: "DSCR Ratio", value: `${fmtNum(dscr, 2)}x`, hint: status },
        metrics: [
          { label: "Annual Cushion", value: fmtUsd(n(v.annualNoi, 48000) - n(v.annualDebt, 36000), 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "kelly-criterion-position-size-calc",
    hub: "finance",
    title: "Kelly Criterion & Fractional Kelly Position Sizing",
    description: "Compute optimal capital allocation percentage from win probability and win/loss payoff ratio.",
    keywords: ["kelly criterion", "position sizing", "half kelly"],
    disclaimer: "Mathematical risk-sizing formula; fractional Kelly (0.25x–0.5x) is widely used to dampen volatility.",
    fields: [
      numField("winProbPct", "Win Probability (%)", 55, { min: 1, max: 99, step: 1 }),
      numField("winLossRatio", "Avg Win / Avg Loss Ratio", 1.5, { min: 0.1, step: 0.1 }),
    ],
    compute: (v) => {
      const p = clamp(n(v.winProbPct, 55), 1, 99) / 100;
      const bRatio = Math.max(0.1, n(v.winLossRatio, 1.5));
      const kelly = (p - (1 - p) / bRatio) * 100;
      return {
        primary: { label: "Full Kelly Allocation", value: kelly <= 0 ? "0% (Negative EV)" : fmtPct(kelly, 2), hint: `Half-Kelly (safer): ${fmtPct(Math.max(0, kelly / 2), 2)}` },
        metrics: [
          { label: "Quarter-Kelly", value: fmtPct(Math.max(0, kelly / 4), 2) },
          { label: "Expected Edge / Bet", value: fmtPct((p * bRatio - (1 - p)) * 100, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "portfolio-sharpe-ratio-calculator",
    hub: "finance",
    title: "Portfolio Sharpe Ratio Risk-Adjusted Return Calculator",
    description: "Measure excess return per unit of volatility: (Portfolio Return − Risk-Free Rate) ÷ Standard Deviation.",
    keywords: ["sharpe ratio calculator", "risk adjusted return", "portfolio volatility"],
    fields: [
      numField("portReturnPct", "Portfolio Annual Return (%)", 14.5, { min: -90, max: 200, step: 0.5 }),
      numField("rfRatePct", "Risk-Free Rate (%)", 4.5, { min: 0, max: 20, step: 0.25 }),
      numField("stdDevPct", "Annualized Volatility / Std Dev (%)", 12, { min: 0.1, max: 100, step: 0.5 }),
    ],
    compute: (v) => {
      const excess = n(v.portReturnPct, 14.5) - n(v.rfRatePct, 4.5);
      const sharpe = excess / Math.max(0.1, n(v.stdDevPct, 12));
      const grade = sharpe >= 2 ? "Excellent (≥2.0)" : sharpe >= 1 ? "Good (1.0–2.0)" : sharpe >= 0 ? "Suboptimal (<1.0)" : "Negative Excess Return";
      return {
        primary: { label: "Sharpe Ratio", value: fmtNum(sharpe, 2), hint: grade },
        metrics: [{ label: "Excess Return", value: fmtPct(excess, 2) }],
      };
    },
  }),
  calcDef({
    slug: "covered-call-annualized-yield-calc",
    hub: "finance",
    title: "Covered Call Option Premium & Annualized Yield Calculator",
    description: "Calculate static return, called-away return, downside breakeven, and annualized yield for covered call writes.",
    keywords: ["covered call calculator", "option premium yield", "annualized return"],
    fields: [
      numField("stockPrice", "Stock Purchase Price ($)", 100, { min: 0.1, step: 1 }),
      numField("strikePrice", "Call Strike Price ($)", 105, { min: 0.1, step: 1 }),
      numField("premium", "Option Premium Received ($/share)", 2.2, { min: 0.01, step: 0.1 }),
      numField("dte", "Days to Expiration (DTE)", 30, { min: 1, max: 730, step: 1 }),
    ],
    compute: (v) => {
      const S = Math.max(0.1, n(v.stockPrice, 100));
      const K = Math.max(0.1, n(v.strikePrice, 105));
      const P = Math.max(0, n(v.premium, 2.2));
      const dte = Math.max(1, n(v.dte, 30));
      const staticPct = (P / S) * 100;
      const annStatic = staticPct * (365 / dte);
      const maxProfitPct = ((Math.max(0, K - S) + P) / S) * 100;
      return {
        primary: { label: "Annualized Premium Yield", value: fmtPct(annStatic, 1), hint: `Flat yield for ${dte}d: ${fmtPct(staticPct, 2)}` },
        metrics: [
          { label: "Downside Breakeven", value: fmtUsd(S - P, 2) },
          { label: "If Assigned Max Return", value: fmtPct(maxProfitPct, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "treasury-bill-discount-yield-calc",
    hub: "finance",
    title: "T-Bill Discount Price to Bond Equivalent Yield (BEY)",
    description: "Convert a US Treasury Bill purchase price and maturity days into Discount Yield and annualized Bond Equivalent Yield.",
    keywords: ["t-bill yield calculator", "discount yield", "bond equivalent yield"],
    fields: [
      numField("faceVal", "Par / Face Value ($)", 1000, { min: 100, step: 100 }),
      numField("price", "Purchase Price ($)", 988.5, { min: 1, step: 0.5 }),
      numField("days", "Days to Maturity", 91, { min: 1, max: 365, step: 1 }),
    ],
    compute: (v) => {
      const F = Math.max(100, n(v.faceVal, 1000));
      const P = clamp(n(v.price, 988.5), 1, F);
      const d = Math.max(1, n(v.days, 91));
      const discYield = ((F - P) / F) * (360 / d) * 100;
      const bey = ((F - P) / P) * (365 / d) * 100;
      return {
        primary: { label: "Bond Equivalent Yield (BEY)", value: fmtPct(bey, 3), hint: `Discount Yield: ${fmtPct(discYield, 3)}` },
        metrics: [
          { label: "Total Dollar Interest", value: fmtUsd(F - P, 2) },
          { label: "Holding Period Return", value: fmtPct(((F - P) / P) * 100, 3) },
        ],
      };
    },
  }),
  calcDef({
    slug: "wacc-weighted-cost-of-capital-calc",
    hub: "finance",
    title: "WACC (Weighted Average Cost of Capital) Calculator",
    description: "Compute corporate WACC from equity market value, debt value, cost of equity, pre-tax cost of debt, and tax rate.",
    keywords: ["wacc calculator", "cost of capital", "corporate finance"],
    fields: [
      numField("equityVal", "Market Value of Equity ($M)", 800, { min: 0, step: 10 }),
      numField("debtVal", "Market Value of Debt ($M)", 200, { min: 0, step: 10 }),
      numField("kePct", "Cost of Equity (%)", 10.5, { min: 0, max: 40, step: 0.25 }),
      numField("kdPct", "Pre-Tax Cost of Debt (%)", 6.0, { min: 0, max: 30, step: 0.25 }),
      numField("taxPct", "Corporate Tax Rate (%)", 25, { min: 0, max: 50, step: 1 }),
    ],
    compute: (v) => {
      const E = Math.max(0, n(v.equityVal, 800));
      const D = Math.max(0, n(v.debtVal, 200));
      const V = Math.max(1, E + D);
      const afterTaxDebt = n(v.kdPct, 6) * (1 - clamp(n(v.taxPct, 25), 0, 50) / 100);
      const wacc = (E / V) * n(v.kePct, 10.5) + (D / V) * afterTaxDebt;
      return {
        primary: { label: "WACC", value: fmtPct(wacc, 2), hint: `After-tax cost of debt: ${fmtPct(afterTaxDebt, 2)}` },
        metrics: [
          { label: "Equity Weight", value: fmtPct((E / V) * 100, 1) },
          { label: "Debt Weight", value: fmtPct((D / V) * 100, 1) },
        ],
      };
    },
  }),
  calcDef({
    slug: "dcf-intrinsic-value-per-share",
    hub: "finance",
    title: "DCF 5-Year Discounted Cash Flow Valuation Calculator",
    description: "Estimate intrinsic equity value using 5-year projected Free Cash Flow, WACC discount rate, and Gordon Growth terminal value.",
    keywords: ["dcf calculator", "discounted cash flow", "intrinsic stock value"],
    fields: [
      numField("fcf0", "Current Annual Free Cash Flow ($M)", 100, { min: 0.1, step: 5 }),
      numField("growthPct", "5-Yr FCF Growth Rate (%)", 12, { min: -20, max: 50, step: 1 }),
      numField("waccPct", "Discount Rate / WACC (%)", 10, { min: 2, max: 30, step: 0.5 }),
      numField("termGrowthPct", "Perpetual Terminal Growth (%)", 2.5, { min: 0, max: 6, step: 0.25 }),
      numField("sharesM", "Diluted Shares (Millions)", 50, { min: 0.1, step: 1 }),
    ],
    compute: (v) => {
      const fcf0 = Math.max(0.1, n(v.fcf0, 100));
      const g = n(v.growthPct, 12) / 100;
      const w = Math.max(0.02, n(v.waccPct, 10) / 100);
      const tg = Math.min(w - 0.005, n(v.termGrowthPct, 2.5) / 100);
      let pvSum = 0;
      let fcf = fcf0;
      for (let t = 1; t <= 5; t++) {
        fcf *= 1 + g;
        pvSum += fcf / (1 + w) ** t;
      }
      const tv = (fcf * (1 + tg)) / (w - tg);
      const pvTv = tv / (1 + w) ** 5;
      const ev = pvSum + pvTv;
      const perShare = ev / Math.max(0.1, n(v.sharesM, 50));
      return {
        primary: { label: "Intrinsic Value / Share", value: fmtUsd(perShare, 2), hint: `Total Enterprise Value: $${fmtNum(ev, 1)}M` },
        metrics: [
          { label: "PV of 5-Yr Cash Flows", value: `$${fmtNum(pvSum, 1)}M` },
          { label: "PV of Terminal Value", value: `$${fmtNum(pvTv, 1)}M` },
        ],
      };
    },
  }),
  calcDef({
    slug: "ev-ebitda-enterprise-value-calc",
    hub: "finance",
    title: "Enterprise Value (EV) & EV/EBITDA Multiple Calculator",
    description: "Calculate Enterprise Value (Market Cap + Total Debt − Cash) and EV/EBITDA valuation multiple.",
    keywords: ["ev ebitda calculator", "enterprise value", "valuation multiple"],
    fields: [
      numField("mktCap", "Market Capitalization ($M)", 500, { min: 0, step: 10 }),
      numField("debt", "Total Debt ($M)", 120, { min: 0, step: 10 }),
      numField("cash", "Cash & Equivalents ($M)", 70, { min: 0, step: 10 }),
      numField("ebitda", "Annual EBITDA ($M)", 55, { min: 0.1, step: 5 }),
    ],
    compute: (v) => {
      const ev = Math.max(0, n(v.mktCap, 500)) + Math.max(0, n(v.debt, 120)) - Math.max(0, n(v.cash, 70));
      const mult = ev / Math.max(0.1, n(v.ebitda, 55));
      return {
        primary: { label: "EV / EBITDA Multiple", value: `${fmtNum(mult, 2)}x`, hint: `Enterprise Value: $${fmtNum(ev, 1)}M` },
        metrics: [{ label: "Net Debt", value: `$${fmtNum(n(v.debt, 120) - n(v.cash, 70), 1)}M` }],
      };
    },
  }),
  calcDef({
    slug: "uk-stamp-duty-sdlt-estimator",
    hub: "finance",
    title: "UK Stamp Duty Land Tax (SDLT) Residential Estimator",
    description: "Estimate England & Northern Ireland residential SDLT for standard buyers and first-time buyers.",
    keywords: ["uk stamp duty calculator", "sdlt estimator", "england property tax"],
    disclaimer: "Reference estimate for England/NI residential bands; check HMRC for additional-property surcharges or recent band updates.",
    fields: [
      numField("price", "Property Price (£)", 375000, { min: 1000, step: 5000 }),
      selField("buyer", "Buyer Type", "standard", [
        { label: "Standard Home Mover", value: "standard" },
        { label: "First-Time Buyer", value: "ftb" },
      ]),
    ],
    compute: (v) => {
      const p = Math.max(1000, n(v.price, 375000));
      const ftb = s(v.buyer) === "ftb" && p <= 500000;
      const calcBands = (bands: Array<[number, number]>) => {
        let tax = 0, prev = 0;
        for (const [cap, rate] of bands) {
          if (p > prev) tax += (Math.min(p, cap) - prev) * rate;
          prev = cap;
        }
        return tax;
      };
      const tax = ftb
        ? calcBands([[300000, 0], [500000, 0.05]])
        : calcBands([[125000, 0], [250000, 0.02], [925000, 0.05], [1500000, 0.1], [Infinity, 0.12]]);
      return {
        primary: { label: "Estimated Stamp Duty (SDLT)", value: `£${fmtNum(tax, 0)}`, hint: `Effective tax rate: ${fmtPct((tax / p) * 100, 2)}` },
        metrics: [{ label: "Net Price + SDLT", value: `£${fmtNum(p + tax, 0)}` }],
      };
    },
  }),
  calcDef({
    slug: "uae-end-of-service-gratuity-calc",
    hub: "finance",
    title: "UAE End-of-Service Gratuity Calculator (Federal Law)",
    description: "Calculate UAE private-sector end-of-service gratuity (21 days/yr for first 5 years, 30 days/yr thereafter) based on basic salary.",
    keywords: ["uae gratuity calculator", "dubai end of service", "uae labour law"],
    disclaimer: "Based on UAE Federal Decree-Law No. 33/2021 standard formula (capped at 2 years total salary).",
    fields: [
      numField("basicSalaryAed", "Monthly Basic Salary (AED)", 12000, { min: 100, step: 500 }),
      numField("years", "Years of Service", 6.5, { min: 0.5, max: 40, step: 0.5 }),
    ],
    compute: (v) => {
      const sal = Math.max(100, n(v.basicSalaryAed, 12000));
      const yrs = Math.max(0, n(v.years, 6.5));
      if (yrs < 1) return { primary: { label: "Gratuity Eligible", value: "AED 0", hint: "Minimum 1 full year of service required" } };
      const daily = sal / 30;
      const first5 = Math.min(5, yrs) * 21 * daily;
      const after5 = Math.max(0, yrs - 5) * 30 * daily;
      const raw = first5 + after5;
      const cap = sal * 24;
      const total = Math.min(raw, cap);
      return {
        primary: { label: "Total Gratuity Payable", value: `AED ${fmtNum(total, 0)}`, hint: raw > cap ? "Capped at 2 years basic salary" : `${fmtNum(yrs, 1)} years service` },
        metrics: [
          { label: "First 5 Years (21d/yr)", value: `AED ${fmtNum(first5, 0)}` },
          { label: "After 5 Years (30d/yr)", value: `AED ${fmtNum(after5, 0)}` },
        ],
      };
    },
  }),
  calcDef({
    slug: "singapore-cpf-contribution-split-calc",
    hub: "finance",
    title: "Singapore CPF Monthly Contribution & OA/SA/MA Split",
    description: "Estimate employee & employer Singapore CPF contributions and allocation across Ordinary, Special, and MediSave accounts (age ≤35).",
    keywords: ["singapore cpf calculator", "cpf oa sa ma", "singapore payroll"],
    disclaimer: "Uses standard ≤35 age bracket (20% employee + 17% employer up to OW ceiling S$7,400/mo).",
    fields: [
      numField("grossSgd", "Monthly Ordinary Wage (SGD)", 5500, { min: 500, step: 250 }),
    ],
    compute: (v) => {
      const w = Math.min(7400, Math.max(500, n(v.grossSgd, 5500)));
      const emp = w * 0.20;
      const empyr = w * 0.17;
      const total = emp + empyr;
      return {
        primary: { label: "Total Monthly CPF", value: `S$${fmtNum(total, 2)}`, hint: `Take-home before tax: S$${fmtNum(Math.max(500, n(v.grossSgd, 5500)) - emp, 2)}` },
        metrics: [
          { label: "Employee (20%) / Employer (17%)", value: `S$${fmtNum(emp, 0)} / S$${fmtNum(empyr, 0)}` },
          { label: "OA (~62.17%) / SA (~16.21%) / MA (~21.62%)", value: `S$${fmtNum(total * 0.6217, 0)} / S$${fmtNum(total * 0.1621, 0)} / S$${fmtNum(total * 0.2162, 0)}` },
        ],
      };
    },
  }),
  calcDef({
    slug: "australia-superannuation-cap-growth",
    hub: "finance",
    title: "Australia Superannuation (11.5% SG) Retirement Projection",
    description: "Project Australian Superannuation balance from salary, 11.5% Super Guarantee, salary sacrifice, and investment return.",
    keywords: ["australia super calculator", "superannuation sg 11.5", "retirement australia"],
    fields: [
      numField("salaryAud", "Annual Salary (AUD)", 95000, { min: 1000, step: 1000 }),
      numField("extraAnnual", "Voluntary Salary Sacrifice (AUD/yr)", 3000, { min: 0, step: 500 }),
      numField("years", "Years to Retirement", 25, { min: 1, max: 50, step: 1 }),
      numField("returnPct", "Net Annual Return (%)", 7, { min: 0, max: 18, step: 0.5 }),
    ],
    compute: (v) => {
      const sg = Math.max(1000, n(v.salaryAud, 95000)) * 0.115;
      const netContrib = (sg + Math.max(0, n(v.extraAnnual, 3000))) * 0.85; // 15% super contrib tax
      const r = clamp(n(v.returnPct, 7), 0, 18) / 100;
      const yrs = Math.round(clamp(n(v.years, 25), 1, 50));
      const fv = r === 0 ? netContrib * yrs : netContrib * (((1 + r) ** yrs - 1) / r);
      return {
        primary: { label: "Projected Super Balance", value: `A$${fmtNum(fv, 0)}`, hint: `Net annual contribution (after 15% tax): A$${fmtNum(netContrib, 0)}` },
        metrics: [{ label: "Employer 11.5% SG", value: `A$${fmtNum(sg, 0)}/yr` }],
      };
    },
  }),
  calcDef({
    slug: "canada-rrsp-tax-refund-reinvest",
    hub: "finance",
    title: "Canada RRSP Tax Refund & Compounding Calculator",
    description: "Calculate immediate Canadian RRSP tax refund and long-term growth if you reinvest the tax refund into TFSA/RRSP.",
    keywords: ["canada rrsp calculator", "rrsp tax refund", "tfsa reinvest"],
    fields: [
      numField("contribCad", "RRSP Contribution (CAD)", 10000, { min: 100, step: 500 }),
      numField("margTaxPct", "Marginal Tax Rate (%)", 35, { min: 5, max: 55, step: 1 }),
      numField("years", "Years Invested", 20, { min: 1, max: 45, step: 1 }),
      numField("returnPct", "Annual Return (%)", 6.5, { min: 0, max: 18, step: 0.5 }),
    ],
    compute: (v) => {
      const c = Math.max(100, n(v.contribCad, 10000));
      const refund = c * (clamp(n(v.margTaxPct, 35), 5, 55) / 100);
      const r = clamp(n(v.returnPct, 6.5), 0, 18) / 100;
      const yrs = Math.round(clamp(n(v.years, 20), 1, 45));
      const fvBase = c * (1 + r) ** yrs;
      const fvReinvest = (c + refund) * (1 + r) ** yrs;
      return {
        primary: { label: "Immediate Tax Refund", value: `C$${fmtNum(refund, 0)}`, hint: `Total value if refund reinvested: C$${fmtNum(fvReinvest, 0)}` },
        metrics: [{ label: "Base Contribution FV", value: `C$${fmtNum(fvBase, 0)}` }],
      };
    },
  }),
  calcDef({
    slug: "margin-call-liquidation-price-calc",
    hub: "finance",
    title: "Stock / Crypto Margin Call Trigger Price Calculator",
    description: "Calculate the exact asset price drop that triggers a margin call given leverage/loan and maintenance margin %.",
    keywords: ["margin call calculator", "maintenance margin", "liquidation price"],
    fields: [
      numField("entryPrice", "Entry Price ($)", 100, { min: 0.01, step: 1 }),
      numField("ownCash", "Your Equity / Cash ($)", 5000, { min: 100, step: 500 }),
      numField("borrowed", "Margin Loan Borrowed ($)", 5000, { min: 0, step: 500 }),
      numField("maintPct", "Maintenance Margin (%)", 25, { min: 5, max: 80, step: 5 }),
    ],
    compute: (v) => {
      const P0 = Math.max(0.01, n(v.entryPrice, 100));
      const eq = Math.max(100, n(v.ownCash, 5000));
      const loan = Math.max(0, n(v.borrowed, 5000));
      if (loan === 0) return { primary: { label: "Margin Call Price", value: "None (0% Leverage)" } };
      const shares = (eq + loan) / P0;
      const maint = clamp(n(v.maintPct, 25), 5, 80) / 100;
      const triggerPrice = loan / (shares * (1 - maint));
      const dropPct = ((P0 - triggerPrice) / P0) * 100;
      return {
        primary: { label: "Margin Call Trigger Price", value: fmtUsd(triggerPrice, 2), hint: `Triggered after a ${fmtPct(dropPct, 1)} drop` },
        metrics: [
          { label: "Total Position Size", value: fmtUsd(eq + loan, 0) },
          { label: "Initial Leverage", value: `${fmtNum((eq + loan) / eq, 2)}x` },
        ],
      };
    },
  }),
  calcDef({
    slug: "bond-duration-price-sensitivity-calc",
    hub: "finance",
    title: "Bond Modified Duration & Interest Rate Sensitivity",
    description: "Estimate percentage and dollar bond price change for a given yield shift (bps) using Modified Duration.",
    keywords: ["bond duration calculator", "interest rate sensitivity", "bond price change"],
    fields: [
      numField("bondValue", "Bond Portfolio Value ($)", 100000, { min: 100, step: 1000 }),
      numField("modDuration", "Modified Duration (years)", 6.5, { min: 0.1, max: 30, step: 0.5 }),
      numField("yieldShiftBps", "Yield Change (bps, +100 = +1%)", 100, { min: -500, max: 500, step: 25 }),
    ],
    compute: (v) => {
      const val = Math.max(100, n(v.bondValue, 100000));
      const dur = Math.max(0.1, n(v.modDuration, 6.5));
      const dy = n(v.yieldShiftBps, 100) / 10000;
      const pctChange = -dur * dy * 100;
      const dollarChange = val * (pctChange / 100);
      return {
        primary: { label: "Estimated Price Change", value: `${pctChange >= 0 ? "+" : ""}${fmtPct(pctChange, 2)}`, hint: `New value: ${fmtUsd(val + dollarChange, 0)}` },
        metrics: [{ label: "Dollar Impact", value: `${dollarChange >= 0 ? "+" : ""}${fmtUsd(dollarChange, 0)}` }],
      };
    },
  }),
  calcDef({
    slug: "working-capital-cash-conversion-cycle",
    hub: "finance",
    title: "Working Capital & Cash Conversion Cycle (CCC) Calculator",
    description: "Compute DIO + DSO − DPO to measure how many days cash is tied up in inventory and receivables.",
    keywords: ["cash conversion cycle", "working capital days", "dio dso dpo"],
    fields: [
      numField("dio", "Days Inventory Outstanding (DIO)", 45, { min: 0, step: 1 }),
      numField("dso", "Days Sales Outstanding (DSO)", 35, { min: 0, step: 1 }),
      numField("dpo", "Days Payable Outstanding (DPO)", 30, { min: 0, step: 1 }),
    ],
    compute: (v) => {
      const ccc = n(v.dio, 45) + n(v.dso, 35) - n(v.dpo, 30);
      return {
        primary: { label: "Cash Conversion Cycle", value: `${fmtNum(ccc, 0)} days`, hint: ccc < 0 ? "Negative CCC (cash collected before paying suppliers)" : "Days cash is tied up in operations" },
        metrics: [{ label: "Operating Cycle (DIO+DSO)", value: `${fmtNum(n(v.dio, 45) + n(v.dso, 35), 0)} days` }],
      };
    },
  }),
  calcDef({
    slug: "debt-avalanche-vs-snowball-compare",
    hub: "finance",
    title: "Debt Avalanche vs Snowball Interest Savings Estimator",
    description: "Compare total interest paid on two debts when applying extra monthly payments to the highest APR vs lowest balance.",
    keywords: ["debt avalanche vs snowball", "payoff comparison", "debt interest"],
    fields: [
      numField("bal1", "High-APR Debt Balance ($)", 8000, { min: 100, step: 500 }),
      numField("apr1", "High-APR Rate (%)", 22, { min: 1, max: 50, step: 0.5 }),
      numField("bal2", "Small-Balance Debt ($)", 3000, { min: 100, step: 500 }),
      numField("apr2", "Small-Balance Rate (%)", 12, { min: 1, max: 50, step: 0.5 }),
      numField("extraMo", "Total Monthly Debt Budget ($)", 600, { min: 100, step: 50 }),
    ],
    compute: (v) => {
      const sim = (firstHigh: boolean) => {
        let b1 = Math.max(100, n(v.bal1, 8000)), b2 = Math.max(100, n(v.bal2, 3000));
        const r1 = n(v.apr1, 22) / 100 / 12, r2 = n(v.apr2, 12) / 100 / 12;
        const budget = Math.max(50, n(v.extraMo, 600));
        let interest = 0, months = 0;
        while ((b1 > 0.01 || b2 > 0.01) && months < 360) {
          months++;
          const i1 = b1 * r1, i2 = b2 * r2;
          interest += i1 + i2;
          b1 += i1; b2 += i2;
          let rem = budget;
          if (firstHigh) {
            const p1 = Math.min(b1, rem); b1 -= p1; rem -= p1;
            const p2 = Math.min(b2, rem); b2 -= p2;
          } else {
            const p2 = Math.min(b2, rem); b2 -= p2; rem -= p2;
            const p1 = Math.min(b1, rem); b1 -= p1;
          }
        }
        return { interest, months };
      };
      const aval = sim(true), snow = sim(false);
      return {
        primary: { label: "Avalanche Interest Saved", value: fmtUsd(Math.max(0, snow.interest - aval.interest), 0), hint: `Payoff time: ${aval.months} mo (Avalanche) vs ${snow.months} mo (Snowball)` },
        metrics: [
          { label: "Avalanche Total Interest", value: fmtUsd(aval.interest, 0) },
          { label: "Snowball Total Interest", value: fmtUsd(snow.interest, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "auto-loan-refinance-savings-calc",
    hub: "finance",
    title: "Auto Loan Refinance Savings & Break-Even Calculator",
    description: "Check monthly payment reduction and net interest savings when refinancing a car loan to a lower APR.",
    keywords: ["auto loan refinance", "car loan savings", "apr refinance"],
    fields: [
      numField("balance", "Remaining Loan Balance ($)", 22000, { min: 500, step: 500 }),
      numField("monthsLeft", "Remaining Months", 48, { min: 6, max: 84, step: 6 }),
      numField("oldApr", "Current APR (%)", 9.5, { min: 0.5, max: 35, step: 0.25 }),
      numField("newApr", "New Refinance APR (%)", 6.2, { min: 0.5, max: 35, step: 0.25 }),
    ],
    compute: (v) => {
      const P = Math.max(500, n(v.balance, 22000));
      const m = Math.max(6, n(v.monthsLeft, 48));
      const pmt = (apr: number) => {
        const r = Math.max(0.01, apr) / 100 / 12;
        return (P * r * (1 + r) ** m) / ((1 + r) ** m - 1);
      };
      const oldP = pmt(n(v.oldApr, 9.5)), newP = pmt(n(v.newApr, 6.2));
      const savedTotal = (oldP - newP) * m;
      return {
        primary: { label: "Total Interest Saved", value: fmtUsd(savedTotal, 0), hint: `Monthly savings: ${fmtUsd(oldP - newP, 2)}/mo` },
        metrics: [
          { label: "Current Payment", value: fmtUsd(oldP, 2) },
          { label: "New Payment", value: fmtUsd(newP, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "heloc-interest-only-payment-calc",
    hub: "finance",
    title: "HELOC Draw Period & Repayment Payment Estimator",
    description: "Calculate Home Equity Line of Credit (HELOC) interest-only draw payments vs 15-year amortized repayment.",
    keywords: ["heloc calculator", "home equity line", "interest only payment"],
    fields: [
      numField("drawAmount", "Drawn HELOC Balance ($)", 60000, { min: 1000, step: 1000 }),
      numField("aprPct", "Variable HELOC APR (%)", 8.5, { min: 1, max: 25, step: 0.25 }),
    ],
    compute: (v) => {
      const P = Math.max(1000, n(v.drawAmount, 60000));
      const r = clamp(n(v.aprPct, 8.5), 0.1, 25) / 100 / 12;
      const io = P * r;
      const amort15 = (P * r * (1 + r) ** 180) / ((1 + r) ** 180 - 1);
      return {
        primary: { label: "Draw Period (Interest-Only)", value: fmtUsd(io, 2) + "/mo", hint: `15-Yr Repayment Phase: ${fmtUsd(amort15, 2)}/mo` },
        metrics: [{ label: "Annual Interest Cost", value: fmtUsd(io * 12, 0) }],
      };
    },
  }),
  calcDef({
    slug: "fx-spread-bank-markup-cost-calc",
    hub: "finance",
    title: "International Wire / FX Spread Hidden Fee Calculator",
    description: "Reveal the hidden currency conversion markup charged by banks vs the mid-market interbank exchange rate.",
    keywords: ["fx spread fee", "hidden bank markup", "wire transfer cost"],
    fields: [
      numField("sendUsd", "Amount Sent ($)", 5000, { min: 10, step: 100 }),
      numField("midRate", "Mid-Market FX Rate (e.g. 85.0)", 85.0, { min: 0.01, step: 0.1 }),
      numField("offeredRate", "Bank Offered Rate (e.g. 82.5)", 82.5, { min: 0.01, step: 0.1 }),
      numField("flatFee", "Upfront Wire Fee ($)", 25, { min: 0, step: 5 }),
    ],
    compute: (v) => {
      const amt = Math.max(10, n(v.sendUsd, 5000));
      const mid = Math.max(0.01, n(v.midRate, 85));
      const off = Math.max(0.01, n(v.offeredRate, 82.5));
      const spreadPct = Math.max(0, ((mid - off) / mid) * 100);
      const hiddenLossUsd = amt * (spreadPct / 100);
      const totalCost = hiddenLossUsd + Math.max(0, n(v.flatFee, 25));
      return {
        primary: { label: "Total True Transfer Cost", value: fmtUsd(totalCost, 2), hint: `Hidden FX markup: ${fmtPct(spreadPct, 2)} (${fmtUsd(hiddenLossUsd, 2)})` },
        metrics: [{ label: "Effective All-In Fee %", value: fmtPct((totalCost / amt) * 100, 2) }],
      };
    },
  }),
  calcDef({
    slug: "saas-rule-of-40-efficiency-calc",
    hub: "finance",
    title: "SaaS Rule of 40 & Burn Multiple Calculator",
    description: "Evaluate SaaS company health using Revenue Growth % + EBITDA/FCF Margin % and Net Burn Multiple.",
    keywords: ["rule of 40", "saas metrics", "burn multiple"],
    fields: [
      numField("yoyGrowthPct", "YoY ARR Growth (%)", 32, { min: -50, max: 300, step: 1 }),
      numField("fcfMarginPct", "Free Cash Flow Margin (%)", 12, { min: -100, max: 80, step: 1 }),
    ],
    compute: (v) => {
      const score = n(v.yoyGrowthPct, 32) + n(v.fcfMarginPct, 12);
      return {
        primary: { label: "Rule of 40 Score", value: fmtPct(score, 1), hint: score >= 40 ? "Exceeds 40% institutional benchmark" : "Below 40% benchmark" },
        metrics: [{ label: "Growth + Margin Split", value: `${n(v.yoyGrowthPct, 32)}% + ${n(v.fcfMarginPct, 12)}%` }],
      };
    },
  }),
  calcDef({
    slug: "cap-table-dilution-round-calc",
    hub: "finance",
    title: "Startup Funding Round & Founder Dilution Calculator",
    description: "Calculate post-money valuation, new investor ownership %, and founder dilution after a priced equity round.",
    keywords: ["startup dilution calculator", "post money valuation", "cap table"],
    fields: [
      numField("preMoneyM", "Pre-Money Valuation ($M)", 12, { min: 0.1, step: 0.5 }),
      numField("raiseM", "Investment Raised ($M)", 3, { min: 0.1, step: 0.25 }),
      numField("founderPrePct", "Founder Pre-Round Ownership (%)", 80, { min: 1, max: 100, step: 1 }),
    ],
    compute: (v) => {
      const pre = Math.max(0.1, n(v.preMoneyM, 12));
      const raise = Math.max(0.1, n(v.raiseM, 3));
      const post = pre + raise;
      const investorPct = (raise / post) * 100;
      const founderPost = clamp(n(v.founderPrePct, 80), 1, 100) * (1 - investorPct / 100);
      return {
        primary: { label: "Post-Money Valuation", value: `$${fmtNum(post, 2)}M`, hint: `Investor stake: ${fmtPct(investorPct, 2)}` },
        metrics: [{ label: "Founder Post-Round Stake", value: fmtPct(founderPost, 2) }],
      };
    },
  }),
  calcDef({
    slug: "stock-split-cost-basis-adjuster",
    hub: "finance",
    title: "Stock Split & Reverse Split Share & Cost-Basis Adjuster",
    description: "Recalculate share count and per-share cost basis after a forward (e.g. 10:1) or reverse (e.g. 1:5) stock split.",
    keywords: ["stock split calculator", "cost basis adjuster", "reverse split"],
    fields: [
      numField("shares", "Current Shares Owned", 50, { min: 1, step: 1 }),
      numField("avgCost", "Current Avg Cost / Share ($)", 450, { min: 0.01, step: 5 }),
      numField("newRatio", "New Shares (e.g. 10 for 10:1)", 10, { min: 1, step: 1 }),
      numField("oldRatio", "Per Old Shares (e.g. 1 for 10:1)", 1, { min: 1, step: 1 }),
    ],
    compute: (v) => {
      const sh = Math.max(1, n(v.shares, 50));
      const cost = Math.max(0.01, n(v.avgCost, 450));
      const mult = Math.max(1, n(v.newRatio, 10)) / Math.max(1, n(v.oldRatio, 1));
      const newShares = sh * mult;
      const newCost = cost / mult;
      return {
        primary: { label: "Post-Split Shares", value: fmtNum(newShares, 2), hint: `New cost basis: ${fmtUsd(newCost, 2)}/share` },
        metrics: [{ label: "Total Cost Basis (Unchanged)", value: fmtUsd(sh * cost, 2) }],
      };
    },
  }),
  calcDef({
    slug: "social-security-breakeven-age-calc",
    hub: "finance",
    title: "US Social Security Claim Age Break-Even (62 vs 67 vs 70)",
    description: "Compare cumulative lifetime benefits when claiming Social Security early at 62, Full Retirement Age (67), or delayed (70).",
    keywords: ["social security breakeven", "claim 62 vs 67 vs 70"],
    disclaimer: "Simplified undiscounted comparison using standard 30% early reduction at 62 and +24% delayed credit at 70.",
    fields: [
      numField("fraMonthly", "Full Retirement Age (67) Benefit ($/mo)", 2400, { min: 100, step: 100 }),
    ],
    compute: (v) => {
      const fra = Math.max(100, n(v.fraMonthly, 2400));
      const m62 = fra * 0.7;
      const m70 = fra * 1.24;
      const be62vs67 = 67 + (m62 * 60) / (fra - m62) / 12;
      const be67vs70 = 70 + (fra * 36) / (m70 - fra) / 12;
      return {
        primary: { label: "Break-Even Age (62 vs 67)", value: `Age ${fmtNum(be62vs67, 1)}`, hint: `67 vs 70 break-even: Age ${fmtNum(be67vs70, 1)}` },
        metrics: [
          { label: "At 62 / 67 / 70 Monthly", value: `${fmtUsd(m62, 0)} / ${fmtUsd(fra, 0)} / ${fmtUsd(m70, 0)}` },
        ],
      };
    },
  }),
  calcDef({
    slug: "dupont-roe-three-factor-calc",
    hub: "finance",
    title: "DuPont ROE 3-Factor Financial Decomposition",
    description: "Break Return on Equity (ROE) into Profit Margin × Asset Turnover × Financial Leverage.",
    keywords: ["dupont analysis", "roe decomposition", "financial ratios"],
    fields: [
      numField("netMarginPct", "Net Profit Margin (%)", 12, { min: -100, max: 100, step: 0.5 }),
      numField("assetTurnover", "Asset Turnover (Revenue / Assets)", 1.4, { min: 0, step: 0.1 }),
      numField("equityMult", "Equity Multiplier (Assets / Equity)", 1.8, { min: 1, step: 0.1 }),
    ],
    compute: (v) => {
      const roe = n(v.netMarginPct, 12) * Math.max(0, n(v.assetTurnover, 1.4)) * Math.max(1, n(v.equityMult, 1.8));
      return {
        primary: { label: "DuPont ROE", value: fmtPct(roe, 2), hint: `ROA: ${fmtPct(n(v.netMarginPct, 12) * Math.max(0, n(v.assetTurnover, 1.4)), 2)}` },
        metrics: [{ label: "Leverage Multiplier", value: `${fmtNum(Math.max(1, n(v.equityMult, 1.8)), 2)}x` }],
      };
    },
  }),
  calcDef({
    slug: "pmi-ltv-80-removal-timeline-calc",
    hub: "finance",
    title: "PMI Removal (80% LTV) Timeline Estimator",
    description: "Estimate how many months of regular mortgage payments until your loan reaches 80% Loan-to-Value to cancel PMI.",
    keywords: ["pmi removal calculator", "80 ltv", "cancel pmi"],
    fields: [
      numField("homeVal", "Current Home Value ($)", 400000, { min: 10000, step: 5000 }),
      numField("loanBal", "Current Loan Balance ($)", 360000, { min: 1000, step: 5000 }),
      numField("ratePct", "Mortgage Rate (%)", 6.5, { min: 0.5, max: 20, step: 0.125 }),
      numField("monthlyPI", "Monthly P&I Payment ($)", 2400, { min: 100, step: 50 }),
    ],
    compute: (v) => {
      const val = Math.max(10000, n(v.homeVal, 400000));
      let bal = Math.max(0, n(v.loanBal, 360000));
      const target = val * 0.8;
      if (bal <= target) return { primary: { label: "PMI Status", value: "Already ≤80% LTV", hint: "Eligible to request PMI removal now" } };
      const r = clamp(n(v.ratePct, 6.5), 0.1, 20) / 100 / 12;
      const pmt = Math.max(bal * r + 1, n(v.monthlyPI, 2400));
      let mo = 0;
      while (bal > target && mo < 360) {
        bal = bal * (1 + r) - pmt;
        mo++;
      }
      return {
        primary: { label: "Months Until 80% LTV", value: `${mo} months`, hint: `Target balance: ${fmtUsd(target, 0)} (${fmtNum(mo / 12, 1)} yrs)` },
        metrics: [{ label: "Current LTV", value: fmtPct((n(v.loanBal, 360000) / val) * 100, 1) }],
      };
    },
  }),
  calcDef({
    slug: "credit-card-cash-advance-true-cost",
    hub: "finance",
    title: "Credit Card Cash Advance Fee & Daily Interest Cost",
    description: "Calculate upfront cash advance fee (3–5%) plus immediate daily compounding APR interest (no grace period).",
    keywords: ["cash advance fee", "credit card cash advance cost"],
    fields: [
      numField("amount", "Cash Advance Amount ($)", 1000, { min: 50, step: 50 }),
      numField("feePct", "Upfront Fee (%)", 5, { min: 0, max: 15, step: 0.5 }),
      numField("aprPct", "Cash Advance APR (%)", 29.99, { min: 5, max: 45, step: 0.5 }),
      numField("days", "Days Until Repaid", 30, { min: 1, max: 365, step: 5 }),
    ],
    compute: (v) => {
      const amt = Math.max(50, n(v.amount, 1000));
      const fee = amt * (clamp(n(v.feePct, 5), 0, 15) / 100);
      const interest = (amt + fee) * (clamp(n(v.aprPct, 29.99), 5, 45) / 100 / 365) * Math.max(1, n(v.days, 30));
      const totalFee = fee + interest;
      return {
        primary: { label: "Total Borrowing Cost", value: fmtUsd(totalFee, 2), hint: `Effective annualized cost: ${fmtPct((totalFee / amt) * (365 / Math.max(1, n(v.days, 30))) * 100, 1)}` },
        metrics: [
          { label: "Upfront Fee", value: fmtUsd(fee, 2) },
          { label: "Accrued Interest", value: fmtUsd(interest, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "altman-z-score-bankruptcy-risk",
    hub: "finance",
    title: "Altman Z-Score Corporate Credit Health Calculator",
    description: "Compute Altman Z-Score (1.2×A + 1.4×B + 3.3×C + 0.6×D + 1.0×E) to classify Safe, Grey, or Distress zones.",
    keywords: ["altman z score", "bankruptcy risk", "credit health"],
    fields: [
      numField("wcToAssets", "Working Capital / Total Assets", 0.22, { min: -1, max: 1, step: 0.02 }),
      numField("reToAssets", "Retained Earnings / Total Assets", 0.35, { min: -2, max: 1, step: 0.05 }),
      numField("ebitToAssets", "EBIT / Total Assets", 0.14, { min: -1, max: 1, step: 0.02 }),
      numField("mveToLiab", "Market Cap / Total Liabilities", 2.1, { min: 0, max: 20, step: 0.1 }),
      numField("salesToAssets", "Sales / Total Assets", 1.1, { min: 0, max: 10, step: 0.1 }),
    ],
    compute: (v) => {
      const z = 1.2 * n(v.wcToAssets, 0.22) + 1.4 * n(v.reToAssets, 0.35) + 3.3 * n(v.ebitToAssets, 0.14) + 0.6 * n(v.mveToLiab, 2.1) + 1.0 * n(v.salesToAssets, 1.1);
      const zone = z > 2.99 ? "Safe Zone (>2.99)" : z >= 1.81 ? "Grey Zone (1.81–2.99)" : "Distress Zone (<1.81)";
      return { primary: { label: "Altman Z-Score", value: fmtNum(z, 2), hint: zone } };
    },
  }),
  calcDef({
    slug: "liquidity-current-quick-ratio-calc",
    hub: "finance",
    title: "Current Ratio & Quick (Acid-Test) Liquidity Calculator",
    description: "Evaluate short-term balance sheet liquidity from Current Assets, Inventory, and Current Liabilities.",
    keywords: ["current ratio", "quick ratio", "acid test ratio"],
    fields: [
      numField("curAssets", "Current Assets ($)", 250000, { min: 0, step: 5000 }),
      numField("inventory", "Inventory ($)", 70000, { min: 0, step: 5000 }),
      numField("curLiab", "Current Liabilities ($)", 120000, { min: 1, step: 5000 }),
    ],
    compute: (v) => {
      const ca = Math.max(0, n(v.curAssets, 250000));
      const inv = Math.max(0, n(v.inventory, 70000));
      const cl = Math.max(1, n(v.curLiab, 120000));
      const cur = ca / cl;
      const quick = Math.max(0, ca - inv) / cl;
      return {
        primary: { label: "Quick (Acid-Test) Ratio", value: `${fmtNum(quick, 2)}x`, hint: `Current Ratio: ${fmtNum(cur, 2)}x` },
        metrics: [{ label: "Net Working Capital", value: fmtUsd(ca - cl, 0) }],
      };
    },
  }),
  calcDef({
    slug: "interest-coverage-ratio-ebit-calc",
    hub: "finance",
    title: "Interest Coverage Ratio (EBIT ÷ Interest Expense)",
    description: "Measure how easily a company can pay interest on outstanding debt from operating earnings.",
    keywords: ["interest coverage ratio", "ebit interest", "solvency ratio"],
    fields: [
      numField("ebit", "Operating Income / EBIT ($)", 450000, { step: 10000 }),
      numField("interest", "Annual Interest Expense ($)", 90000, { min: 1, step: 5000 }),
    ],
    compute: (v) => {
      const icr = n(v.ebit, 450000) / Math.max(1, n(v.interest, 90000));
      return {
        primary: { label: "Interest Coverage Ratio", value: `${fmtNum(icr, 2)}x`, hint: icr >= 3 ? "Comfortable coverage (≥3.0x)" : icr >= 1.5 ? "Moderate (1.5x–3.0x)" : "Elevated default risk (<1.5x)" },
      };
    },
  }),
  calcDef({
    slug: "fx-forward-covered-interest-parity",
    hub: "finance",
    title: "FX Forward Rate (Covered Interest Rate Parity) Calculator",
    description: "Calculate theoretical currency forward exchange rate from spot rate, domestic/foreign interest rates, and tenor days.",
    keywords: ["fx forward rate", "interest rate parity", "currency forward"],
    fields: [
      numField("spot", "Spot FX Rate (e.g. USD/INR 85.0)", 85.0, { min: 0.001, step: 0.1 }),
      numField("domRatePct", "Quote Currency Rate (%)", 6.5, { min: -5, max: 30, step: 0.25 }),
      numField("forRatePct", "Base Currency Rate (%)", 4.5, { min: -5, max: 30, step: 0.25 }),
      numField("days", "Forward Tenor (days)", 90, { min: 1, max: 1825, step: 30 }),
    ],
    compute: (v) => {
      const spot = Math.max(0.001, n(v.spot, 85));
      const t = Math.max(1, n(v.days, 90)) / 365;
      const fwd = spot * ((1 + (n(v.domRatePct, 6.5) / 100) * t) / (1 + (n(v.forRatePct, 4.5) / 100) * t));
      const pts = (fwd - spot) * 100;
      return {
        primary: { label: "Theoretical Forward Rate", value: fmtNum(fwd, 4), hint: `Forward premium/discount: ${pts >= 0 ? "+" : ""}${fmtNum(pts, 2)} paise/cents` },
        metrics: [{ label: "Annualized Forward Carry", value: fmtPct(((fwd - spot) / spot / t) * 100, 2) }],
      };
    },
  }),
  calcDef({
    slug: "india-sip-stepup-inflation-real-corpus",
    hub: "finance",
    title: "Inflation-Adjusted Real SIP Purchasing Power Calculator",
    description: "See both nominal SIP corpus and today's-money real purchasing power after compounding inflation.",
    keywords: ["real sip return", "inflation adjusted sip", "purchasing power sip"],
    fields: [
      numField("monthlyInr", "Monthly SIP (₹)", 15000, { min: 500, step: 500 }),
      numField("years", "Duration (years)", 20, { min: 1, max: 45, step: 1 }),
      numField("returnPct", "Expected Return (%)", 12, { min: 1, max: 30, step: 0.5 }),
      numField("inflationPct", "Annual Inflation (%)", 6, { min: 0, max: 15, step: 0.5 }),
    ],
    compute: (v) => {
      const p = Math.max(500, n(v.monthlyInr, 15000));
      const m = Math.round(clamp(n(v.years, 20), 1, 45)) * 12;
      const r = clamp(n(v.returnPct, 12), 0.1, 30) / 100 / 12;
      const fv = p * (((1 + r) ** m - 1) / r) * (1 + r);
      const inf = clamp(n(v.inflationPct, 6), 0, 15) / 100;
      const realFv = fv / (1 + inf) ** (m / 12);
      return {
        primary: { label: "Real Corpus (Today's ₹)", value: fmtInr(realFv), hint: `Nominal corpus: ${fmtInr(fv)}` },
        metrics: [{ label: "Total Invested", value: fmtInr(p * m) }],
      };
    },
  }),
  calcDef({
    slug: "medical-deductible-oop-max-estimator",
    hub: "finance",
    title: "Health Insurance Deductible & Out-of-Pocket Max Estimator",
    description: "Calculate your exact share of a medical bill given deductible, coinsurance %, and out-of-pocket maximum.",
    keywords: ["deductible calculator", "coinsurance", "out of pocket max"],
    fields: [
      numField("bill", "Total Covered Medical Bill ($)", 12000, { min: 100, step: 500 }),
      numField("deductible", "Remaining Deductible ($)", 2000, { min: 0, step: 250 }),
      numField("coinsPct", "Your Coinsurance (%)", 20, { min: 0, max: 100, step: 5 }),
      numField("oopMax", "Annual Out-of-Pocket Max ($)", 6500, { min: 500, step: 500 }),
    ],
    compute: (v) => {
      const bill = Math.max(0, n(v.bill, 12000));
      const ded = Math.min(bill, Math.max(0, n(v.deductible, 2000)));
      const rem = bill - ded;
      const coins = rem * (clamp(n(v.coinsPct, 20), 0, 100) / 100);
      const yourShare = Math.min(Math.max(0, n(v.oopMax, 6500)), ded + coins);
      return {
        primary: { label: "Your Estimated Cost", value: fmtUsd(yourShare, 2), hint: `Insurance pays: ${fmtUsd(bill - yourShare, 2)}` },
        metrics: [{ label: "Effective Coverage %", value: fmtPct(bill ? ((bill - yourShare) / bill) * 100 : 0, 1) }],
      };
    },
  }),
  calcDef({
    slug: "annuity-monthly-payout-pv-calc",
    hub: "finance",
    title: "Immediate Annuity Monthly Payout Calculator",
    description: "Calculate guaranteed fixed monthly retirement payout from a lump-sum annuity purchase over N years.",
    keywords: ["annuity payout calculator", "retirement income", "lump sum to monthly"],
    fields: [
      numField("corpus", "Lump-Sum Principal ($ or ₹)", 250000, { min: 1000, step: 5000 }),
      numField("ratePct", "Annuity Interest Rate (%)", 6.2, { min: 0.5, max: 20, step: 0.25 }),
      numField("years", "Payout Period (years)", 20, { min: 1, max: 50, step: 1 }),
    ],
    compute: (v) => {
      const P = Math.max(1000, n(v.corpus, 250000));
      const r = clamp(n(v.ratePct, 6.2), 0.1, 20) / 100 / 12;
      const m = Math.round(clamp(n(v.years, 20), 1, 50)) * 12;
      const pmt = (P * r * (1 + r) ** m) / ((1 + r) ** m - 1);
      return {
        primary: { label: "Monthly Payout", value: fmtNum(pmt, 2), hint: `Total payout over ${m / 12} yrs: ${fmtNum(pmt * m, 0)}` },
        metrics: [{ label: "Annual Payout", value: fmtNum(pmt * 12, 0) }],
      };
    },
  }),
  calcDef({
    slug: "portfolio-beta-expected-capm-calc",
    hub: "finance",
    title: "CAPM Expected Stock Return (Beta) Calculator",
    description: "Compute Capital Asset Pricing Model expected return: Rf + β × (Rm − Rf).",
    keywords: ["capm calculator", "stock beta return", "cost of equity"],
    fields: [
      numField("rfPct", "Risk-Free Rate (%)", 4.2, { min: 0, max: 20, step: 0.2 }),
      numField("beta", "Stock Beta (β)", 1.25, { min: -2, max: 5, step: 0.05 }),
      numField("mktPct", "Expected Market Return (%)", 10.0, { min: 0, max: 30, step: 0.5 }),
    ],
    compute: (v) => {
      const rf = n(v.rfPct, 4.2);
      const er = rf + n(v.beta, 1.25) * (n(v.mktPct, 10) - rf);
      return {
        primary: { label: "CAPM Expected Return", value: fmtPct(er, 2), hint: `Equity risk premium: ${fmtPct(n(v.mktPct, 10) - rf, 2)}` },
      };
    },
  }),
  calcDef({
    slug: "dividend-growth-gordon-model-calc",
    hub: "finance",
    title: "Gordon Growth Model (Dividend Discount) Fair Value",
    description: "Value dividend-paying stocks using D₁ ÷ (r − g) with annual dividend, growth rate, and required return.",
    keywords: ["gordon growth model", "dividend discount model", "ddm valuation"],
    fields: [
      numField("divNext", "Next Year Dividend D₁ ($)", 3.2, { min: 0.01, step: 0.1 }),
      numField("reqReturnPct", "Required Return r (%)", 9.5, { min: 1, max: 30, step: 0.5 }),
      numField("growthPct", "Dividend Growth Rate g (%)", 5.0, { min: 0, max: 20, step: 0.25 }),
    ],
    compute: (v) => {
      const r = clamp(n(v.reqReturnPct, 9.5), 1, 30) / 100;
      const g = Math.min(r - 0.005, Math.max(0, n(v.growthPct, 5) / 100));
      const fair = Math.max(0.01, n(v.divNext, 3.2)) / (r - g);
      return {
        primary: { label: "Intrinsic Fair Value", value: fmtUsd(fair, 2), hint: `Implied dividend yield: ${fmtPct((n(v.divNext, 3.2) / fair) * 100, 2)}` },
      };
    },
  }),
  calcDef({
    slug: "options-straddle-breakeven-calc",
    hub: "finance",
    title: "Long Straddle Options Breakeven & Move % Calculator",
    description: "Calculate upper/lower breakeven prices and required percentage stock move for a Call + Put long straddle.",
    keywords: ["long straddle calculator", "options breakeven", "implied move"],
    fields: [
      numField("strike", "ATM Strike Price ($)", 150, { min: 1, step: 1 }),
      numField("callPrem", "Call Premium Paid ($)", 4.5, { min: 0, step: 0.25 }),
      numField("putPrem", "Put Premium Paid ($)", 4.2, { min: 0, step: 0.25 }),
    ],
    compute: (v) => {
      const k = Math.max(1, n(v.strike, 150));
      const cost = Math.max(0, n(v.callPrem, 4.5)) + Math.max(0, n(v.putPrem, 4.2));
      return {
        primary: { label: "Required Move to Breakeven", value: `±${fmtPct((cost / k) * 100, 2)}`, hint: `Max loss per contract (100 sh): ${fmtUsd(cost * 100, 0)}` },
        metrics: [
          { label: "Upper Breakeven", value: fmtUsd(k + cost, 2) },
          { label: "Lower Breakeven", value: fmtUsd(Math.max(0, k - cost), 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "crypto-impermanent-loss-amm-calc",
    hub: "finance",
    title: "AMM Liquidity Pool Impermanent Loss Calculator",
    description: "Calculate exact DeFi AMM (50/50 pool) impermanent loss percentage when a token's price ratio changes.",
    keywords: ["impermanent loss calculator", "amm lp calculator", "defi pool"],
    fields: [
      numField("priceChangePct", "Token A Price Change vs Token B (%)", 100, { min: -95, max: 2000, step: 10 }),
    ],
    compute: (v) => {
      const r = Math.max(0.05, 1 + n(v.priceChangePct, 100) / 100);
      const il = ((2 * Math.sqrt(r)) / (1 + r) - 1) * 100;
      return {
        primary: { label: "Impermanent Loss", value: fmtPct(il, 2), hint: `Price ratio: ${fmtNum(r, 2)}x` },
      };
    },
  }),
  calcDef({
    slug: "home-equity-cash-out-refi-calc",
    hub: "finance",
    title: "Home Equity & Max Cash-Out Refinance (80% LTV) Calculator",
    description: "Calculate available tappable home equity at an 80% Loan-to-Value cap minus current mortgage payoff.",
    keywords: ["cash out refinance", "tappable home equity", "80 ltv equity"],
    fields: [
      numField("homeVal", "Estimated Home Value ($)", 520000, { min: 10000, step: 5000 }),
      numField("mortgageBal", "Remaining Mortgage Balance ($)", 290000, { min: 0, step: 5000 }),
    ],
    compute: (v) => {
      const val = Math.max(10000, n(v.homeVal, 520000));
      const bal = Math.max(0, n(v.mortgageBal, 290000));
      const maxLoan = val * 0.8;
      const cashOut = Math.max(0, maxLoan - bal);
      return {
        primary: { label: "Max Cash-Out Available", value: fmtUsd(cashOut, 0), hint: `Total home equity: ${fmtUsd(Math.max(0, val - bal), 0)}` },
        metrics: [{ label: "Current LTV", value: fmtPct((bal / val) * 100, 1) }],
      };
    },
  }),
  calcDef({
    slug: "student-loan-pslf-vs-standard-calc",
    hub: "finance",
    title: "Student Loan 10-Year Standard vs Extended 25-Yr Cost",
    description: "Compare monthly payment and total interest between 10-year standard and 25-year extended student loan repayment.",
    keywords: ["student loan 10 vs 25", "loan repayment comparison"],
    fields: [
      numField("principal", "Student Loan Balance ($)", 45000, { min: 500, step: 1000 }),
      numField("aprPct", "Average Interest Rate (%)", 6.0, { min: 0.5, max: 20, step: 0.25 }),
    ],
    compute: (v) => {
      const P = Math.max(500, n(v.principal, 45000));
      const r = clamp(n(v.aprPct, 6.0), 0.1, 20) / 100 / 12;
      const p10 = (P * r * (1 + r) ** 120) / ((1 + r) ** 120 - 1);
      const p25 = (P * r * (1 + r) ** 300) / ((1 + r) ** 300 - 1);
      return {
        primary: { label: "10-Yr vs 25-Yr Monthly", value: `${fmtUsd(p10, 0)} vs ${fmtUsd(p25, 0)}`, hint: `25-Yr costs ${fmtUsd(p25 * 300 - p10 * 120, 0)} more in interest` },
        metrics: [{ label: "10-Yr Total Interest", value: fmtUsd(p10 * 120 - P, 0) }],
      };
    },
  }),
  calcDef({
    slug: "personal-savings-goal-monthly-req",
    hub: "finance",
    title: "Target Savings Goal Monthly Deposit Calculator",
    description: "Calculate exact monthly deposit needed to reach any savings target by a target month count with APY compounding.",
    keywords: ["monthly savings needed", "goal deposit calculator", "high yield savings"],
    fields: [
      numField("target", "Target Goal Amount ($)", 50000, { min: 100, step: 500 }),
      numField("current", "Current Saved ($)", 5000, { min: 0, step: 500 }),
      numField("months", "Months to Goal", 36, { min: 1, max: 480, step: 3 }),
      numField("apyPct", "Savings APY (%)", 4.5, { min: 0, max: 20, step: 0.25 }),
    ],
    compute: (v) => {
      const tgt = Math.max(100, n(v.target, 50000));
      const cur = Math.max(0, n(v.current, 5000));
      const m = Math.max(1, n(v.months, 36));
      const r = clamp(n(v.apyPct, 4.5), 0, 20) / 100 / 12;
      const fvCur = cur * (1 + r) ** m;
      const gap = Math.max(0, tgt - fvCur);
      const monthly = r === 0 ? gap / m : gap / (((1 + r) ** m - 1) / r);
      return {
        primary: { label: "Required Monthly Deposit", value: fmtUsd(monthly, 2), hint: `Current savings grow to ${fmtUsd(fvCur, 0)}` },
      };
    },
  }),
];
