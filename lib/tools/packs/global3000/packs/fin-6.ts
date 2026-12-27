import { calcDef, numField, n, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "mortgage-escrow-piti-monthly-calc",
    hub: "finance",
    title: "Mortgage PITI (Principal, Interest, Tax & Insurance) Calculator",
    description: "Calculate full monthly housing payment including loan P&I, property tax, home insurance, and HOA dues.",
    keywords: ["piti mortgage calculator", "total monthly house payment", "escrow piti"],
    fields: [
      numField("loan", "Mortgage Loan ($)", 360000, { min: 1000, max: 1e8 }),
      numField("ratePct", "Interest Rate (%)", 6.5, { min: 0.1, max: 25, step: 0.05 }),
      numField("years", "Term (years)", 30, { min: 5, max: 40 }),
      numField("propTaxYr", "Annual Property Tax ($)", 4800, { min: 0, max: 500000 }),
      numField("insYr", "Annual Home Insurance ($)", 1800, { min: 0, max: 100000 }),
      numField("hoaMo", "Monthly HOA ($)", 120, { min: 0, max: 20000 }),
    ],
    compute(v) {
      const P = Math.max(1000, n(v.loan, 360000));
      const r = Math.max(0.0001, n(v.ratePct, 6.5)) / 100 / 12;
      const m = Math.max(12, Math.round(n(v.years, 30) * 12));
      const pi = (P * r * (1 + r) ** m) / ((1 + r) ** m - 1);
      const escrow = (Math.max(0, n(v.propTaxYr, 4800)) + Math.max(0, n(v.insYr, 1800))) / 12;
      const total = pi + escrow + Math.max(0, n(v.hoaMo, 120));
      return {
        primary: { label: "Total Monthly PITI + HOA", value: fmtUsd(total, 2) },
        metrics: [
          { label: "Principal & Interest (P&I)", value: fmtUsd(pi, 2) },
          { label: "Tax + Insurance Escrow", value: fmtUsd(escrow, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "home-refinance-closing-breakeven-calc",
    hub: "finance",
    title: "Mortgage Refinance Break-Even & Lifetime Savings Calculator",
    description: "Calculate months to recoup refinance closing costs and net interest saved over the remaining term.",
    keywords: ["mortgage refinance breakeven", "refi closing costs", "lower rate savings"],
    fields: [
      numField("bal", "Current Loan Balance ($)", 310000, { min: 1000, max: 1e8 }),
      numField("oldRate", "Current Rate (%)", 7.25, { min: 0.1, max: 25, step: 0.05 }),
      numField("newRate", "New Refi Rate (%)", 5.9, { min: 0.1, max: 25, step: 0.05 }),
      numField("years", "Remaining Years", 25, { min: 1, max: 40 }),
      numField("closing", "Refinance Closing Costs ($)", 4800, { min: 0, max: 200000 }),
    ],
    compute(v) {
      const P = Math.max(1000, n(v.bal, 310000));
      const m = Math.max(12, Math.round(n(v.years, 25) * 12));
      const pmt = (rp: number) => {
        const r = Math.max(0.0001, rp) / 100 / 12;
        return (P * r * (1 + r) ** m) / ((1 + r) ** m - 1);
      };
      const saveMo = Math.max(0, pmt(n(v.oldRate, 7.25)) - pmt(n(v.newRate, 5.9)));
      const close = Math.max(0, n(v.closing, 4800));
      const beMo = saveMo > 0 ? close / saveMo : 0;
      return {
        primary: { label: "Break-Even Period", value: saveMo > 0 ? `${fmtNum(beMo, 1)} months` : "No monthly savings" },
        metrics: [
          { label: "Monthly Payment Reduction", value: fmtUsd(saveMo, 2) },
          { label: "Net Lifetime Savings", value: fmtUsd(saveMo * m - close, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "heloc-interest-only-draw-payment-calc",
    hub: "finance",
    title: "HELOC Draw Period & Repayment Phase Calculator",
    description: "Calculate interest-only draw payments and subsequent principal+interest repayment on a Home Equity Line of Credit.",
    keywords: ["heloc payment calculator", "home equity line of credit", "draw repayment"],
    fields: [
      numField("drawn", "HELOC Balance Drawn ($)", 60000, { min: 500, max: 1e7 }),
      numField("aprPct", "Variable APR (%)", 8.5, { min: 0.1, max: 30, step: 0.1 }),
      numField("repayYears", "Repayment Phase (years)", 15, { min: 1, max: 30 }),
    ],
    compute(v) {
      const P = Math.max(500, n(v.drawn, 60000));
      const r = Math.max(0.0001, n(v.aprPct, 8.5)) / 100 / 12;
      const m = Math.max(12, Math.round(n(v.repayYears, 15) * 12));
      const io = P * r;
      const pi = (P * r * (1 + r) ** m) / ((1 + r) ** m - 1);
      return {
        primary: { label: "Draw Period (Interest-Only)", value: `${fmtUsd(io, 2)}/mo` },
        metrics: [{ label: "Repayment Phase (P&I)", value: `${fmtUsd(pi, 2)}/mo` }],
      };
    },
  }),
  calcDef({
    slug: "dti-debt-to-income-mortgage-qual-calc",
    hub: "finance",
    title: "Front-End & Back-End Debt-to-Income (DTI) Ratio Calculator",
    description: "Check mortgage lender 28%/36% (or 43% QM) front-end and back-end DTI qualification ratios.",
    keywords: ["dti ratio calculator", "debt to income mortgage", "28 36 rule"],
    fields: [
      numField("grossMo", "Gross Monthly Income ($)", 8500, { min: 100, max: 1e7 }),
      numField("housingMo", "Proposed Housing PITI ($)", 2200, { min: 0, max: 1e7 }),
      numField("otherDebtMo", "Other Monthly Debt (Auto/Card/Student $)", 650, { min: 0, max: 1e7 }),
    ],
    compute(v) {
      const inc = Math.max(100, n(v.grossMo, 8500));
      const front = (Math.max(0, n(v.housingMo, 2200)) / inc) * 100;
      const back = ((Math.max(0, n(v.housingMo, 2200)) + Math.max(0, n(v.otherDebtMo, 650))) / inc) * 100;
      return {
        primary: { label: "Back-End Total DTI", value: fmtPct(back, 1) },
        metrics: [
          { label: "Front-End Housing DTI", value: fmtPct(front, 1) },
          { label: "Qualification Tier", value: back <= 36 ? "Ideal (≤ 36%)" : back <= 43 ? "Standard QM (≤ 43%)" : "High (> 43%)" },
        ],
      };
    },
  }),
  calcDef({
    slug: "dividend-drip-compounding-calc",
    hub: "finance",
    title: "Dividend Reinvestment (DRIP) Yield-on-Cost Calculator",
    description: "Project portfolio value, annual dividend income, and Yield on Cost with dividend growth and DRIP.",
    keywords: ["drip dividend calculator", "yield on cost", "dividend growth investing"],
    fields: [
      numField("initial", "Initial Investment ($)", 25000, { min: 100, max: 1e9 }),
      numField("yieldPct", "Starting Dividend Yield (%)", 3.5, { min: 0.1, max: 25, step: 0.1 }),
      numField("divGrowthPct", "Annual Dividend Growth (%)", 6, { min: 0, max: 30, step: 0.5 }),
      numField("priceGrowthPct", "Share Price Appreciation (%)", 5, { min: 0, max: 30, step: 0.5 }),
      numField("years", "Holding Period (years)", 15, { min: 1, max: 50 }),
    ],
    compute(v) {
      const init = Math.max(100, n(v.initial, 25000));
      const y0 = Math.max(0.001, n(v.yieldPct, 3.5) / 100);
      const dg = Math.max(0, n(v.divGrowthPct, 6) / 100);
      const pg = Math.max(0, n(v.priceGrowthPct, 5) / 100);
      const yrs = Math.max(1, Math.round(n(v.years, 15)));
      let shares = 100, price = init / 100, dps = price * y0;
      for (let i = 0; i < yrs; i++) {
        const div = shares * dps;
        shares += div / price;
        price *= 1 + pg;
        dps *= 1 + dg;
      }
      const endVal = shares * price;
      const annDiv = shares * dps;
      return {
        primary: { label: `Portfolio Value (Year ${yrs})`, value: fmtUsd(endVal, 0) },
        metrics: [
          { label: "Annual Dividend Income", value: fmtUsd(annDiv, 0) },
          { label: "Yield on Original Cost", value: fmtPct((annDiv / init) * 100, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "dollar-cost-averaging-dca-future-calc",
    hub: "finance",
    title: "Dollar-Cost Averaging (DCA) Portfolio Growth Calculator",
    description: "Calculate future investment value from regular weekly or monthly DCA contributions.",
    keywords: ["dca calculator", "dollar cost averaging", "periodic investing"],
    fields: [
      numField("perMonth", "Monthly DCA Investment ($)", 600, { min: 1, max: 1e7 }),
      numField("years", "Years Investing", 15, { min: 1, max: 60 }),
      numField("returnPct", "Expected Annual Return (%)", 8.5, { min: 0, max: 40, step: 0.1 }),
    ],
    compute(v) {
      const pmt = Math.max(1, n(v.perMonth, 600));
      const m = Math.max(1, Math.round(n(v.years, 15) * 12));
      const r = Math.max(0, n(v.returnPct, 8.5) / 100 / 12);
      const fv = r > 0 ? pmt * (((1 + r) ** m - 1) / r) : pmt * m;
      const contrib = pmt * m;
      return {
        primary: { label: "Projected DCA Value", value: fmtUsd(fv, 0) },
        metrics: [
          { label: "Total Contributed", value: fmtUsd(contrib, 0) },
          { label: "Compounded Gains", value: fmtUsd(fv - contrib, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "bond-macaulay-modified-duration-approx",
    hub: "finance",
    title: "Bond Modified Duration Price Sensitivity Calculator",
    description: "Estimate bond market price percentage change for a given basis-point shift in interest rates.",
    keywords: ["bond duration price change", "modified duration", "interest rate risk"],
    fields: [
      numField("modDur", "Modified Duration (years)", 6.5, { min: 0.1, max: 50, step: 0.1 }),
      numField("rateShiftPct", "Yield Change (%, e.g. +1.0 or -0.5)", 1.0, { min: -10, max: 10, step: 0.1 }),
      numField("bondVal", "Bond Position Value ($)", 50000, { min: 100, max: 1e9 }),
    ],
    compute(v) {
      const pctMove = -Math.max(0.1, n(v.modDur, 6.5)) * n(v.rateShiftPct, 1.0);
      const val = Math.max(100, n(v.bondVal, 50000));
      return {
        primary: { label: "Estimated Price Change", value: `${pctMove >= 0 ? "+" : ""}${fmtPct(pctMove, 2)}` },
        metrics: [{ label: "Dollar Value Impact", value: fmtUsd(val * (pctMove / 100), 0) }],
      };
    },
  }),
  calcDef({
    slug: "rule-of-72-114-144-doubling-calc",
    hub: "finance",
    title: "Rule of 72, 114 & 144 (2×, 3×, 4×) Wealth Multiplier Calculator",
    description: "Estimate years needed to double (2×), triple (3×), or quadruple (4×) an investment at any return rate.",
    keywords: ["rule of 72 calculator", "rule of 114", "wealth doubling years"],
    fields: [numField("ratePct", "Annual Compound Return (%)", 10, { min: 0.5, max: 100, step: 0.25 })],
    compute(v) {
      const r = Math.max(0.5, n(v.ratePct, 10));
      return {
        primary: { label: "Years to Double (2×)", value: `${fmtNum(Math.log(2) / Math.log(1 + r / 100), 1)} yrs (Rule of 72: ${fmtNum(72 / r, 1)})` },
        metrics: [
          { label: "Years to Triple (3×)", value: `${fmtNum(Math.log(3) / Math.log(1 + r / 100), 1)} yrs` },
          { label: "Years to Quadruple (4×)", value: `${fmtNum(Math.log(4) / Math.log(1 + r / 100), 1)} yrs` },
        ],
      };
    },
  }),
  calcDef({
    slug: "net-worth-debt-to-asset-ratio-calc",
    hub: "finance",
    title: "Personal Net Worth & Debt-to-Asset Solvency Calculator",
    description: "Compute net worth, total assets vs liabilities, and personal leverage ratio.",
    keywords: ["net worth calculator", "debt to asset ratio", "personal balance sheet"],
    fields: [
      numField("cashInvest", "Cash & Investments ($)", 120000, { min: 0, max: 1e10 }),
      numField("propertyVal", "Real Estate & Other Assets ($)", 350000, { min: 0, max: 1e10 }),
      numField("mortgageDebt", "Mortgage Balance ($)", 240000, { min: 0, max: 1e10 }),
      numField("otherDebt", "Loans & Credit Cards ($)", 18000, { min: 0, max: 1e10 }),
    ],
    compute(v) {
      const assets = Math.max(0, n(v.cashInvest, 120000) + n(v.propertyVal, 350000));
      const liab = Math.max(0, n(v.mortgageDebt, 240000) + n(v.otherDebt, 18000));
      return {
        primary: { label: "Total Net Worth", value: fmtUsd(assets - liab, 0) },
        metrics: [
          { label: "Debt-to-Asset Ratio", value: fmtPct(assets > 0 ? (liab / assets) * 100 : 0, 1) },
          { label: "Total Assets", value: fmtUsd(assets, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "emergency-fund-runway-months-calc",
    hub: "finance",
    title: "Emergency Fund Target & Runway Months Calculator",
    description: "Calculate how many months of essential living expenses your liquid savings cover.",
    keywords: ["emergency fund calculator", "rainy day savings", "expense runway"],
    fields: [
      numField("liquidCash", "Liquid Emergency Cash ($)", 18000, { min: 0, max: 1e9 }),
      numField("monthlyEssential", "Essential Monthly Expenses ($)", 3200, { min: 100, max: 1e7 }),
      numField("targetMonths", "Target Buffer (months, 3–12)", 6, { min: 1, max: 24 }),
    ],
    compute(v) {
      const cash = Math.max(0, n(v.liquidCash, 18000));
      const exp = Math.max(100, n(v.monthlyEssential, 3200));
      const tgt = exp * Math.max(1, n(v.targetMonths, 6));
      return {
        primary: { label: "Current Emergency Runway", value: `${fmtNum(cash / exp, 1)} months` },
        metrics: [
          { label: "Target Emergency Fund", value: fmtUsd(tgt, 0) },
          { label: cash >= tgt ? "Surplus" : "Remaining Gap", value: fmtUsd(Math.abs(tgt - cash), 0) },
        ],
      };
    },
  }),
];
