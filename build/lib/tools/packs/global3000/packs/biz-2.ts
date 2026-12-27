import { calcDef, numField, n, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "retail-markup-vs-gross-margin-calc",
    hub: "business",
    title: "Retail Markup % vs Gross Margin % Calculator",
    description: "Convert between cost-based markup percentage and revenue-based gross profit margin.",
    keywords: ["markup vs margin calculator", "retail pricing", "gross profit margin"],
    fields: [
      numField("cost", "Unit Cost ($)", 40, { min: 0.01, max: 1e8 }),
      numField("price", "Selling Price ($)", 65, { min: 0.01, max: 1e8 }),
    ],
    compute(v) {
      const c = Math.max(0.01, n(v.cost, 40)), p = Math.max(0.01, n(v.price, 65));
      const profit = p - c;
      return {
        primary: { label: "Gross Margin %", value: fmtPct((profit / p) * 100, 2) },
        metrics: [
          { label: "Cost Markup %", value: fmtPct((profit / c) * 100, 2) },
          { label: "Unit Profit", value: fmtUsd(profit, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "shopify-stripe-processing-fee-calc",
    hub: "business",
    title: "Shopify / Stripe Payment Processing Fee & Net Payout Calculator",
    description: "Calculate card processing fee (e.g. 2.9% + $0.30) and net merchant payout per order.",
    keywords: ["stripe fee calculator", "shopify payment fee", "merchant net payout"],
    fields: [
      numField("orderAmt", "Order Total ($)", 79, { min: 0.5, max: 1e7 }),
      numField("pctFee", "Card Fee (%)", 2.9, { min: 0, max: 15, step: 0.1 }),
      numField("fixedFee", "Fixed Fee ($)", 0.3, { min: 0, max: 50, step: 0.05 }),
    ],
    compute(v) {
      const amt = Math.max(0.5, n(v.orderAmt, 79));
      const fee = amt * (Math.max(0, n(v.pctFee, 2.9)) / 100) + Math.max(0, n(v.fixedFee, 0.3));
      return {
        primary: { label: "Net Merchant Payout", value: fmtUsd(Math.max(0, amt - fee), 2) },
        metrics: [
          { label: "Processing Fee", value: fmtUsd(fee, 2) },
          { label: "Effective Fee %", value: fmtPct((fee / amt) * 100, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "etsy-seller-fees-profit-calc",
    hub: "business",
    title: "Etsy Seller Listing, Transaction & Payment Fee Calculator",
    description: "Calculate Etsy $0.20 listing fee, 6.5% transaction fee, payment processing fee, and net profit.",
    keywords: ["etsy fee calculator", "etsy profit margin", "handmade seller pricing"],
    fields: [
      numField("price", "Item + Shipping Charged ($)", 45, { min: 0.5, max: 100000 }),
      numField("cogs", "Material + Shipping Cost ($)", 16, { min: 0, max: 100000 }),
    ],
    compute(v) {
      const p = Math.max(0.5, n(v.price, 45));
      const fees = 0.2 + p * 0.065 + (p * 0.03 + 0.25);
      const profit = p - n(v.cogs, 16) - fees;
      return {
        primary: { label: "Net Etsy Profit", value: fmtUsd(profit, 2) },
        metrics: [
          { label: "Total Etsy Fees", value: fmtUsd(fees, 2) },
          { label: "Net Margin", value: fmtPct((profit / p) * 100, 1) },
        ],
      };
    },
  }),
  calcDef({
    slug: "hr-employee-fully-burdened-cost-calc",
    hub: "business",
    title: "Fully Burdened Employee Cost Multiplier Calculator",
    description: "Calculate total employer cost (salary + payroll taxes + benefits + overhead) and true hourly rate.",
    keywords: ["fully burdened employee cost", "hr payroll multiplier", "employer cost"],
    fields: [
      numField("baseSalary", "Annual Base Salary ($)", 80000, { min: 1000, max: 1e7 }),
      numField("burdenPct", "Taxes, Benefits & Overhead (%)", 28, { min: 0, max: 150 }),
      numField("billableHrs", "Productive Hours / Year", 1880, { min: 100, max: 4000 }),
    ],
    compute(v) {
      const total = Math.max(1000, n(v.baseSalary, 80000)) * (1 + Math.max(0, n(v.burdenPct, 28)) / 100);
      const hr = total / Math.max(100, n(v.billableHrs, 1880));
      return {
        primary: { label: "Annual Burdened Cost", value: fmtUsd(total, 0) },
        metrics: [
          { label: "Monthly Employer Cost", value: fmtUsd(total / 12, 0) },
          { label: "True Hourly Cost", value: fmtUsd(hr, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "hr-annual-attrition-turnover-rate-calc",
    hub: "business",
    title: "Employee Turnover & Retention Rate Calculator",
    description: "Measure annual employee attrition rate and average headcount from hires, exits, and period headcount.",
    keywords: ["employee turnover rate", "hr attrition calculator", "retention metrics"],
    fields: [
      numField("startHead", "Starting Headcount", 120, { min: 1, max: 1e7 }),
      numField("endHead", "Ending Headcount", 136, { min: 1, max: 1e7 }),
      numField("exits", "Employee Separations (Period)", 16, { min: 0, max: 1e7 }),
    ],
    compute(v) {
      const avg = (Math.max(1, n(v.startHead, 120)) + Math.max(1, n(v.endHead, 136))) / 2;
      const rate = (Math.max(0, n(v.exits, 16)) / avg) * 100;
      return {
        primary: { label: "Attrition / Turnover Rate", value: fmtPct(rate, 2) },
        metrics: [
          { label: "Retention Rate", value: fmtPct(Math.max(0, 100 - rate), 2) },
          { label: "Average Headcount", value: fmtNum(avg, 1) },
        ],
      };
    },
  }),
  calcDef({
    slug: "agency-billable-utilization-rate-calc",
    hub: "business",
    title: "Consulting & Agency Billable Utilization Calculator",
    description: "Calculate team billable utilization %, revenue per consultant, and target hourly billing rate.",
    keywords: ["billable utilization calculator", "agency hourly rate", "consulting margin"],
    fields: [
      numField("billableHrs", "Billable Hours / Month", 128, { min: 0, max: 400 }),
      numField("totalHrs", "Total Work Hours / Month", 168, { min: 1, max: 400 }),
      numField("hourlyRate", "Blended Hourly Rate ($)", 125, { min: 1, max: 5000 }),
    ],
    compute(v) {
      const util = (Math.max(0, n(v.billableHrs, 128)) / Math.max(1, n(v.totalHrs, 168))) * 100;
      const rev = Math.max(0, n(v.billableHrs, 128)) * Math.max(1, n(v.hourlyRate, 125));
      return {
        primary: { label: "Billable Utilization", value: fmtPct(util, 1) },
        metrics: [
          { label: "Monthly Revenue / Consultant", value: fmtUsd(rev, 0) },
          { label: "Annualized Revenue", value: fmtUsd(rev * 12, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "restaurant-food-cost-prime-margin-calc",
    hub: "business",
    title: "Restaurant Food Cost % & Prime Cost Calculator",
    description: "Compute restaurant Food Cost %, Labor Cost %, and Prime Cost % against total F&B sales.",
    keywords: ["restaurant food cost calculator", "prime cost percentage", "menu pricing"],
    fields: [
      numField("sales", "Total F&B Sales ($)", 65000, { min: 1, max: 1e9 }),
      numField("cogs", "Food & Beverage COGS ($)", 19500, { min: 0, max: 1e9 }),
      numField("labor", "Total Kitchen + FOH Labor ($)", 20800, { min: 0, max: 1e9 }),
    ],
    compute(v) {
      const s = Math.max(1, n(v.sales, 65000));
      const fc = (Math.max(0, n(v.cogs, 19500)) / s) * 100;
      const lc = (Math.max(0, n(v.labor, 20800)) / s) * 100;
      return {
        primary: { label: "Prime Cost % (Food + Labor)", value: fmtPct(fc + lc, 1) },
        metrics: [
          { label: "Food Cost % (target 28–32%)", value: fmtPct(fc, 1) },
          { label: "Labor Cost %", value: fmtPct(lc, 1) },
        ],
      };
    },
  }),
  calcDef({
    slug: "working-capital-cash-conversion-cycle-calc",
    hub: "business",
    title: "Cash Conversion Cycle (CCC = DIO + DSO − DPO) Calculator",
    description: "Measure working capital efficiency in days from Inventory (DIO), Receivables (DSO), and Payables (DPO).",
    keywords: ["cash conversion cycle", "working capital days", "dio dso dpo"],
    fields: [
      numField("dio", "Days Inventory Outstanding (DIO)", 45, { min: 0, max: 365 }),
      numField("dso", "Days Sales Outstanding (DSO)", 32, { min: 0, max: 365 }),
      numField("dpo", "Days Payable Outstanding (DPO)", 38, { min: 0, max: 365 }),
    ],
    compute(v) {
      const ccc = n(v.dio, 45) + n(v.dso, 32) - n(v.dpo, 38);
      return {
        primary: { label: "Cash Conversion Cycle", value: `${fmtNum(ccc, 1)} days` },
        metrics: [{ label: "Working Capital Signal", value: ccc <= 0 ? "Negative CCC (Cash-generative)" : `${fmtNum(ccc, 1)} days funded` }],
      };
    },
  }),
];
