import { calcDef, numField, n, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "bond-ytm-approximate-calc",
    hub: "finance",
    title: "Bond Yield to Maturity (YTM) & Current Yield Calculator",
    description: "Estimate annual Yield to Maturity (YTM) and current yield for fixed-rate corporate or government bonds.",
    keywords: ["bond ytm calculator", "yield to maturity", "fixed income"],
    fields: [
      numField("face", "Face / Par Value ($)", 1000, { min: 100, max: 1e7 }),
      numField("price", "Current Market Price ($)", 940, { min: 10, max: 1e7 }),
      numField("couponPct", "Annual Coupon Rate (%)", 5.0, { min: 0, max: 30, step: 0.25 }),
      numField("years", "Years to Maturity", 7, { min: 0.5, max: 50, step: 0.5 }),
    ],
    compute(v) {
      const f = Math.max(100, n(v.face, 1000));
      const p = Math.max(10, n(v.price, 940));
      const c = f * (Math.max(0, n(v.couponPct, 5)) / 100);
      const y = Math.max(0.5, n(v.years, 7));
      const ytm = ((c + (f - p) / y) / ((f + p) / 2)) * 100;
      const curYield = (c / p) * 100;
      return {
        primary: { label: "Approx. Yield to Maturity (YTM)", value: fmtPct(ytm, 2) },
        metrics: [{ label: "Current Yield", value: fmtPct(curYield, 2) }],
      };
    },
  }),
  calcDef({
    slug: "bond-macaulay-modified-duration-calc",
    hub: "finance",
    title: "Bond Macaulay & Modified Duration Sensitivity Calc",
    description: "Calculate Macaulay duration, Modified duration, and expected % price drop for a +1% yield spike.",
    keywords: ["bond duration calculator", "modified duration", "interest rate risk"],
    fields: [
      numField("face", "Face Value ($)", 1000, { min: 100, max: 1e7 }),
      numField("couponPct", "Annual Coupon Rate (%)", 5, { min: 0, max: 25, step: 0.25 }),
      numField("ytmPct", "Annual YTM (%)", 6, { min: 0.1, max: 25, step: 0.25 }),
      numField("years", "Years to Maturity (Integer)", 10, { min: 1, max: 40 }),
    ],
    compute(v) {
      const f = Math.max(100, n(v.face, 1000));
      const c = f * (Math.max(0, n(v.couponPct, 5)) / 100);
      const r = Math.max(0.001, n(v.ytmPct, 6) / 100);
      const yrs = Math.min(40, Math.max(1, Math.round(n(v.years, 10))));
      let pvSum = 0;
      let weightedSum = 0;
      for (let t = 1; t <= yrs; t++) {
        const cf = t === yrs ? c + f : c;
        const pv = cf / Math.pow(1 + r, t);
        pvSum += pv;
        weightedSum += t * pv;
      }
      const macDur = weightedSum / pvSum;
      const modDur = macDur / (1 + r);
      return {
        primary: { label: "Modified Duration", value: `${fmtNum(modDur, 2)} yrs` },
        metrics: [
          { label: "Macaulay Duration", value: `${fmtNum(macDur, 2)} yrs` },
          { label: "Price Change if Yield +1%", value: fmtPct(-modDur, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "gordon-growth-dividend-valuation-calc",
    hub: "finance",
    title: "Gordon Growth Model (DDM) Intrinsic Stock Value Calc",
    description: "Estimate intrinsic stock price using P₀ = D₁ / (r − g) for steady dividend-paying equities.",
    keywords: ["gordon growth model", "dividend discount model", "intrinsic stock value"],
    fields: [
      numField("d0", "Current Annual Dividend D₀ ($)", 2.4, { min: 0.01, max: 10000, step: 0.1 }),
      numField("gPct", "Expected Dividend Growth g (%)", 4.5, { min: 0, max: 20, step: 0.25 }),
      numField("rPct", "Required Cost of Equity r (%)", 9.5, { min: 1, max: 35, step: 0.25 }),
    ],
    compute(v) {
      const d0 = Math.max(0.01, n(v.d0, 2.4));
      const g = Math.max(0, n(v.gPct, 4.5)) / 100;
      const r = Math.max(g + 0.005, n(v.rPct, 9.5) / 100);
      const d1 = d0 * (1 + g);
      const p0 = d1 / (r - g);
      return {
        primary: { label: "Intrinsic Fair Value (P₀)", value: fmtUsd(p0, 2) },
        metrics: [{ label: "Next Year Dividend (D₁)", value: fmtUsd(d1, 2) }],
      };
    },
  }),
  calcDef({
    slug: "corporate-wacc-cost-of-capital-calc",
    hub: "finance",
    title: "Weighted Average Cost of Capital (WACC) Calculator",
    description: "Compute after-tax corporate WACC from equity/debt weights, cost of equity, cost of debt, and tax rate.",
    keywords: ["wacc calculator", "cost of capital", "corporate finance"],
    fields: [
      numField("eqVal", "Market Value of Equity ($M)", 700, { min: 0, max: 1e7 }),
      numField("debtVal", "Market Value of Debt ($M)", 300, { min: 0, max: 1e7 }),
      numField("kePct", "Cost of Equity (%)", 10.5, { min: 0, max: 50, step: 0.25 }),
      numField("kdPct", "Pre-Tax Cost of Debt (%)", 6.0, { min: 0, max: 50, step: 0.25 }),
      numField("taxPct", "Corporate Tax Rate (%)", 25, { min: 0, max: 60 }),
    ],
    compute(v) {
      const e = Math.max(0, n(v.eqVal, 700));
      const d = Math.max(0, n(v.debtVal, 300));
      const tot = Math.max(1, e + d);
      const ke = Math.max(0, n(v.kePct, 10.5));
      const kd = Math.max(0, n(v.kdPct, 6.0));
      const tax = Math.min(60, Math.max(0, n(v.taxPct, 25))) / 100;
      const wacc = (e / tot) * ke + (d / tot) * kd * (1 - tax);
      return {
        primary: { label: "After-Tax WACC", value: fmtPct(wacc, 2) },
        metrics: [{ label: "Equity / Debt Split", value: `${fmtNum((e / tot) * 100, 1)}% / ${fmtNum((d / tot) * 100, 1)}%` }],
      };
    },
  }),
  calcDef({
    slug: "real-estate-cap-rate-grm-calc",
    hub: "finance",
    title: "Real Estate Cap Rate & Gross Rent Multiplier (GRM)",
    description: "Calculate Net Operating Income (NOI), Capitalization Rate, and GRM for rental investment properties.",
    keywords: ["cap rate calculator", "noi calculator", "rental property grm"],
    fields: [
      numField("price", "Property Purchase Price ($)", 450000, { min: 1000, max: 1e9 }),
      numField("grossRentYr", "Annual Gross Rent ($)", 42000, { min: 100, max: 1e8 }),
      numField("opexYr", "Annual Operating Expenses ($)", 12500, { min: 0, max: 1e8 }),
    ],
    compute(v) {
      const p = Math.max(1000, n(v.price, 450000));
      const rent = Math.max(100, n(v.grossRentYr, 42000));
      const noi = rent - Math.max(0, n(v.opexYr, 12500));
      const cap = (noi / p) * 100;
      const grm = p / rent;
      return {
        primary: { label: "Cap Rate", value: fmtPct(cap, 2) },
        metrics: [
          { label: "Net Operating Income (NOI)", value: fmtUsd(noi, 0) },
          { label: "Gross Rent Multiplier (GRM)", value: `${fmtNum(grm, 2)}×` },
        ],
      };
    },
  }),
  calcDef({
    slug: "commercial-dscr-loan-coverage-calc",
    hub: "finance",
    title: "Debt Service Coverage Ratio (DSCR) Loan Calculator",
    description: "Check commercial or DSCR rental loan qualification by comparing annual NOI against total annual debt service.",
    keywords: ["dscr calculator", "debt service coverage ratio", "investment loan"],
    fields: [
      numField("noi", "Annual Net Operating Income ($)", 65000, { min: 0, max: 1e9 }),
      numField("debtSvc", "Annual Debt Service P+I ($)", 48000, { min: 1, max: 1e9 }),
    ],
    compute(v) {
      const dscr = Math.max(0, n(v.noi, 65000)) / Math.max(1, n(v.debtSvc, 48000));
      const status = dscr >= 1.25 ? "Strong (≥ 1.25× lender standard)" : dscr >= 1.0 ? "Tight (1.00×–1.24×)" : "Negative Coverage (< 1.00×)";
      return {
        primary: { label: "DSCR Ratio", value: `${fmtNum(dscr, 2)}×` },
        metrics: [{ label: "Underwriting Signal", value: status }],
      };
    },
  }),
  calcDef({
    slug: "cash-on-cash-rental-return-calc",
    hub: "finance",
    title: "Cash-on-Cash Return Real Estate Calculator",
    description: "Measure annual pre-tax cash flow yield relative to actual cash invested (down payment + closing + rehab).",
    keywords: ["cash on cash return", "real estate cashflow", "leveraged yield"],
    fields: [
      numField("cashInvested", "Total Cash Invested ($)", 95000, { min: 100, max: 1e8 }),
      numField("annualCashFlow", "Annual Pre-Tax Cash Flow ($)", 8550, { min: -1e7, max: 1e8 }),
    ],
    compute(v) {
      const inv = Math.max(100, n(v.cashInvested, 95000));
      const cf = n(v.annualCashFlow, 8550);
      return {
        primary: { label: "Cash-on-Cash Return", value: fmtPct((cf / inv) * 100, 2) },
        metrics: [{ label: "Monthly Net Cash Flow", value: fmtUsd(cf / 12, 0) }],
      };
    },
  }),
  calcDef({
    slug: "australia-income-tax-medicare-calc",
    hub: "finance",
    title: "Australia Resident Income Tax & Medicare Levy Estimator",
    description: "Estimate Australian resident Stage 3 income tax plus 2% Medicare levy and monthly net pay in AUD.",
    keywords: ["australia tax calculator", "stage 3 tax cuts", "medicare levy"],
    fields: [numField("salaryAud", "Annual Taxable Income (AUD)", 95000, { min: 0, max: 5e6 })],
    disclaimer: "Reflects Australian Stage 3 resident tax brackets + 2% Medicare levy; excludes HECS-HELP and superannuation.",
    compute(v) {
      const g = Math.max(0, n(v.salaryAud, 95000));
      let tax = 0;
      if (g > 190000) tax = 51638 + (g - 190000) * 0.45;
      else if (g > 135000) tax = 31288 + (g - 135000) * 0.37;
      else if (g > 45000) tax = 4288 + (g - 45000) * 0.3;
      else if (g > 18200) tax = (g - 18200) * 0.16;
      const medicare = g > 26000 ? g * 0.02 : 0;
      const net = g - tax - medicare;
      return {
        primary: { label: "Annual Net Pay (AUD)", value: `A$${fmtNum(net, 0)}` },
        metrics: [
          { label: "Monthly Net", value: `A$${fmtNum(net / 12, 0)}` },
          { label: "Income Tax + Medicare", value: `A$${fmtNum(tax + medicare, 0)}` },
        ],
      };
    },
  }),
  calcDef({
    slug: "singapore-cpf-contribution-calc",
    hub: "finance",
    title: "Singapore CPF Employee & Employer Contribution Estimator",
    description: "Estimate monthly CPF Ordinary, Special, and MediSave contributions for Singapore citizens/PRs aged ≤55.",
    keywords: ["singapore cpf calculator", "cpf contribution", "oa sa ma"],
    fields: [
      numField("salarySgd", "Monthly Gross Wage (SGD, capped at $7,400)", 6000, { min: 0, max: 50000 }),
      numField("empRatePct", "Employee CPF Rate (%, 20% for age ≤55)", 20, { min: 5, max: 20, step: 0.5 }),
      numField("erRatePct", "Employer CPF Rate (%, 17% for age ≤55)", 17, { min: 5, max: 17, step: 0.5 }),
    ],
    compute(v) {
      const capped = Math.min(7400, Math.max(0, n(v.salarySgd, 6000)));
      const ee = capped * (Math.max(0, n(v.empRatePct, 20)) / 100);
      const er = capped * (Math.max(0, n(v.erRatePct, 17)) / 100);
      const takeHome = Math.max(0, n(v.salarySgd, 6000)) - ee;
      return {
        primary: { label: "Total Monthly CPF", value: `S$${fmtNum(ee + er, 0)}` },
        metrics: [
          { label: "Employee Contribution", value: `S$${fmtNum(ee, 0)}` },
          { label: "Employer Contribution", value: `S$${fmtNum(er, 0)}` },
          { label: "Net Take-Home Pay", value: `S$${fmtNum(takeHome, 0)}` },
        ],
      };
    },
  }),
  calcDef({
    slug: "canada-federal-tax-estimator",
    hub: "finance",
    title: "Canada Federal Income Tax & Marginal Bracket Estimator",
    description: "Estimate Canadian federal income tax (after Basic Personal Amount) and effective tax rate.",
    keywords: ["canada federal tax calculator", "canadian income tax", "marginal bracket"],
    fields: [numField("incomeCad", "Annual Taxable Income (CAD)", 85000, { min: 0, max: 5e6 })],
    disclaimer: "Federal brackets only (excludes provincial/territorial tax, CPP, and EI).",
    compute(v) {
      const inc = Math.max(0, n(v.incomeCad, 85000));
      const bpa = 16129;
      let grossTax = 0;
      const b1 = Math.min(inc, 57375);
      const b2 = Math.min(Math.max(0, inc - 57375), 114750 - 57375);
      const b3 = Math.min(Math.max(0, inc - 114750), 177882 - 114750);
      const b4 = Math.min(Math.max(0, inc - 177882), 253414 - 177882);
      const b5 = Math.max(0, inc - 253414);
      grossTax = b1 * 0.15 + b2 * 0.205 + b3 * 0.26 + b4 * 0.29 + b5 * 0.33;
      const netTax = Math.max(0, grossTax - bpa * 0.15);
      return {
        primary: { label: "Estimated Federal Tax", value: `C$${fmtNum(netTax, 0)}` },
        metrics: [{ label: "Effective Federal Rate", value: fmtPct(inc > 0 ? (netTax / inc) * 100 : 0, 2) }],
      };
    },
  }),
  calcDef({
    slug: "germany-einkommensteuer-approx-calc",
    hub: "finance",
    title: "Germany Income Tax (Einkommensteuer Class I) Estimator",
    description: "Approximate German federal income tax (Grundtarif, Tax Class I) with Grundfreibetrag €12,096.",
    keywords: ["germany income tax calculator", "einkommensteuer", "steuerklasse 1"],
    fields: [numField("incomeEur", "Annual Taxable Income zvE (€)", 65000, { min: 0, max: 5e6 })],
    disclaimer: "Approximate §32a EStG Grundtarif formula; excludes Solidaritätszuschlag, Kirchensteuer, and social security.",
    compute(v) {
      const zvE = Math.max(0, n(v.incomeEur, 65000));
      let tax = 0;
      if (zvE <= 12096) tax = 0;
      else if (zvE <= 17443) {
        const y = (zvE - 12096) / 10000;
        tax = (932.3 * y + 1400) * y;
      } else if (zvE <= 68480) {
        const z = (zvE - 17443) / 10000;
        tax = (176.64 * z + 2397) * z + 1015.13;
      } else if (zvE <= 277825) {
        tax = 0.42 * zvE - 10911.92;
      } else {
        tax = 0.45 * zvE - 19246.67;
      }
      return {
        primary: { label: "Estimated Income Tax", value: `€${fmtNum(Math.max(0, tax), 0)}` },
        metrics: [{ label: "Effective Tax Rate", value: fmtPct(zvE > 0 ? (tax / zvE) * 100 : 0, 2) }],
      };
    },
  }),
  calcDef({
    slug: "altman-z-score-bankruptcy-calc",
    hub: "finance",
    title: "Altman Z-Score Corporate Financial Distress Calc",
    description: "Evaluate public manufacturing company credit health using the 5-ratio Altman Z-Score formula.",
    keywords: ["altman z score calculator", "bankruptcy risk", "credit analysis"],
    fields: [
      numField("wc", "Working Capital ($)", 150000, { min: -1e10, max: 1e12 }),
      numField("re", "Retained Earnings ($)", 300000, { min: -1e10, max: 1e12 }),
      numField("ebit", "EBIT ($)", 180000, { min: -1e10, max: 1e12 }),
      numField("mve", "Market Value of Equity ($)", 1200000, { min: 1, max: 1e12 }),
      numField("sales", "Annual Sales ($)", 1500000, { min: 0, max: 1e12 }),
      numField("assets", "Total Assets ($)", 1000000, { min: 1, max: 1e12 }),
      numField("liab", "Total Liabilities ($)", 500000, { min: 1, max: 1e12 }),
    ],
    compute(v) {
      const a = Math.max(1, n(v.assets, 1000000));
      const l = Math.max(1, n(v.liab, 500000));
      const z =
        1.2 * (n(v.wc, 150000) / a) +
        1.4 * (n(v.re, 300000) / a) +
        3.3 * (n(v.ebit, 180000) / a) +
        0.6 * (Math.max(1, n(v.mve, 1200000)) / l) +
        1.0 * (Math.max(0, n(v.sales, 1500000)) / a);
      const zone = z > 2.99 ? "Safe Zone (> 2.99)" : z >= 1.81 ? "Grey Zone (1.81–2.99)" : "Distress Zone (< 1.81)";
      return {
        primary: { label: "Altman Z-Score", value: fmtNum(z, 2) },
        metrics: [{ label: "Risk Classification", value: zone }],
      };
    },
  }),
  calcDef({
    slug: "rental-1-percent-50-percent-rule-calc",
    hub: "finance",
    title: "Rental Property 1% Rule & 50% Expense Rule Screener",
    description: "Quickly screen residential rental deals against the 1% gross rent rule and 50% operating expense rule.",
    keywords: ["1 percent rule real estate", "50 percent rule", "rental deal screener"],
    fields: [
      numField("price", "All-In Property Cost ($)", 280000, { min: 1000, max: 1e8 }),
      numField("rentMo", "Monthly Gross Rent ($)", 2600, { min: 50, max: 1e6 }),
      numField("piMo", "Monthly Mortgage P+I ($)", 1250, { min: 0, max: 1e6 }),
    ],
    compute(v) {
      const p = Math.max(1000, n(v.price, 280000));
      const rent = Math.max(50, n(v.rentMo, 2600));
      const pctRule = (rent / p) * 100;
      const estCashFlow = rent * 0.5 - Math.max(0, n(v.piMo, 1250));
      return {
        primary: { label: "Rent-to-Price Ratio", value: fmtPct(pctRule, 2) },
        metrics: [
          { label: "1% Rule Status", value: pctRule >= 1 ? "Passes (≥ 1.0%)" : "Below 1.0%" },
          { label: "50% Rule Est. Cash Flow", value: `${fmtUsd(estCashFlow, 0)}/mo` },
        ],
      };
    },
  }),
];
