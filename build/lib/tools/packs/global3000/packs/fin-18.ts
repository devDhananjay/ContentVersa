import { calcDef, numField, n, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "ontario-canada-provincial-tax-calc",
    hub: "finance",
    title: "Ontario (Canada) Provincial Income Tax Estimator",
    description: "Estimate Ontario provincial income tax using progressive 5.05%–13.16% brackets and basic personal amount.",
    keywords: ["ontario income tax calculator", "toronto provincial tax", "canada tax"],
    fields: [numField("incomeCad", "Annual Taxable Income (CAD)", 85000, { min: 0, max: 5e6 })],
    disclaimer: "Ontario provincial brackets only (excludes Federal tax, Ontario surtax, CPP, and EI).",
    compute(v) {
      const inc = Math.max(0, n(v.incomeCad, 85000));
      const bpa = 12747;
      let tax = 0;
      if (inc > 0) {
        tax += Math.min(inc, 52886) * 0.0505;
        tax += Math.min(Math.max(0, inc - 52886), 105775 - 52886) * 0.0915;
        tax += Math.min(Math.max(0, inc - 105775), 150000 - 105775) * 0.1116;
        tax += Math.min(Math.max(0, inc - 150000), 220000 - 150000) * 0.1216;
        tax += Math.max(0, inc - 220000) * 0.1316;
      }
      const net = Math.max(0, tax - bpa * 0.0505);
      return {
        primary: { label: "Estimated Ontario Tax", value: `C$${fmtNum(net, 0)}` },
        metrics: [{ label: "Effective Provincial Rate", value: fmtPct(inc > 0 ? (net / inc) * 100 : 0, 2) }],
      };
    },
  }),
  calcDef({
    slug: "alberta-canada-provincial-tax-calc",
    hub: "finance",
    title: "Alberta (Canada) Provincial Income Tax Estimator",
    description: "Estimate Alberta provincial income tax (10%–15% brackets) after the Alberta Basic Personal Amount.",
    keywords: ["alberta income tax calculator", "calgary edmonton tax", "canada provincial"],
    fields: [numField("incomeCad", "Annual Taxable Income (CAD)", 95000, { min: 0, max: 5e6 })],
    disclaimer: "Alberta provincial brackets only (excludes Federal tax, CPP, and EI).",
    compute(v) {
      const inc = Math.max(0, n(v.incomeCad, 95000));
      const bpa = 22323;
      let tax = 0;
      tax += Math.min(inc, 151234) * 0.1;
      tax += Math.min(Math.max(0, inc - 151234), 181481 - 151234) * 0.12;
      tax += Math.min(Math.max(0, inc - 181481), 241974 - 181481) * 0.13;
      tax += Math.min(Math.max(0, inc - 241974), 362961 - 241974) * 0.14;
      tax += Math.max(0, inc - 362961) * 0.15;
      const net = Math.max(0, tax - bpa * 0.1);
      return {
        primary: { label: "Estimated Alberta Tax", value: `C$${fmtNum(net, 0)}` },
        metrics: [{ label: "Effective Provincial Rate", value: fmtPct(inc > 0 ? (net / inc) * 100 : 0, 2) }],
      };
    },
  }),
  calcDef({
    slug: "margin-loan-daily-annual-interest-calc",
    hub: "finance",
    title: "Brokerage Margin Loan Daily & Annual Interest Calc",
    description: "Calculate daily, monthly, and annual margin borrowing cost on leveraged stock positions.",
    keywords: ["margin interest calculator", "brokerage margin cost", "leverage trading"],
    fields: [
      numField("borrowed", "Margin Debit Balance ($)", 25000, { min: 100, max: 1e9 }),
      numField("aprPct", "Margin Interest Rate (%)", 8.5, { min: 0.5, max: 30, step: 0.25 }),
      numField("days", "Days Held", 45, { min: 1, max: 1095 }),
    ],
    compute(v) {
      const b = Math.max(100, n(v.borrowed, 25000));
      const r = Math.max(0.5, n(v.aprPct, 8.5)) / 100;
      const daily = (b * r) / 360; // standard 360-day brokerage convention
      return {
        primary: { label: `Interest for ${Math.round(n(v.days, 45))} Days`, value: fmtUsd(daily * Math.max(1, n(v.days, 45)), 2) },
        metrics: [
          { label: "Daily Margin Cost", value: fmtUsd(daily, 2) },
          { label: "Annualized Interest", value: fmtUsd(b * r, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "working-capital-turnover-ratio-calc",
    hub: "finance",
    title: "Working Capital & Working Capital Turnover Calculator",
    description: "Compute Net Working Capital (Current Assets − Current Liabilities) and Revenue / Working Capital Turnover.",
    keywords: ["working capital turnover", "net working capital", "corporate finance"],
    fields: [
      numField("currAssets", "Current Assets ($)", 520000, { min: 0, max: 1e12 }),
      numField("currLiab", "Current Liabilities ($)", 270000, { min: 0, max: 1e12 }),
      numField("sales", "Annual Net Sales ($)", 1500000, { min: 0, max: 1e12 }),
    ],
    compute(v) {
      const nwc = n(v.currAssets, 520000) - n(v.currLiab, 270000);
      const turn = nwc > 0 ? Math.max(0, n(v.sales, 1500000)) / nwc : 0;
      return {
        primary: { label: "Net Working Capital", value: fmtUsd(nwc, 0) },
        metrics: [{ label: "Working Capital Turnover", value: nwc > 0 ? `${fmtNum(turn, 2)}×` : "Negative NWC" }],
      };
    },
  }),
  calcDef({
    slug: "debt-to-asset-equity-ratio-calc",
    hub: "finance",
    title: "Debt-to-Asset & Equity Ratio Solvency Calculator",
    description: "Evaluate balance sheet leverage with Debt-to-Asset Ratio, Equity Ratio, and Debt-to-Equity multiple.",
    keywords: ["debt to asset ratio", "equity ratio", "balance sheet leverage"],
    fields: [
      numField("totalDebt", "Total Liabilities / Debt ($)", 420000, { min: 0, max: 1e12 }),
      numField("totalAssets", "Total Assets ($)", 1000000, { min: 1, max: 1e12 }),
    ],
    compute(v) {
      const d = Math.max(0, n(v.totalDebt, 420000));
      const a = Math.max(1, n(v.totalAssets, 1000000));
      const eq = Math.max(0, a - d);
      return {
        primary: { label: "Debt-to-Asset Ratio", value: fmtPct((d / a) * 100, 1) },
        metrics: [
          { label: "Equity Ratio", value: fmtPct((eq / a) * 100, 1) },
          { label: "Debt-to-Equity (D/E)", value: eq > 0 ? `${fmtNum(d / eq, 2)}×` : "∞" },
        ],
      };
    },
  }),
  calcDef({
    slug: "capex-payback-roi-calculator",
    hub: "finance",
    title: "Capital Expenditure (CapEx) Payback Period & ROI Calc",
    description: "Evaluate equipment or project CapEx investments using simple payback years and 5-year net ROI.",
    keywords: ["capex payback calculator", "equipment roi", "capital budgeting"],
    fields: [
      numField("capex", "Upfront CapEx Investment ($)", 120000, { min: 100, max: 1e11 }),
      numField("annualBenefit", "Annual Net Cash Savings / Profit ($)", 36000, { min: 1, max: 1e10 }),
    ],
    compute(v) {
      const c = Math.max(100, n(v.capex, 120000));
      const b = Math.max(1, n(v.annualBenefit, 36000));
      const pb = c / b;
      const roi5 = ((b * 5 - c) / c) * 100;
      return {
        primary: { label: "Simple Payback Period", value: `${fmtNum(pb, 2)} years` },
        metrics: [{ label: "5-Year Cumulative ROI", value: fmtPct(roi5, 1) }],
      };
    },
  }),
  calcDef({
    slug: "wholesale-real-estate-assignment-fee-calc",
    hub: "finance",
    title: "Wholesale Real Estate Assignment Fee & Buyer Spread Calc",
    description: "Calculate wholesaler assignment fee and end-buyer margin relative to After-Repair Value (ARV).",
    keywords: ["real estate wholesaling calculator", "assignment fee", "arv spread"],
    fields: [
      numField("arv", "After-Repair Value (ARV $)", 280000, { min: 10000, max: 1e8 }),
      numField("rehab", "Estimated Rehab ($)", 45000, { min: 0, max: 1e7 }),
      numField("contractPrice", "Your Seller Contract Price ($)", 135000, { min: 1000, max: 1e8 }),
      numField("buyerPct", "End-Buyer Max % of ARV (e.g. 70%)", 70, { min: 50, max: 90 }),
    ],
    compute(v) {
      const maxEndBuyer = Math.max(10000, n(v.arv, 280000)) * (Math.max(50, n(v.buyerPct, 70)) / 100) - Math.max(0, n(v.rehab, 45000));
      const fee = maxEndBuyer - Math.max(1000, n(v.contractPrice, 135000));
      return {
        primary: { label: "Max Assignment Fee", value: fmtUsd(fee, 0) },
        metrics: [{ label: "End-Buyer Target Price", value: fmtUsd(maxEndBuyer, 0) }],
      };
    },
  }),
  calcDef({
    slug: "balloon-mortgage-remaining-balance-calc",
    hub: "finance",
    title: "Balloon Mortgage Payment & Final Balloon Payoff Calc",
    description: "Calculate monthly amortized payment and remaining lump-sum balloon balance due after N years.",
    keywords: ["balloon mortgage calculator", "balloon loan payoff", "commercial loan"],
    fields: [
      numField("loan", "Initial Loan Amount ($)", 500000, { min: 1000, max: 1e9 }),
      numField("ratePct", "Annual Interest Rate (%)", 6.75, { min: 0.5, max: 25, step: 0.125 }),
      numField("amortYrs", "Amortization Schedule (Years)", 30, { min: 5, max: 40 }),
      numField("balloonYrs", "Balloon Due After (Years)", 7, { min: 1, max: 30 }),
    ],
    compute(v) {
      const P = Math.max(1000, n(v.loan, 500000));
      const r = Math.max(0.0001, n(v.ratePct, 6.75) / 100 / 12);
      const N = Math.max(12, Math.round(n(v.amortYrs, 30) * 12));
      const k = Math.min(N, Math.max(12, Math.round(n(v.balloonYrs, 7) * 12)));
      const pmt = (P * r * Math.pow(1 + r, N)) / (Math.pow(1 + r, N) - 1);
      const bal = P * Math.pow(1 + r, k) - pmt * ((Math.pow(1 + r, k) - 1) / r);
      return {
        primary: { label: `Balloon Lump Sum (Year ${Math.round(k / 12)})`, value: fmtUsd(Math.max(0, bal), 0) },
        metrics: [{ label: "Monthly P&I Payment", value: fmtUsd(pmt, 2) }],
      };
    },
  }),
  calcDef({
    slug: "present-value-future-lump-sum-calc",
    hub: "finance",
    title: "Present Value (PV) of Future Lump Sum Discount Calc",
    description: "Discount a future cash payout back to today's present value using PV = FV / (1 + r)^n.",
    keywords: ["present value calculator", "discounting cash flow", "time value of money"],
    fields: [
      numField("fv", "Future Lump Sum ($)", 100000, { min: 1, max: 1e12 }),
      numField("rPct", "Annual Discount Rate (%)", 7.5, { min: 0, max: 50, step: 0.25 }),
      numField("years", "Years in Future", 10, { min: 0.5, max: 100, step: 0.5 }),
    ],
    compute(v) {
      const fv = Math.max(1, n(v.fv, 100000));
      const r = Math.max(0, n(v.rPct, 7.5) / 100);
      const y = Math.max(0.5, n(v.years, 10));
      const pv = fv / Math.pow(1 + r, y);
      return {
        primary: { label: "Present Value Today (PV)", value: fmtUsd(pv, 2) },
        metrics: [{ label: "Total Time-Value Discount", value: fmtUsd(fv - pv, 2) }],
      };
    },
  }),
];
