import { calcDef, numField, n, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "price-to-fcf-ratio-calc",
    hub: "finance",
    title: "Price-to-Free-Cash-Flow (P/FCF) & FCF Yield Calculator",
    description: "Measure stock cheapness using Market Cap / Free Cash Flow and Free Cash Flow Yield %.",
    keywords: ["price to free cash flow", "fcf yield calculator", "value investing"],
    fields: [
      numField("mktCapM", "Market Cap ($M)", 1200, { min: 0.1, max: 1e8 }),
      numField("fcfM", "Annual Free Cash Flow ($M)", 80, { min: 0.1, max: 1e8 }),
    ],
    compute(v) {
      const mc = Math.max(0.1, n(v.mktCapM, 1200));
      const fcf = Math.max(0.1, n(v.fcfM, 80));
      return {
        primary: { label: "P / FCF Multiple", value: `${fmtNum(mc / fcf, 2)}×` },
        metrics: [{ label: "FCF Yield", value: fmtPct((fcf / mc) * 100, 2) }],
      };
    },
  }),
  calcDef({
    slug: "dividend-yield-on-cost-yoc-calc",
    hub: "finance",
    title: "Dividend Yield-on-Cost (YOC) 10-Year Growth Calculator",
    description: "Project future Yield-on-Cost (YOC) on your original stock purchase price given annual dividend growth rate.",
    keywords: ["yield on cost calculator", "dividend growth investing", "dgi"],
    fields: [
      numField("costBasis", "Original Buy Price ($)", 50, { min: 0.1, max: 1e6 }),
      numField("currDiv", "Current Annual Dividend ($/sh)", 1.5, { min: 0.01, max: 1e5, step: 0.1 }),
      numField("divGrowthPct", "Annual Dividend Growth Rate (%)", 8, { min: 0, max: 40, step: 0.5 }),
      numField("years", "Holding Horizon (Years)", 10, { min: 1, max: 40 }),
    ],
    compute(v) {
      const p0 = Math.max(0.1, n(v.costBasis, 50));
      const d0 = Math.max(0.01, n(v.currDiv, 1.5));
      const g = Math.max(0, n(v.divGrowthPct, 8)) / 100;
      const yrs = Math.max(1, n(v.years, 10));
      const futureDiv = d0 * Math.pow(1 + g, yrs);
      return {
        primary: { label: `Projected Year-${yrs} Yield-on-Cost`, value: fmtPct((futureDiv / p0) * 100, 2) },
        metrics: [
          { label: "Starting Yield", value: fmtPct((d0 / p0) * 100, 2) },
          { label: `Projected Annual Dividend/sh`, value: fmtUsd(futureDiv, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "short-sale-profit-borrow-fee-calc",
    hub: "finance",
    title: "Short Sale Profit & Stock Borrow Fee Calculator",
    description: "Calculate net profit, return on margin, and stock borrow interest cost for short-selling equities.",
    keywords: ["short selling calculator", "short profit borrow fee", "stock shorting"],
    fields: [
      numField("shares", "Shares Shorted", 200, { min: 1, max: 1e7 }),
      numField("shortPrice", "Short Entry Price ($)", 80, { min: 0.1, max: 1e6 }),
      numField("coverPrice", "Buy-to-Cover Price ($)", 62, { min: 0.01, max: 1e6 }),
      numField("borrowApr", "Annual Borrow Fee Rate (%)", 4.5, { min: 0, max: 100, step: 0.5 }),
      numField("daysHeld", "Days Position Held", 30, { min: 1, max: 1000 }),
    ],
    compute(v) {
      const sh = Math.max(1, n(v.shares, 200));
      const p1 = Math.max(0.1, n(v.shortPrice, 80)), p2 = Math.max(0.01, n(v.coverPrice, 62));
      const gross = sh * (p1 - p2);
      const borrowCost = sh * p1 * (Math.max(0, n(v.borrowApr, 4.5)) / 100) * (Math.max(1, n(v.daysHeld, 30)) / 365);
      return {
        primary: { label: "Net Short Profit", value: fmtUsd(gross - borrowCost, 2) },
        metrics: [{ label: "Stock Borrow Fee", value: fmtUsd(borrowCost, 2) }],
      };
    },
  }),
  calcDef({
    slug: "commercial-nnn-lease-monthly-cost-calc",
    hub: "finance",
    title: "Commercial Triple-Net (NNN) Lease Monthly Cost Calc",
    description: "Calculate total monthly commercial rent combining Base Rent/sq ft + NNN (Property Tax, Insurance, CAM).",
    keywords: ["nnn lease calculator", "triple net commercial rent", "retail lease"],
    fields: [
      numField("sqFt", "Leased Space (sq ft)", 2500, { min: 100, max: 1e7 }),
      numField("baseRateYr", "Annual Base Rent ($/sq ft/yr)", 28, { min: 1, max: 500 }),
      numField("nnnRateYr", "Annual NNN Charges ($/sq ft/yr)", 9.5, { min: 0, max: 200, step: 0.5 }),
    ],
    compute(v) {
      const sf = Math.max(100, n(v.sqFt, 2500));
      const annual = sf * (Math.max(1, n(v.baseRateYr, 28)) + Math.max(0, n(v.nnnRateYr, 9.5)));
      return {
        primary: { label: "Total Monthly Lease Cost", value: fmtUsd(annual / 12, 0) },
        metrics: [{ label: "Annual All-In Lease", value: fmtUsd(annual, 0) }],
      };
    },
  }),
  calcDef({
    slug: "airbnb-str-occupancy-net-yield-calc",
    hub: "finance",
    title: "Airbnb / Short-Term Rental Net Yield & Occupancy Calc",
    description: "Estimate monthly gross bookings, platform/management fees, and net cash flow for short-term vacation rentals.",
    keywords: ["airbnb calculator", "short term rental yield", "str cashflow"],
    fields: [
      numField("nightlyRate", "Average Daily Rate (ADR $)", 185, { min: 20, max: 10000 }),
      numField("occPct", "Monthly Occupancy Rate (%)", 65, { min: 5, max: 100 }),
      numField("mgmtPct", "Platform + Management Fee (%)", 18, { min: 0, max: 50 }),
      numField("fixedMo", "Monthly Mortgage + Utilities ($)", 2200, { min: 0, max: 1e6 }),
    ],
    compute(v) {
      const grossMo = Math.max(20, n(v.nightlyRate, 185)) * 30 * (Math.min(100, Math.max(5, n(v.occPct, 65))) / 100);
      const afterFees = grossMo * (1 - Math.min(50, Math.max(0, n(v.mgmtPct, 18))) / 100);
      const netMo = afterFees - Math.max(0, n(v.fixedMo, 2200));
      return {
        primary: { label: "Net Monthly Cash Flow", value: fmtUsd(netMo, 0) },
        metrics: [{ label: "Gross Monthly Bookings", value: fmtUsd(grossMo, 0) }],
      };
    },
  }),
  calcDef({
    slug: "startup-4yr-vesting-cliff-shares-calc",
    hub: "finance",
    title: "Startup 4-Year Equity Vesting (1-Year Cliff) Calculator",
    description: "Calculate shares vested at the 1-year cliff (25%) and monthly thereafter over a 48-month vesting schedule.",
    keywords: ["equity vesting calculator", "1 year cliff 4 year vest", "startup stock options"],
    fields: [
      numField("totalShares", "Total Granted Shares / Options", 48000, { min: 100, max: 1e9 }),
      numField("monthsServed", "Months Employed", 18, { min: 0, max: 60 }),
    ],
    compute(v) {
      const tot = Math.max(100, n(v.totalShares, 48000));
      const mos = Math.min(48, Math.max(0, Math.round(n(v.monthsServed, 18))));
      const vested = mos < 12 ? 0 : Math.round((tot * mos) / 48);
      return {
        primary: { label: "Shares Vested to Date", value: `${fmtNum(vested, 0)} shares (${fmtPct((vested / tot) * 100, 1)})` },
        metrics: [{ label: "Monthly Vesting After Cliff", value: `${fmtNum(tot / 48, 0)} shares/mo` }],
      };
    },
  }),
  calcDef({
    slug: "stock-split-cost-basis-adjuster-calc",
    hub: "finance",
    title: "Forward & Reverse Stock Split Share & Cost Basis Calc",
    description: "Calculate post-split share count and adjusted cost basis per share for forward (e.g. 10:1) or reverse splits.",
    keywords: ["stock split calculator", "cost basis split", "reverse split"],
    fields: [
      numField("oldShares", "Pre-Split Shares", 50, { min: 0.001, max: 1e9 }),
      numField("oldBasis", "Pre-Split Cost Basis ($/share)", 450, { min: 0.01, max: 1e7 }),
      numField("newRatio", "New Shares (e.g. 10 for 10:1, 1 for 1:5)", 10, { min: 1, max: 1000 }),
      numField("oldRatio", "For Every Old Shares (e.g. 1 for 10:1, 5 for 1:5)", 1, { min: 1, max: 1000 }),
    ],
    compute(v) {
      const mult = Math.max(1, n(v.newRatio, 10)) / Math.max(1, n(v.oldRatio, 1));
      const newShares = Math.max(0.001, n(v.oldShares, 50)) * mult;
      const newBasis = Math.max(0.01, n(v.oldBasis, 450)) / mult;
      return {
        primary: { label: "Post-Split Shares", value: fmtNum(newShares, 2) },
        metrics: [{ label: "Adjusted Cost Basis / Share", value: fmtUsd(newBasis, 2) }],
      };
    },
  }),
  calcDef({
    slug: "days-cash-on-hand-runway-calc",
    hub: "finance",
    title: "Days Cash on Hand & Startup Cash Runway Calculator",
    description: "Calculate Days Cash on Hand and runway months from unrestricted cash balance and annual operating expenses.",
    keywords: ["days cash on hand calculator", "startup runway", "treasury liquidity"],
    fields: [
      numField("cash", "Unrestricted Cash Balance ($)", 450000, { min: 0, max: 1e12 }),
      numField("annualOpex", "Annual Operating Cash Burn ($)", 900000, { min: 1, max: 1e12 }),
    ],
    compute(v) {
      const c = Math.max(0, n(v.cash, 450000));
      const opex = Math.max(1, n(v.annualOpex, 900000));
      const days = (c / opex) * 365;
      return {
        primary: { label: "Days Cash on Hand", value: `${fmtNum(days, 0)} days` },
        metrics: [{ label: "Cash Runway (Months)", value: `${fmtNum(days / 30.44, 1)} months` }],
      };
    },
  }),
  calcDef({
    slug: "car-5-year-depreciation-resale-calc",
    hub: "finance",
    title: "Vehicle 5-Year Depreciation & Resale Value Estimator",
    description: "Estimate annual car value loss and projected 5-year resale value using compound annual depreciation.",
    keywords: ["car depreciation calculator", "vehicle resale value", "auto tco"],
    fields: [
      numField("msrp", "Purchase Price ($)", 38000, { min: 1000, max: 1e7 }),
      numField("depPctYr", "Annual Depreciation Rate (%, avg 15%)", 15, { min: 2, max: 40 }),
      numField("years", "Ownership Years", 5, { min: 1, max: 20 }),
    ],
    compute(v) {
      const p = Math.max(1000, n(v.msrp, 38000));
      const r = Math.min(40, Math.max(2, n(v.depPctYr, 15))) / 100;
      const y = Math.max(1, n(v.years, 5));
      const resale = p * Math.pow(1 - r, y);
      return {
        primary: { label: `Year-${y} Estimated Resale Value`, value: fmtUsd(resale, 0) },
        metrics: [{ label: "Total Value Lost", value: fmtUsd(p - resale, 0) }],
      };
    },
  }),
];
