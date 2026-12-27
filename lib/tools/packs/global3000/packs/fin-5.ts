import { calcDef, numField, n, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "real-estate-brrrr-cash-out-refi-calc",
    hub: "finance",
    title: "BRRRR Real Estate Refinance Cash-Out Calculator",
    description: "Calculate cash left in deal and equity pulled out after rehabbing and refinancing at 75% ARV.",
    keywords: ["brrrr calculator", "after repair value arv", "cash out refinance"],
    fields: [
      numField("purchase", "Purchase Price ($)", 180000, { min: 1000, max: 1e8 }),
      numField("rehab", "Rehab + Closing Costs ($)", 45000, { min: 0, max: 1e8 }),
      numField("arv", "After Repair Value ARV ($)", 310000, { min: 1000, max: 1e8 }),
      numField("ltvPct", "Refinance LTV (%)", 75, { min: 30, max: 90 }),
    ],
    compute(v) {
      const allIn = Math.max(1000, n(v.purchase, 180000)) + Math.max(0, n(v.rehab, 45000));
      const newLoan = Math.max(1000, n(v.arv, 310000)) * (Math.min(90, Math.max(30, n(v.ltvPct, 75))) / 100);
      const cashLeft = Math.max(0, allIn - newLoan);
      const cashOut = Math.max(0, newLoan - allIn);
      return {
        primary: { label: cashOut > 0 ? "Tax-Free Cash Pulled Out" : "Cash Left in Deal", value: fmtUsd(cashOut > 0 ? cashOut : cashLeft, 0) },
        metrics: [
          { label: "Total All-In Basis", value: fmtUsd(allIn, 0) },
          { label: "New Refinance Loan", value: fmtUsd(newLoan, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "auto-loan-with-trade-in-tax-calc",
    hub: "finance",
    title: "Auto Loan Payment with Trade-In & Sales Tax Calculator",
    description: "Calculate monthly car loan payment after down payment, trade-in credit, and state sales tax.",
    keywords: ["auto loan trade in calculator", "car payment sales tax", "vehicle financing"],
    fields: [
      numField("price", "Vehicle Price ($)", 32000, { min: 1000, max: 1e7 }),
      numField("tradeIn", "Trade-In Value ($)", 6000, { min: 0, max: 1e7 }),
      numField("down", "Cash Down Payment ($)", 3000, { min: 0, max: 1e7 }),
      numField("taxPct", "Sales Tax (%)", 7.5, { min: 0, max: 25, step: 0.25 }),
      numField("aprPct", "APR (%)", 6.4, { min: 0, max: 35, step: 0.1 }),
      numField("months", "Loan Term (months)", 60, { min: 12, max: 96 }),
    ],
    compute(v) {
      const taxable = Math.max(0, n(v.price, 32000) - n(v.tradeIn, 6000));
      const tax = taxable * (Math.max(0, n(v.taxPct, 7.5)) / 100);
      const loan = Math.max(0, taxable + tax - n(v.down, 3000));
      const r = Math.max(0, n(v.aprPct, 6.4)) / 100 / 12;
      const m = Math.max(12, Math.round(n(v.months, 60)));
      const pmt = r > 0 ? (loan * r * (1 + r) ** m) / ((1 + r) ** m - 1) : loan / m;
      return {
        primary: { label: "Monthly Car Payment", value: fmtUsd(pmt, 2) },
        metrics: [
          { label: "Total Financed Principal", value: fmtUsd(loan, 0) },
          { label: "Total Interest Paid", value: fmtUsd(Math.max(0, pmt * m - loan), 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "car-lease-vs-buy-tco-calc",
    hub: "finance",
    title: "Car Lease vs Buy 3-Year Net Cost Calculator",
    description: "Compare total 3-year cash outflow of leasing a vehicle vs buying and reselling at residual value.",
    keywords: ["lease vs buy car", "auto lease residual", "vehicle tco"],
    fields: [
      numField("msrp", "Vehicle Price ($)", 36000, { min: 1000, max: 1e7 }),
      numField("leaseMonthly", "Monthly Lease Payment ($)", 430, { min: 0, max: 20000 }),
      numField("leaseDown", "Lease Due at Signing ($)", 2500, { min: 0, max: 100000 }),
      numField("buyMonthly", "Buy Loan Payment ($)", 680, { min: 0, max: 20000 }),
      numField("resaleVal3Yr", "Est. 3-Yr Resale Equity ($)", 12500, { min: 0, max: 1e7 }),
    ],
    compute(v) {
      const leaseCost = n(v.leaseDown, 2500) + n(v.leaseMonthly, 430) * 36;
      const buyNet = n(v.buyMonthly, 680) * 36 - n(v.resaleVal3Yr, 12500);
      return {
        primary: { label: buyNet <= leaseCost ? "Buying Saves (3-Yr Net)" : "Leasing Saves (3-Yr Net)", value: fmtUsd(Math.abs(leaseCost - buyNet), 0) },
        metrics: [
          { label: "3-Yr Lease Total Outflow", value: fmtUsd(leaseCost, 0) },
          { label: "3-Yr Buy Net Cost (after equity)", value: fmtUsd(buyNet, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "short-sell-margin-squeeze-calc",
    hub: "finance",
    title: "Short Sale Margin Call Trigger Price Calculator",
    description: "Calculate the upside price move that triggers a maintenance margin call on a short stock position.",
    keywords: ["short squeeze margin call", "short position risk", "maintenance margin"],
    fields: [
      numField("shortPrice", "Short Entry Price ($)", 100, { min: 0.01, max: 1e7 }),
      numField("initPct", "Initial Margin Posted (%)", 50, { min: 10, max: 200 }),
      numField("maintPct", "Maintenance Margin (%)", 30, { min: 5, max: 100 }),
    ],
    compute(v) {
      const p0 = Math.max(0.01, n(v.shortPrice, 100));
      const init = Math.max(0.1, n(v.initPct, 50) / 100);
      const maint = Math.max(0.05, n(v.maintPct, 30) / 100);
      const trigger = (p0 * (1 + init)) / (1 + maint);
      return {
        primary: { label: "Short Margin Call Price", value: fmtUsd(trigger, 2) },
        metrics: [{ label: "Max Upside Buffer", value: fmtPct(((trigger - p0) / p0) * 100, 2) }],
      };
    },
  }),
  calcDef({
    slug: "savings-rate-to-retirement-years-calc",
    hub: "finance",
    title: "Savings Rate % to Years Until Retirement Calculator",
    description: "Estimate years from zero net worth to retirement solely from your net savings rate % and real return.",
    keywords: ["savings rate retirement years", "mr money mustache math", "fire savings rate"],
    fields: [
      numField("savePct", "Net Savings Rate (% of income)", 35, { min: 1, max: 95 }),
      numField("realReturnPct", "Real Return After Inflation (%)", 5, { min: 0.5, max: 15, step: 0.25 }),
    ],
    compute(v) {
      const s = Math.min(0.95, Math.max(0.01, n(v.savePct, 35) / 100));
      const r = Math.max(0.005, n(v.realReturnPct, 5) / 100);
      const target = 25 * (1 - s); // 4% rule on annual spend = (1 - s)
      const yrs = Math.log(1 + (target * r) / s) / Math.log(1 + r);
      return {
        primary: { label: "Estimated Years to Retire", value: `${fmtNum(yrs, 1)} years` },
        metrics: [{ label: "Target Multiple of Income", value: `${fmtNum(target, 1)}×` }],
      };
    },
  }),
  calcDef({
    slug: "stock-split-adjusted-cost-basis-calc",
    hub: "finance",
    title: "Stock Split Adjusted Shares & Cost Basis Calculator",
    description: "Calculate new share count and adjusted per-share cost basis after forward or reverse stock splits.",
    keywords: ["stock split calculator", "adjusted cost basis", "reverse split"],
    fields: [
      numField("shares", "Pre-Split Shares", 120, { min: 0, max: 1e9 }),
      numField("costPerShare", "Pre-Split Cost / Share ($)", 450, { min: 0.01, max: 1e7 }),
      numField("newRatio", "New Shares (e.g. 10 in 10:1)", 10, { min: 1, max: 1000 }),
      numField("oldRatio", "Old Shares (e.g. 1 in 10:1)", 1, { min: 1, max: 1000 }),
    ],
    compute(v) {
      const mult = Math.max(1, n(v.newRatio, 10)) / Math.max(1, n(v.oldRatio, 1));
      const newShares = Math.max(0, n(v.shares, 120)) * mult;
      const newBasis = Math.max(0.01, n(v.costPerShare, 450)) / mult;
      return {
        primary: { label: "Post-Split Shares", value: fmtNum(newShares, 2) },
        metrics: [
          { label: "Adjusted Cost Basis / Share", value: fmtUsd(newBasis, 4) },
          { label: "Total Cost Basis (Unchanged)", value: fmtUsd(newShares * newBasis, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "charitable-donor-tax-deduction-calc",
    hub: "finance",
    title: "Charitable Donation After-Tax Net Cost Calculator",
    description: "Estimate net out-of-pocket cost of a tax-deductible charitable gift based on your marginal tax bracket.",
    keywords: ["charitable donation tax savings", "after tax gift cost", "philanthropy tax"],
    fields: [
      numField("gift", "Donation Amount ($)", 5000, { min: 0, max: 1e9 }),
      numField("taxPct", "Marginal Income Tax Rate (%)", 24, { min: 0, max: 60 }),
    ],
    compute(v) {
      const g = Math.max(0, n(v.gift, 5000));
      const saved = g * (Math.min(60, Math.max(0, n(v.taxPct, 24))) / 100);
      return {
        primary: { label: "Net After-Tax Cost of Gift", value: fmtUsd(g - saved, 0) },
        metrics: [{ label: "Estimated Tax Reduction", value: fmtUsd(saved, 0) }],
      };
    },
  }),
  calcDef({
    slug: "perpetuity-valuation-present-value-calc",
    hub: "finance",
    title: "Growing Perpetuity (C / (r − g)) Present Value Calculator",
    description: "Value an infinite stream of growing cash flows or preferred dividends using PV = C₁ / (r − g).",
    keywords: ["perpetuity calculator", "growing perpetuity pv", "preferred stock valuation"],
    fields: [
      numField("cash1", "Next Period Cash Flow C₁ ($)", 5000, { min: 0, max: 1e9 }),
      numField("rPct", "Discount Rate r (%)", 8, { min: 0.5, max: 50, step: 0.1 }),
      numField("gPct", "Annual Growth Rate g (%)", 2, { min: 0, max: 20, step: 0.1 }),
    ],
    compute(v) {
      const r = Math.max(0.5, n(v.rPct, 8)) / 100;
      const g = Math.min(r - 0.002, Math.max(0, n(v.gPct, 2) / 100));
      const pv = Math.max(0, n(v.cash1, 5000)) / (r - g);
      return { primary: { label: "Perpetuity Present Value", value: fmtUsd(pv, 0) }, metrics: [] };
    },
  }),
];
