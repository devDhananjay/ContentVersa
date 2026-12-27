import { calcDef, numField, n, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

interface CountryVat {
  slug: string;
  country: string;
  taxName: string;
  ratePct: number;
  currency: string;
}

const COUNTRY_VATS: CountryVat[] = [
  { slug: "spain-iva-21-vat-calculator", country: "Spain", taxName: "IVA (21%)", ratePct: 21, currency: "€" },
  { slug: "netherlands-btw-21-vat-calculator", country: "Netherlands", taxName: "BTW (21%)", ratePct: 21, currency: "€" },
  { slug: "sweden-moms-25-vat-calculator", country: "Sweden", taxName: "Moms (25%)", ratePct: 25, currency: "kr" },
  { slug: "norway-mva-25-vat-calculator", country: "Norway", taxName: "MVA (25%)", ratePct: 25, currency: "kr" },
  { slug: "switzerland-mwst-8-1-vat-calculator", country: "Switzerland", taxName: "MWST / TVA (8.1%)", ratePct: 8.1, currency: "CHF " },
  { slug: "poland-vat-23-calculator", country: "Poland", taxName: "PTU / VAT (23%)", ratePct: 23, currency: "zł" },
  { slug: "ireland-vat-23-calculator", country: "Ireland", taxName: "VAT (23%)", ratePct: 23, currency: "€" },
  { slug: "new-zealand-gst-15-calculator", country: "New Zealand", taxName: "GST (15%)", ratePct: 15, currency: "NZ$" },
  { slug: "malaysia-sst-8-service-tax-calculator", country: "Malaysia", taxName: "SST Service Tax (8%)", ratePct: 8, currency: "RM" },
  { slug: "indonesia-ppn-11-vat-calculator", country: "Indonesia", taxName: "PPN (11%)", ratePct: 11, currency: "Rp" },
  { slug: "thailand-vat-7-calculator", country: "Thailand", taxName: "VAT (7%)", ratePct: 7, currency: "฿" },
  { slug: "philippines-vat-12-calculator", country: "Philippines", taxName: "VAT (12%)", ratePct: 12, currency: "₱" },
  { slug: "vietnam-vat-10-calculator", country: "Vietnam", taxName: "VAT (10%)", ratePct: 10, currency: "₫" },
  { slug: "south-korea-vat-10-calculator", country: "South Korea", taxName: "VAT (10%)", ratePct: 10, currency: "₩" },
  { slug: "japan-consumption-tax-10-calculator", country: "Japan", taxName: "Consumption Tax (10%)", ratePct: 10, currency: "¥" },
  { slug: "mexico-iva-16-vat-calculator", country: "Mexico", taxName: "IVA (16%)", ratePct: 16, currency: "MX$" },
  { slug: "italy-iva-22-vat-calculator", country: "Italy", taxName: "IVA (22%)", ratePct: 22, currency: "€" },
  { slug: "france-tva-20-vat-calculator", country: "France", taxName: "TVA (20%)", ratePct: 20, currency: "€" },
];

const vatTools: CalcToolDef[] = COUNTRY_VATS.map((c) =>
  calcDef({
    slug: c.slug,
    hub: "finance",
    title: `${c.country} ${c.taxName} Inclusive & Exclusive Calculator`,
    description: `Add or extract ${c.country}'s standard ${c.taxName} from any net or gross invoice amount.`,
    keywords: [`${c.country.toLowerCase()} vat calculator`, c.taxName.toLowerCase(), "tax invoice"],
    fields: [numField("amount", `Amount (${c.currency.trim()})`, 1000, { min: 0.01, max: 1e12 })],
    compute(v) {
      const amt = Math.max(0.01, n(v.amount, 1000));
      const r = c.ratePct / 100;
      const netFromGross = amt / (1 + r);
      const taxInGross = amt - netFromGross;
      const grossFromNet = amt * (1 + r);
      return {
        primary: { label: `Gross Total (+${c.ratePct}% added)`, value: `${c.currency}${fmtNum(grossFromNet, 2)}` },
        metrics: [
          { label: `Net Excl. Tax (if ${c.currency.trim()} amt was gross)`, value: `${c.currency}${fmtNum(netFromGross, 2)}` },
          { label: "Embedded Tax Component", value: `${c.currency}${fmtNum(taxInGross, 2)}` },
        ],
      };
    },
  })
);

export const calc: CalcToolDef[] = [
  ...vatTools,
  calcDef({
    slug: "jensens-alpha-capm-outperformance-calc",
    hub: "finance",
    title: "Jensen's Alpha (CAPM Outperformance) Calculator",
    description: "Calculate active fund manager Alpha = R_p − [R_f + β·(R_m − R_f)].",
    keywords: ["jensens alpha calculator", "capm alpha", "fund performance"],
    fields: [
      numField("rp", "Portfolio Return (%)", 14.5, { min: -50, max: 200, step: 0.5 }),
      numField("rm", "Benchmark Market Return (%)", 10.0, { min: -50, max: 200, step: 0.5 }),
      numField("rf", "Risk-Free Rate (%)", 4.2, { min: 0, max: 20, step: 0.1 }),
      numField("beta", "Portfolio Beta (β)", 1.1, { min: -2, max: 5, step: 0.05 }),
    ],
    compute(v) {
      const rf = n(v.rf, 4.2);
      const expected = rf + n(v.beta, 1.1) * (n(v.rm, 10) - rf);
      const alpha = n(v.rp, 14.5) - expected;
      return {
        primary: { label: "Jensen's Alpha (α)", value: fmtPct(alpha, 2) },
        metrics: [{ label: "CAPM Expected Return", value: fmtPct(expected, 2) }],
      };
    },
  }),
  calcDef({
    slug: "drawdown-recovery-gain-needed-calc",
    hub: "finance",
    title: "Stock Drawdown Recovery % Gain Needed Calculator",
    description: "Calculate the exact percentage gain required to break even after a portfolio drawdown (e.g., -50% needs +100%).",
    keywords: ["drawdown recovery calculator", "loss recovery percent", "trading risk"],
    fields: [numField("lossPct", "Portfolio Drawdown / Loss (%)", 35, { min: 1, max: 99 })],
    compute(v) {
      const l = Math.min(99, Math.max(1, n(v.lossPct, 35))) / 100;
      const gainNeeded = (1 / (1 - l) - 1) * 100;
      return {
        primary: { label: "Gain Required to Break Even", value: fmtPct(gainNeeded, 2) },
        metrics: [{ label: "Remaining Capital", value: fmtPct((1 - l) * 100, 1) }],
      };
    },
  }),
  calcDef({
    slug: "sustainable-growth-rate-sgr-calc",
    hub: "finance",
    title: "Sustainable Growth Rate (SGR = ROE × Retention) Calc",
    description: "Calculate maximum corporate growth rate achievable without issuing new equity or increasing financial leverage.",
    keywords: ["sustainable growth rate", "sgr roe retention", "corporate finance"],
    fields: [
      numField("roePct", "Return on Equity ROE (%)", 18, { min: 0, max: 100 }),
      numField("payoutPct", "Dividend Payout Ratio (%)", 30, { min: 0, max: 100 }),
    ],
    compute(v) {
      const roe = Math.max(0, n(v.roePct, 18));
      const ret = 1 - Math.min(100, Math.max(0, n(v.payoutPct, 30))) / 100;
      return {
        primary: { label: "Sustainable Growth Rate (SGR)", value: fmtPct(roe * ret, 2) },
        metrics: [{ label: "Earnings Retention Ratio", value: fmtPct(ret * 100, 1) }],
      };
    },
  }),
  calcDef({
    slug: "auto-lease-money-factor-to-apr-calc",
    hub: "finance",
    title: "Car Lease Money Factor to APR (%) Converter",
    description: "Convert dealership lease Money Factor (e.g. 0.0025) into equivalent annual interest rate (APR = MF × 2,400).",
    keywords: ["money factor to apr", "car lease interest rate", "auto lease"],
    fields: [numField("mf", "Lease Money Factor (e.g. 0.0025)", 0.0025, { min: 0.0001, max: 0.02, step: 0.0001 })],
    compute(v) {
      const mf = Math.max(0.0001, n(v.mf, 0.0025));
      return {
        primary: { label: "Equivalent Lease APR", value: fmtPct(mf * 2400, 2) },
        metrics: [{ label: "Monthly Finance Charge Factor", value: fmtNum(mf, 5) }],
      };
    },
  }),
  calcDef({
    slug: "house-affordability-28-rule-calc",
    hub: "finance",
    title: "Home Affordability (28% Rule) Max Mortgage Calculator",
    description: "Estimate maximum monthly housing budget and purchase price using the conservative 28% gross income rule.",
    keywords: ["home affordability calculator", "28 percent rule", "how much house can i afford"],
    fields: [
      numField("annualGross", "Household Gross Annual Income ($)", 120000, { min: 10000, max: 1e8 }),
      numField("ratePct", "30-Yr Mortgage Rate (%)", 6.5, { min: 1, max: 18, step: 0.125 }),
      numField("downPct", "Down Payment (%)", 20, { min: 3, max: 80 }),
    ],
    compute(v) {
      const maxHousingMo = (Math.max(10000, n(v.annualGross, 120000)) / 12) * 0.28;
      const piBudget = maxHousingMo * 0.8; // ~20% for taxes/ins
      const rMo = Math.max(0.001, n(v.ratePct, 6.5)) / 100 / 12;
      const maxLoan = (piBudget * (Math.pow(1 + rMo, 360) - 1)) / (rMo * Math.pow(1 + rMo, 360));
      const maxPrice = maxLoan / (1 - Math.min(80, Math.max(3, n(v.downPct, 20))) / 100);
      return {
        primary: { label: "Estimated Max Home Price", value: fmtUsd(maxPrice, 0) },
        metrics: [
          { label: "Max 28% Monthly PITI", value: fmtUsd(maxHousingMo, 0) },
          { label: "Max Loan Principal", value: fmtUsd(maxLoan, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "hourly-to-annual-salary-2080-calc",
    hub: "finance",
    title: "Hourly Wage to Annual Salary (2,080 Hrs) & Biweekly Calc",
    description: "Convert hourly pay into annual, monthly, biweekly, and weekly gross income based on custom weekly hours.",
    keywords: ["hourly to salary calculator", "2080 hours", "biweekly paycheck"],
    fields: [
      numField("hourly", "Hourly Wage ($)", 35, { min: 1, max: 10000, step: 0.5 }),
      numField("hrsWk", "Hours per Week", 40, { min: 1, max: 100 }),
      numField("wksYr", "Paid Weeks per Year", 52, { min: 1, max: 52 }),
    ],
    compute(v) {
      const annual = Math.max(1, n(v.hourly, 35)) * Math.max(1, n(v.hrsWk, 40)) * Math.max(1, n(v.wksYr, 52));
      return {
        primary: { label: "Annual Gross Salary", value: fmtUsd(annual, 0) },
        metrics: [
          { label: "Monthly Gross", value: fmtUsd(annual / 12, 0) },
          { label: "Biweekly Paycheck", value: fmtUsd(annual / 26, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "overtime-1-5x-double-time-pay-calc",
    hub: "finance",
    title: "Weekly Overtime (1.5×) & Double-Time (2×) Pay Calc",
    description: "Calculate gross weekly paycheck combining regular hours, 1.5× overtime hours, and 2× double-time hours.",
    keywords: ["overtime pay calculator", "1.5x overtime", "double time wage"],
    fields: [
      numField("rate", "Regular Hourly Rate ($)", 28, { min: 1, max: 1000 }),
      numField("regHrs", "Regular Hours (up to 40)", 40, { min: 0, max: 60 }),
      numField("otHrs", "Overtime Hours (1.5×)", 8, { min: 0, max: 80 }),
      numField("dtHrs", "Double-Time Hours (2×)", 2, { min: 0, max: 60 }),
    ],
    compute(v) {
      const r = Math.max(1, n(v.rate, 28));
      const reg = Math.max(0, n(v.regHrs, 40)) * r;
      const ot = Math.max(0, n(v.otHrs, 8)) * r * 1.5;
      const dt = Math.max(0, n(v.dtHrs, 2)) * r * 2;
      return {
        primary: { label: "Total Weekly Gross Pay", value: fmtUsd(reg + ot + dt, 2) },
        metrics: [{ label: "Overtime + Double-Time Bonus", value: fmtUsd(ot + dt, 2) }],
      };
    },
  }),
];
