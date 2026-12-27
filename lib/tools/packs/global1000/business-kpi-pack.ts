import type { CalcToolDef } from "../../verse-types";
import { calcDef, clamp, fmtNum, fmtPct, fmtUsd, n, numField } from "./helpers";

export const global1000BusinessKpiPack: CalcToolDef[] = [
  calcDef({
    slug: "ecommerce-cart-abandonment-recovery",
    hub: "business",
    title: "Cart Abandonment Rate & Recovery Revenue Calculator",
    description: "Calculate shopping cart abandonment % and recoverable monthly revenue from automated checkout email/WhatsApp flows.",
    keywords: ["cart abandonment rate", "checkout recovery", "ecommerce kpi"],
    fields: [
      numField("cartsStarted", "Monthly Checkouts Started", 2000, { min: 1, step: 100 }),
      numField("ordersCompleted", "Completed Orders", 620, { min: 0, step: 50 }),
      numField("aov", "Average Order Value ($)", 75, { min: 1, step: 5 }),
      numField("recoveryPct", "Recovery Flow Capture (%)", 12, { min: 0, max: 50, step: 2 }),
    ],
    compute: (v) => {
      const started = Math.max(1, n(v.cartsStarted, 2000));
      const abandoned = Math.max(0, started - Math.max(0, n(v.ordersCompleted, 620)));
      const rate = (abandoned / started) * 100;
      const recoveredRev = abandoned * (clamp(n(v.recoveryPct, 12), 0, 50) / 100) * Math.max(1, n(v.aov, 75));
      return { primary: { label: "Cart Abandonment Rate", value: fmtPct(rate, 1), hint: `Recoverable revenue: ${fmtUsd(recoveredRev, 0)}/mo` } };
    },
  }),
  calcDef({
    slug: "email-ctor-click-to-open-rate",
    hub: "business",
    title: "Email CTOR (Click-to-Open Rate) & Deliverability Calc",
    description: "Measure email content relevance using CTOR = (Unique Clicks ÷ Unique Opens) × 100 and delivery rate.",
    keywords: ["email ctor", "click to open rate", "email marketing kpi"],
    fields: [
      numField("sent", "Emails Sent", 10000, { min: 1, step: 500 }),
      numField("opens", "Unique Opens", 2800, { min: 0, step: 100 }),
      numField("clicks", "Unique Clicks", 350, { min: 0, step: 25 }),
    ],
    compute: (v) => {
      const opens = Math.max(1, n(v.opens, 2800));
      const ctor = (Math.max(0, n(v.clicks, 350)) / opens) * 100;
      const openRate = (opens / Math.max(1, n(v.sent, 10000))) * 100;
      return { primary: { label: "Click-to-Open Rate (CTOR)", value: fmtPct(ctor, 2), hint: `Open Rate: ${fmtPct(openRate, 1)}` } };
    },
  }),
  calcDef({
    slug: "marketplace-gmv-to-nmv-take-rate",
    hub: "business",
    title: "Marketplace GMV, Take Rate & Net Revenue Calculator",
    description: "Convert Gross Merchandise Value (GMV) into Net Merchandise Value (after returns/cancels) and platform net revenue.",
    keywords: ["gmv take rate", "marketplace net revenue", "nmv calculator"],
    fields: [
      numField("gmv", "Monthly GMV ($)", 500000, { min: 100, step: 10000 }),
      numField("returnCancelPct", "Returns & Cancellations (%)", 8, { min: 0, max: 50, step: 1 }),
      numField("takeRatePct", "Platform Take Rate (%)", 14, { min: 0.5, max: 50, step: 0.5 }),
    ],
    compute: (v) => {
      const nmv = Math.max(100, n(v.gmv, 500000)) * (1 - clamp(n(v.returnCancelPct, 8), 0, 50) / 100);
      const rev = nmv * (clamp(n(v.takeRatePct, 14), 0.5, 50) / 100);
      return { primary: { label: "Platform Net Revenue", value: fmtUsd(rev, 0), hint: `Net Merchandise Value (NMV): ${fmtUsd(nmv, 0)}` } };
    },
  }),
  calcDef({
    slug: "repeat-purchase-rate-aov-clv",
    hub: "business",
    title: "D2C Repeat Purchase Rate & 1-Year Customer Value",
    description: "Calculate repeat customer rate and 12-month gross revenue per customer from order frequency and AOV.",
    keywords: ["repeat purchase rate", "d2c retention", "customer lifetime"],
    fields: [
      numField("totalCustomers", "Total Customers", 5000, { min: 1, step: 100 }),
      numField("repeatCustomers", "Customers with ≥2 Orders", 1600, { min: 0, step: 50 }),
      numField("aov", "Average Order Value ($)", 65, { min: 1, step: 5 }),
      numField("avgOrdersYr", "Avg Annual Orders / Customer", 2.1, { min: 1, max: 24, step: 0.1 }),
    ],
    compute: (v) => {
      const rpr = (Math.max(0, n(v.repeatCustomers, 1600)) / Math.max(1, n(v.totalCustomers, 5000))) * 100;
      const annualVal = Math.max(1, n(v.aov, 65)) * Math.max(1, n(v.avgOrdersYr, 2.1));
      return { primary: { label: "Repeat Purchase Rate", value: fmtPct(rpr, 1), hint: `1-Yr Revenue / Customer: ${fmtUsd(annualVal, 2)}` } };
    },
  }),
  calcDef({
    slug: "warehouse-pick-pack-ship-unit-cost",
    hub: "business",
    title: "3PL Warehouse Pick, Pack & Ship Cost per Order",
    description: "Calculate total fulfillment cost per e-commerce order including base pick fee, extra items, box/tape, and shipping.",
    keywords: ["3pl fulfillment cost", "pick pack ship", "order fulfillment"],
    fields: [
      numField("pickBase", "Base Pick & Pack Fee ($)", 2.5, { min: 0, step: 0.25 }),
      numField("extraItems", "Additional Units per Order", 2, { min: 0, max: 50, step: 1 }),
      numField("perExtraUnit", "Extra Unit Pick Fee ($)", 0.5, { min: 0, step: 0.1 }),
      numField("boxAndShip", "Packaging + Carrier Postage ($)", 6.8, { min: 0, step: 0.5 }),
    ],
    compute: (v) => {
      const cost = Math.max(0, n(v.pickBase, 2.5)) + Math.max(0, n(v.extraItems, 2)) * Math.max(0, n(v.perExtraUnit, 0.5)) + Math.max(0, n(v.boxAndShip, 6.8));
      return { primary: { label: "Total Fulfillment Cost / Order", value: fmtUsd(cost, 2) } };
    },
  }),
  calcDef({
    slug: "stockout-lost-revenue-estimator",
    hub: "business",
    title: "SKU Stockout Lost Sales & Margin Impact Calculator",
    description: "Quantify lost gross revenue and profit when a top-selling SKU goes out of stock for N days.",
    keywords: ["stockout cost", "out of stock lost sales", "inventory planning"],
    fields: [
      numField("dailyUnits", "Avg Daily Unit Sales", 35, { min: 1, step: 5 }),
      numField("outDays", "Days Out of Stock", 9, { min: 1, step: 1 }),
      numField("unitPrice", "Selling Price ($)", 45, { min: 1, step: 5 }),
      numField("marginPct", "Gross Margin (%)", 55, { min: 1, max: 95, step: 5 }),
    ],
    compute: (v) => {
      const lostRev = Math.max(1, n(v.dailyUnits, 35)) * Math.max(1, n(v.outDays, 9)) * Math.max(1, n(v.unitPrice, 45));
      const lostProfit = lostRev * (clamp(n(v.marginPct, 55), 1, 95) / 100);
      return { primary: { label: "Lost Gross Profit", value: fmtUsd(lostProfit, 0), hint: `Lost top-line revenue: ${fmtUsd(lostRev, 0)}` } };
    },
  }),
  calcDef({
    slug: "consulting-day-rate-annual-capacity",
    hub: "business",
    title: "Consulting Day Rate to Annual Gross Revenue Estimator",
    description: "Project annual consulting revenue from day rate, billable days per week, and working weeks per year.",
    keywords: ["consulting day rate", "freelance annual revenue", "billable days"],
    fields: [
      numField("dayRate", "Consulting Day Rate ($)", 950, { min: 50, step: 50 }),
      numField("daysPerWeek", "Billable Days / Week", 3.5, { min: 0.5, max: 7, step: 0.5 }),
      numField("weeksYr", "Working Weeks / Year", 46, { min: 1, max: 52, step: 1 }),
    ],
    compute: (v) => {
      const rev = Math.max(50, n(v.dayRate, 950)) * Math.max(0.5, n(v.daysPerWeek, 3.5)) * Math.max(1, n(v.weeksYr, 46));
      return { primary: { label: "Projected Annual Revenue", value: fmtUsd(rev, 0), hint: `${fmtNum(n(v.daysPerWeek, 3.5) * n(v.weeksYr, 46), 0)} billable days/year` } };
    },
  }),
  calcDef({
    slug: "webinar-funnel-showup-conversion",
    hub: "business",
    title: "Webinar Registration, Show-Up & Sales Funnel Calculator",
    description: "Forecast webinar attendees, closed deals, and gross revenue from ad spend, CPL, show-up %, and close rate.",
    keywords: ["webinar funnel calculator", "show up rate", "lead conversion"],
    fields: [
      numField("registrants", "Total Registrants", 500, { min: 10, step: 50 }),
      numField("showUpPct", "Live Show-Up Rate (%)", 35, { min: 1, max: 100, step: 5 }),
      numField("closePct", "Offer Close Rate (% of attendees)", 8, { min: 0.5, max: 50, step: 1 }),
      numField("offerPrice", "Offer Ticket Price ($)", 499, { min: 10, step: 50 }),
    ],
    compute: (v) => {
      const attendees = Math.round(Math.max(10, n(v.registrants, 500)) * (clamp(n(v.showUpPct, 35), 1, 100) / 100));
      const sales = Math.round(attendees * (clamp(n(v.closePct, 8), 0.5, 50) / 100));
      const rev = sales * Math.max(10, n(v.offerPrice, 499));
      return { primary: { label: "Projected Webinar Revenue", value: fmtUsd(rev, 0), hint: `${attendees} live attendees → ${sales} sales` } };
    },
  }),
];
