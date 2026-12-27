import { calcDef, numField, n, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "ebay-final-value-fee-profit-calc",
    hub: "business",
    title: "eBay Seller Final Value Fee & Net Profit Calculator",
    description: "Calculate eBay final value fee (~13.25% + $0.30) and net profit after item cost and shipping.",
    keywords: ["ebay fee calculator", "ebay profit margin", "online seller fees"],
    fields: [
      numField("salePrice", "Total Sale + Shipping ($)", 55, { min: 0.5, max: 1e6 }),
      numField("cogs", "Item Cost + Shipping Paid ($)", 24, { min: 0, max: 1e6 }),
      numField("feePct", "Category Fee (%)", 13.25, { min: 0, max: 30, step: 0.25 }),
    ],
    compute(v) {
      const p = Math.max(0.5, n(v.salePrice, 55));
      const fee = p * (Math.max(0, n(v.feePct, 13.25)) / 100) + 0.3;
      const net = p - n(v.cogs, 24) - fee;
      return {
        primary: { label: "Net eBay Profit", value: fmtUsd(net, 2) },
        metrics: [
          { label: "eBay Fee", value: fmtUsd(fee, 2) },
          { label: "Net Margin", value: fmtPct((net / p) * 100, 1) },
        ],
      };
    },
  }),
  calcDef({
    slug: "airbnb-str-net-yield-calc",
    hub: "business",
    title: "Airbnb / Short-Term Rental Occupancy & Net Yield Calculator",
    description: "Estimate monthly gross bookings, host fee, cleaning/management cost, and net profit for short-term rentals.",
    keywords: ["airbnb profit calculator", "str occupancy yield", "vacation rental cashflow"],
    fields: [
      numField("nightlyRate", "Average Nightly Rate ($)", 145, { min: 10, max: 50000 }),
      numField("occPct", "Occupancy Rate (%)", 68, { min: 0, max: 100 }),
      numField("fixedMo", "Monthly Mortgage + Utilities ($)", 1900, { min: 0, max: 1e6 }),
      numField("mgmtPct", "Host Fee + Management (%)", 15, { min: 0, max: 50 }),
    ],
    compute(v) {
      const nights = 30 * (Math.min(100, Math.max(0, n(v.occPct, 68))) / 100);
      const gross = nights * Math.max(10, n(v.nightlyRate, 145));
      const net = gross * (1 - Math.max(0, n(v.mgmtPct, 15)) / 100) - Math.max(0, n(v.fixedMo, 1900));
      return {
        primary: { label: "Est. Monthly Net Profit", value: fmtUsd(net, 0) },
        metrics: [
          { label: "Gross Monthly Revenue", value: fmtUsd(gross, 0) },
          { label: "Booked Nights / Month", value: fmtNum(nights, 1) },
        ],
      };
    },
  }),
  calcDef({
    slug: "freemium-infra-cost-per-paid-user-calc",
    hub: "business",
    title: "Freemium SaaS Infrastructure Drag & Conversion Calculator",
    description: "Calculate how free-tier hosting/AI costs affect gross margin per paid subscriber.",
    keywords: ["freemium cost calculator", "saas free tier drag", "conversion economics"],
    fields: [
      numField("freeUsers", "Active Free Users", 20000, { min: 0, max: 1e9 }),
      numField("paidConvPct", "Free-to-Paid Conversion (%)", 3.5, { min: 0.1, max: 100, step: 0.1 }),
      numField("costPerFreeMo", "Infra Cost / Free User / Mo ($)", 0.08, { min: 0, max: 50, step: 0.01 }),
      numField("arpu", "Paid ARPU / Month ($)", 19, { min: 1, max: 10000 }),
    ],
    compute(v) {
      const freeU = Math.max(0, n(v.freeUsers, 20000));
      const paidU = Math.max(1, Math.round(freeU * (Math.max(0.1, n(v.paidConvPct, 3.5)) / 100)));
      const freeCost = freeU * Math.max(0, n(v.costPerFreeMo, 0.08));
      const paidRev = paidU * Math.max(1, n(v.arpu, 19));
      return {
        primary: { label: "Free-Tier Drag per Paid User", value: `${fmtUsd(freeCost / paidU, 2)}/mo` },
        metrics: [
          { label: "Paid Subscribers", value: fmtNum(paidU, 0) },
          { label: "Net Revenue After Free Infra", value: fmtUsd(paidRev - freeCost, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "call-center-shift-fte-shrinkage-calc",
    hub: "business",
    title: "Support / Call Center Shift FTE & Shrinkage Calculator",
    description: "Calculate total scheduled agents required to handle hourly ticket/call volume with occupancy and shrinkage.",
    keywords: ["call center fte calculator", "support staffing shrinkage", "aht erlang"],
    fields: [
      numField("callsPerHr", "Contacts / Hour", 120, { min: 1, max: 100000 }),
      numField("ahtMin", "Average Handle Time (min)", 6, { min: 0.5, max: 120, step: 0.5 }),
      numField("occPct", "Target Occupancy (%)", 80, { min: 20, max: 98 }),
      numField("shrinkPct", "Shrinkage (Breaks/PTO %)", 25, { min: 0, max: 60 }),
    ],
    compute(v) {
      const workHrs = (Math.max(1, n(v.callsPerHr, 120)) * Math.max(0.5, n(v.ahtMin, 6))) / 60;
      const baseAgents = workHrs / (Math.max(0.2, n(v.occPct, 80) / 100));
      const scheduled = Math.ceil(baseAgents / Math.max(0.2, 1 - Math.min(60, Math.max(0, n(v.shrinkPct, 25))) / 100));
      return {
        primary: { label: "Scheduled Agents Required", value: scheduled },
        metrics: [{ label: "Net Productive Workload", value: `${fmtNum(workHrs, 1)} hrs/hr` }],
      };
    },
  }),
  calcDef({
    slug: "pto-accrual-hours-per-paycheck-calc",
    hub: "business",
    title: "Employee PTO Accrual Hours per Pay Period Calculator",
    description: "Calculate vacation/PTO hours accrued per bi-weekly, semi-monthly, or monthly paycheck.",
    keywords: ["pto accrual calculator", "vacation hours per paycheck", "hr leave policy"],
    fields: [
      numField("annualDays", "Annual PTO Days Granted", 18, { min: 1, max: 90 }),
      numField("hoursPerDay", "Workday Hours", 8, { min: 4, max: 12 }),
      numField("payPeriods", "Pay Periods / Year (26=Biweekly, 12=Mo)", 26, { min: 1, max: 52 }),
    ],
    compute(v) {
      const totalHrs = Math.max(1, n(v.annualDays, 18)) * Math.max(4, n(v.hoursPerDay, 8));
      const perPeriod = totalHrs / Math.max(1, n(v.payPeriods, 26));
      return {
        primary: { label: "PTO Accrued / Paycheck", value: `${fmtNum(perPeriod, 2)} hrs` },
        metrics: [{ label: "Total Annual PTO Hours", value: `${fmtNum(totalHrs, 0)} hrs` }],
      };
    },
  }),
  calcDef({
    slug: "bundle-discount-margin-impact-calc",
    hub: "business",
    title: "Product Bundle Discount & Margin Preservation Calculator",
    description: "Verify net profit margin when bundling two SKUs together with a percentage bundle discount.",
    keywords: ["product bundle pricing", "discount margin impact", "ecommerce bundle"],
    fields: [
      numField("priceA", "SKU A Price ($)", 40, { min: 1, max: 1e6 }),
      numField("priceB", "SKU B Price ($)", 30, { min: 1, max: 1e6 }),
      numField("cogsSum", "Combined COGS ($)", 28, { min: 0, max: 1e6 }),
      numField("discPct", "Bundle Discount (%)", 15, { min: 0, max: 80 }),
    ],
    compute(v) {
      const list = Math.max(1, n(v.priceA, 40) + n(v.priceB, 30));
      const bundlePrice = list * (1 - Math.min(80, Math.max(0, n(v.discPct, 15))) / 100);
      const profit = bundlePrice - Math.max(0, n(v.cogsSum, 28));
      return {
        primary: { label: "Bundle Selling Price", value: fmtUsd(bundlePrice, 2) },
        metrics: [
          { label: "Bundle Gross Profit", value: fmtUsd(profit, 2) },
          { label: "Bundle Gross Margin", value: fmtPct((profit / bundlePrice) * 100, 1) },
        ],
      };
    },
  }),
];
