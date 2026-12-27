import { formatInr, formatPct } from "./finance-rules";
import { businessExtraPack } from "./packs/finance-business-tools";
import { specializedBusinessTools } from "./packs/specialized-indian-tools";
import { matrixBusinessPack } from "./packs/converter-calculator-matrix";
import { exp500Business } from "./packs/expansion-500-pack";
import { topNotchBusinessTools } from "./packs/top-notch-missing-tools";
import { global500BusinessCalc, global500BusinessInteractive } from "./packs/global500";
import { global1000BusinessCalc } from "./packs/global1000/business";
import { global3000MetaForHub } from "./packs/global3000/hub-meta";
import type { CalcToolDef, VerseToolMeta } from "./verse-types";

export const BUSINESS_TOOLS_PATH = "/tools/business";
const UPDATED = "2026-12-10";
const BIZ_DISCLAIMER =
  "Marketplace fee presets are illustrative starting values (reviewed 2026-12-10). Always verify exact category referral, closing, and weight-slab shipping rates in your Amazon Seller Central, Flipkart Seller Hub, or Meesho Supplier panel, and enter custom fees if needed.";

function num(v: unknown, fallback = 0) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

export const businessCalcTools: CalcToolDef[] = [
  {
    slug: "profit-margin-markup",
    hub: "business",
    title: "Profit Margin & Markup Calculator",
    description: "Calculate gross profit, profit margin %, markup % and break-even discount headroom from cost and selling price.",
    keywords: ["profit margin calculator", "markup calculator", "retail margin"],
    lastUpdated: UPDATED,
    formula: "Margin % = ((Price − Cost) ÷ Price) × 100; Markup % = ((Price − Cost) ÷ Cost) × 100",
    fields: [
      { id: "cost", label: "Product / Landed Cost (₹)", type: "number", defaultValue: 400, min: 0, step: 10 },
      { id: "sell", label: "Selling Price (₹)", type: "number", defaultValue: 650, min: 0, step: 10 },
    ],
    compute(v) {
      const c = num(v.cost);
      const s = num(v.sell);
      const profit = s - c;
      const margin = s > 0 ? (profit / s) * 100 : 0;
      const markup = c > 0 ? (profit / c) * 100 : 0;
      return {
        metrics: [
          { label: "Gross Profit per Unit", value: formatInr(profit, 2), highlight: true },
          { label: "Profit Margin", value: formatPct(margin) },
          { label: "Markup on Cost", value: formatPct(markup) },
        ],
      };
    },
  },
  {
    slug: "break-even",
    hub: "business",
    title: "Break-Even Point Calculator",
    description: "Find how many units and how much revenue your business needs to cover fixed and variable costs.",
    keywords: ["break even calculator", "fixed variable cost", "unit economics"],
    lastUpdated: UPDATED,
    formula: "Break-Even Units = Fixed Costs ÷ (Selling Price per Unit − Variable Cost per Unit)",
    fields: [
      { id: "fixed", label: "Monthly Fixed Costs (Rent, Salaries, Tools) (₹)", type: "number", defaultValue: 150000, min: 0, step: 5000 },
      { id: "price", label: "Selling Price per Unit (₹)", type: "number", defaultValue: 800, min: 1, step: 10 },
      { id: "variable", label: "Variable Cost per Unit (₹)", type: "number", defaultValue: 450, min: 0, step: 10 },
    ],
    compute(v) {
      const fixed = num(v.fixed);
      const contrib = num(v.price) - num(v.variable);
      if (contrib <= 0) return { metrics: [], error: "Selling price must be greater than variable cost per unit." };
      const units = Math.ceil(fixed / contrib);
      const rev = units * num(v.price);
      return {
        metrics: [
          { label: "Break-Even Units", value: `${units.toLocaleString("en-IN")} units`, highlight: true },
          { label: "Break-Even Revenue", value: formatInr(rev), highlight: true },
          { label: "Contribution Margin / Unit", value: formatInr(contrib, 2) },
        ],
      };
    },
  },
  {
    slug: "product-pricing",
    hub: "business",
    title: "Wholesale, Retail & GST-Inclusive Product Pricing",
    description: "Calculate distributor, wholesale, retail MRP and GST-inclusive selling prices from manufacturing cost.",
    keywords: ["product pricing calculator", "wholesale pricing", "retail pricing", "GST inclusive price"],
    lastUpdated: UPDATED,
    fields: [
      { id: "cost", label: "Unit Cost (₹)", type: "number", defaultValue: 250, min: 0, step: 10 },
      { id: "wholesaleMargin", label: "Wholesale Margin (%)", type: "number", defaultValue: 20, min: 0, max: 90, step: 1 },
      { id: "retailMargin", label: "Retail Margin (%)", type: "number", defaultValue: 35, min: 0, max: 90, step: 1 },
      { id: "gst", label: "Applicable GST (%)", type: "number", defaultValue: 18, min: 0, max: 28, step: 1 },
    ],
    compute(v) {
      const c = num(v.cost);
      const wsExcl = c / Math.max(0.05, 1 - num(v.wholesaleMargin) / 100);
      const rtExcl = wsExcl / Math.max(0.05, 1 - num(v.retailMargin) / 100);
      const gstRate = num(v.gst) / 100;
      return {
        metrics: [
          { label: "Retail MRP (GST-Inclusive)", value: formatInr(rtExcl * (1 + gstRate), 2), highlight: true },
          { label: "Retail Base Price (Excl. GST)", value: formatInr(rtExcl, 2) },
          { label: "Wholesale Price (Excl. / Incl. GST)", value: `${formatInr(wsExcl, 2)} / ${formatInr(wsExcl * (1 + gstRate), 2)}` },
        ],
      };
    },
  },
  {
    slug: "business-roi",
    hub: "business",
    title: "Business ROI, Expense & Payback Calculator",
    description: "Evaluate business investment return, annual net cashflow, expenses and payback period in months.",
    keywords: ["business ROI calculator", "payback period", "business expense calculator"],
    lastUpdated: UPDATED,
    fields: [
      { id: "setup", label: "Initial Capital / Setup Cost (₹)", type: "number", defaultValue: 500000, min: 1000, step: 10000 },
      { id: "monthlyRev", label: "Expected Monthly Revenue (₹)", type: "number", defaultValue: 180000, min: 0, step: 5000 },
      { id: "monthlyExp", label: "Total Monthly Operating Expenses (₹)", type: "number", defaultValue: 140000, min: 0, step: 5000 },
    ],
    compute(v) {
      const cap = num(v.setup, 1);
      const netMo = num(v.monthlyRev) - num(v.monthlyExp);
      const annualNet = netMo * 12;
      const roi = (annualNet / cap) * 100;
      const payback = netMo > 0 ? cap / netMo : Infinity;
      return {
        metrics: [
          { label: "Monthly Net Operating Profit", value: formatInr(netMo), highlight: true },
          { label: "Annualized Business ROI", value: formatPct(roi) },
          { label: "Estimated Payback Period", value: Number.isFinite(payback) ? `${payback.toFixed(1)} months` : "Not recovering" },
        ],
      };
    },
  },
  {
    slug: "discount-commission",
    hub: "business",
    title: "Discount & Sales Commission Calculator",
    description: "Calculate discounted selling price, net margin impact, and sales agent commission.",
    keywords: ["discount calculator", "sales commission calculator"],
    lastUpdated: UPDATED,
    fields: [
      { id: "mrp", label: "List / Selling Price (₹)", type: "number", defaultValue: 2000, min: 0, step: 50 },
      { id: "discountPct", label: "Customer Discount (%)", type: "number", defaultValue: 15, min: 0, max: 95, step: 1 },
      { id: "commissionPct", label: "Sales Commission (% of Net Sale)", type: "number", defaultValue: 5, min: 0, max: 50, step: 0.5 },
      { id: "cost", label: "Product Cost (₹)", type: "number", defaultValue: 1100, min: 0, step: 50 },
    ],
    compute(v) {
      const mrp = num(v.mrp);
      const disc = (mrp * num(v.discountPct)) / 100;
      const netSale = mrp - disc;
      const comm = (netSale * num(v.commissionPct)) / 100;
      const netKeep = netSale - comm - num(v.cost);
      return {
        metrics: [
          { label: "Final Price to Customer", value: formatInr(netSale, 2), highlight: true },
          { label: "Sales Commission", value: formatInr(comm, 2) },
          { label: "Net Profit After Discount & Commission", value: formatInr(netKeep, 2) },
        ],
      };
    },
  },
  {
    slug: "inventory-reorder",
    hub: "business",
    title: "Inventory Turnover, EOQ & Reorder Point Calculator",
    description: "Calculate inventory turnover ratio, days of inventory, reorder quantity (EOQ) and safety reorder level.",
    keywords: ["inventory turnover calculator", "reorder quantity EOQ", "stock management"],
    lastUpdated: UPDATED,
    fields: [
      { id: "annualDemand", label: "Annual Units Sold", type: "number", defaultValue: 6000, min: 1, step: 100 },
      { id: "avgInventory", label: "Average Inventory (Units)", type: "number", defaultValue: 500, min: 1, step: 10 },
      { id: "orderCost", label: "Cost per Purchase Order (₹)", type: "number", defaultValue: 500, min: 1, step: 50 },
      { id: "holdingCost", label: "Annual Holding Cost per Unit (₹)", type: "number", defaultValue: 25, min: 1, step: 5 },
      { id: "leadDays", label: "Supplier Lead Time (Days)", type: "number", defaultValue: 7, min: 0, step: 1 },
      { id: "safetyDays", label: "Safety Buffer (Days)", type: "number", defaultValue: 5, min: 0, step: 1 },
    ],
    compute(v) {
      const demand = num(v.annualDemand);
      const avg = num(v.avgInventory);
      const hold = num(v.holdingCost);
      if (demand <= 0 || avg <= 0 || hold <= 0) {
        return { metrics: [], error: "Enter positive values for annual demand, average inventory, and holding cost." };
      }
      const turnover = demand / avg;
      const eoq = Math.round(Math.sqrt((2 * demand * num(v.orderCost)) / hold));
      const daily = demand / 365;
      const rop = Math.ceil(daily * (num(v.leadDays) + num(v.safetyDays)));
      return {
        metrics: [
          { label: "Economic Order Quantity (EOQ)", value: `${eoq.toLocaleString("en-IN")} units`, highlight: true },
          { label: "Reorder Point (Stock Alert)", value: `${rop.toLocaleString("en-IN")} units`, highlight: true },
          { label: "Inventory Turnover / Days", value: `${turnover.toFixed(1)}× (${Math.round(365 / Math.max(0.1, turnover))} days)` },
        ],
      };
    },
  },
  {
    slug: "unit-manufacturing-cost",
    hub: "business",
    title: "Cost Per Unit & Manufacturing Cost Calculator",
    description: "Sum raw materials, direct labour, factory overhead and packaging to find true per-unit manufacturing cost.",
    keywords: ["cost per unit calculator", "manufacturing cost", "batch production cost"],
    lastUpdated: UPDATED,
    fields: [
      { id: "units", label: "Batch Quantity (Units)", type: "number", defaultValue: 1000, min: 1, step: 50 },
      { id: "materials", label: "Raw Materials Total (₹)", type: "number", defaultValue: 85000, min: 0, step: 1000 },
      { id: "labour", label: "Direct Labour Total (₹)", type: "number", defaultValue: 35000, min: 0, step: 1000 },
      { id: "overhead", label: "Electricity, Machine & Rent Overhead (₹)", type: "number", defaultValue: 20000, min: 0, step: 1000 },
      { id: "packaging", label: "Packaging Total (₹)", type: "number", defaultValue: 12000, min: 0, step: 500 },
    ],
    compute(v) {
      const u = Math.max(1, num(v.units, 1));
      const total = num(v.materials) + num(v.labour) + num(v.overhead) + num(v.packaging);
      return {
        metrics: [
          { label: "Total Cost per Unit", value: formatInr(total / u, 2), highlight: true },
          { label: "Total Batch Production Cost", value: formatInr(total) },
        ],
        breakdown: [
          { label: "Material / Unit", value: formatInr(num(v.materials) / u, 2) },
          { label: "Labour / Unit", value: formatInr(num(v.labour) / u, 2) },
          { label: "Overhead / Unit", value: formatInr(num(v.overhead) / u, 2) },
          { label: "Packaging / Unit", value: formatInr(num(v.packaging) / u, 2) },
        ],
      };
    },
  },
  {
    slug: "freelance-hourly-rate",
    hub: "business",
    title: "Freelance Hourly & Project Rate Calculator",
    description: "Determine your minimum billable hourly and daily rate after accounting for non-billable time, overhead and tax buffer.",
    keywords: ["freelance hourly rate calculator", "consulting rate India"],
    lastUpdated: UPDATED,
    fields: [
      { id: "targetNet", label: "Target Annual Take-Home Income (₹)", type: "number", defaultValue: 1200000, min: 50000, step: 25000 },
      { id: "expenses", label: "Annual Software, Gear & Office Costs (₹)", type: "number", defaultValue: 120000, min: 0, step: 10000 },
      { id: "billableHrsWeek", label: "Billable Hours per Week", type: "number", defaultValue: 25, min: 5, max: 60, step: 1 },
      { id: "workingWeeks", label: "Working Weeks per Year", type: "number", defaultValue: 46, min: 10, max: 52, step: 1 },
      { id: "taxBuffer", label: "Tax & Non-Billable Buffer (%)", type: "number", defaultValue: 20, min: 0, max: 50, step: 5 },
    ],
    compute(v) {
      const grossNeeded = (num(v.targetNet) + num(v.expenses)) / Math.max(0.2, 1 - num(v.taxBuffer) / 100);
      const hrs = Math.max(1, num(v.billableHrsWeek) * num(v.workingWeeks));
      const hourly = grossNeeded / hrs;
      return {
        metrics: [
          { label: "Recommended Hourly Rate", value: formatInr(hourly), highlight: true },
          { label: "Recommended Day Rate (8 hrs)", value: formatInr(hourly * 8) },
          { label: "Annual Gross Billing Target", value: formatInr(grossNeeded) },
        ],
      };
    },
  },
  {
    slug: "working-capital",
    hub: "business",
    title: "Working Capital & Cash Cycle Calculator",
    description: "Compute Net Working Capital, Current Ratio and Cash Conversion Cycle for your business.",
    keywords: ["working capital calculator", "current ratio", "cash conversion cycle"],
    lastUpdated: UPDATED,
    fields: [
      { id: "currentAssets", label: "Current Assets (Cash + Receivables + Inventory) (₹)", type: "number", defaultValue: 1500000, min: 0, step: 25000 },
      { id: "currentLiabilities", label: "Current Liabilities (Payables + Short Debt) (₹)", type: "number", defaultValue: 900000, min: 1, step: 25000 },
      { id: "dio", label: "Days Inventory Outstanding (DIO)", type: "number", defaultValue: 45, min: 0, step: 1 },
      { id: "dso", label: "Days Sales Outstanding (DSO)", type: "number", defaultValue: 30, min: 0, step: 1 },
      { id: "dpo", label: "Days Payable Outstanding (DPO)", type: "number", defaultValue: 25, min: 0, step: 1 },
    ],
    compute(v) {
      const nwc = num(v.currentAssets) - num(v.currentLiabilities);
      const ratio = num(v.currentAssets) / Math.max(1, num(v.currentLiabilities));
      const ccc = num(v.dio) + num(v.dso) - num(v.dpo);
      return {
        metrics: [
          { label: "Net Working Capital", value: formatInr(nwc), highlight: true },
          { label: "Current Ratio", value: `${ratio.toFixed(2)} : 1` },
          { label: "Cash Conversion Cycle", value: `${ccc} days` },
        ],
      };
    },
  },
  {
    slug: "marketplace-seller-profit",
    hub: "business",
    title: "Amazon, Flipkart, Meesho & Shopify Seller Profit Calculator",
    description: "Calculate true net profit per order after marketplace referral/commission, closing, shipping, collection, GST, ads, packaging, returns and RTO losses.",
    keywords: ["Amazon seller profit calculator", "Flipkart seller calculator", "Meesho profit calculator", "Shopify profit", "RTO loss calculator"],
    lastUpdated: UPDATED,
    disclaimer: BIZ_DISCLAIMER,
    sources: [{ label: "CBIC GST Portal", href: "https://www.gst.gov.in/" }],
    fields: [
      {
        id: "marketplace",
        label: "Channel Preset (v2026-12 — customize all fees below)",
        type: "select",
        defaultValue: "amazon",
        options: [
          { label: "Amazon India (Custom / Typical Referral + Closing + Easy Ship)", value: "amazon" },
          { label: "Flipkart Seller (Commission + Collection + Fixed + Shipping)", value: "flipkart" },
          { label: "Meesho Supplier (0% Commission + Shipping / Return Recovery)", value: "meesho" },
          { label: "Shopify D2C (Payment Gateway % + Own Courier)", value: "shopify" },
        ],
      },
      { id: "sellingPrice", label: "Customer Selling Price (₹)", type: "number", defaultValue: 799, min: 1, step: 10 },
      { id: "purchaseCost", label: "Product Purchase / Landed Cost (₹)", type: "number", defaultValue: 300, min: 0, step: 10 },
      { id: "gstPct", label: "Product GST Rate (% included in price)", type: "number", defaultValue: 12, min: 0, max: 28, step: 1 },
      { id: "commissionPct", label: "Marketplace Commission / Referral / Gateway (%)", type: "number", defaultValue: 12, min: 0, max: 40, step: 0.5 },
      { id: "closingFee", label: "Closing / Fixed Fee per Order (₹)", type: "number", defaultValue: 25, min: 0, step: 5 },
      { id: "shippingFee", label: "Forward Shipping Fee (₹)", type: "number", defaultValue: 65, min: 0, step: 5 },
      { id: "collectionFee", label: "Collection / COD Handling Fee (₹)", type: "number", defaultValue: 15, min: 0, step: 5 },
      { id: "packagingCost", label: "Packaging Cost per Order (₹)", type: "number", defaultValue: 15, min: 0, step: 5 },
      { id: "adSpendPerOrder", label: "Ad Spend per Order (₹)", type: "number", defaultValue: 40, min: 0, step: 5 },
      { id: "returnPct", label: "Customer Return Rate (%)", type: "number", defaultValue: 8, min: 0, max: 80, step: 1 },
      { id: "rtoPct", label: "RTO (Undelivered COD) Rate (%)", type: "number", defaultValue: 10, min: 0, max: 80, step: 1 },
      { id: "otherDeductions", label: "Other Deductions / Damage Allowance (₹)", type: "number", defaultValue: 10, min: 0, step: 5 },
    ],
    compute(v) {
      const sp = num(v.sellingPrice);
      if (sp <= 0) return { metrics: [], error: "Selling price must be greater than zero." };
      const cost = num(v.purchaseCost);
      const gstRate = num(v.gstPct) / 100;
      const baseExclGst = sp / (1 + gstRate);
      const gstOutput = sp - baseExclGst;
      const comm = (sp * num(v.commissionPct)) / 100;
      const feeBeforeGst = comm + num(v.closingFee) + num(v.shippingFee) + num(v.collectionFee);
      const feeGst = feeBeforeGst * 0.18;
      const retCost = ((num(v.shippingFee) * 1.8 + num(v.packagingCost)) * num(v.returnPct)) / 100;
      const rtoCost = ((num(v.shippingFee) * 1.4 + num(v.packagingCost)) * num(v.rtoPct)) / 100;
      const totalDeductions =
        cost + gstOutput + feeBeforeGst + feeGst + num(v.packagingCost) + num(v.adSpendPerOrder) + retCost + rtoCost + num(v.otherDeductions);
      const netProfit = sp - totalDeductions;
      const netMargin = sp > 0 ? (netProfit / sp) * 100 : 0;
      return {
        metrics: [
          { label: "Estimated Net Profit / Order", value: formatInr(netProfit, 2), highlight: true },
          { label: "Net Profit Margin", value: formatPct(netMargin), highlight: true },
          { label: "Return + RTO Loss Provision / Order", value: formatInr(retCost + rtoCost, 2) },
        ],
        breakdown: [
          { label: "Commission + Closing + Collection", value: formatInr(comm + num(v.closingFee) + num(v.collectionFee), 2) },
          { label: "Forward Shipping + 18% GST on Fees", value: formatInr(num(v.shippingFee) + feeGst, 2) },
          { label: "Output GST Component on Sale", value: formatInr(gstOutput, 2) },
          { label: "Packaging + Ads + Other", value: formatInr(num(v.packagingCost) + num(v.adSpendPerOrder) + num(v.otherDeductions), 2) },
        ],
        note: `Channel: ${String(v.marketplace).toUpperCase()} (Schedule v2026-12). Registered GST sellers can generally offset 18% GST charged on marketplace fees and purchase ITC against output GST.`,
      };
    },
  },
  {
    slug: "roas-acos-tacos",
    hub: "business",
    title: "ROAS, ACOS & TACOS Ad Profitability Calculator",
    description: "Calculate Return on Ad Spend (ROAS), Advertising Cost of Sales (ACOS), TACOS and break-even ACOS.",
    keywords: ["ROAS calculator", "ACOS calculator", "TACOS calculator", "Amazon ads"],
    lastUpdated: UPDATED,
    formula: "ROAS = Ad Revenue ÷ Ad Spend; ACOS = (Ad Spend ÷ Ad Revenue) × 100; TACOS = (Ad Spend ÷ Total Revenue) × 100",
    fields: [
      { id: "adSpend", label: "Total Ad Spend (₹)", type: "number", defaultValue: 25000, min: 0, step: 1000 },
      { id: "adSales", label: "Ad-Attributed Sales (₹)", type: "number", defaultValue: 125000, min: 0, step: 5000 },
      { id: "totalSales", label: "Total Store / SKU Sales (Organic + Ads) (₹)", type: "number", defaultValue: 250000, min: 0, step: 5000 },
      { id: "preAdMarginPct", label: "Pre-Ad Profit Margin (%)", type: "number", defaultValue: 28, min: 1, max: 90, step: 1 },
    ],
    compute(v) {
      const spend = num(v.adSpend);
      const adSales = num(v.adSales);
      const total = Math.max(adSales, num(v.totalSales));
      const roas = spend > 0 ? adSales / spend : 0;
      const acos = adSales > 0 ? (spend / adSales) * 100 : 0;
      const tacos = total > 0 ? (spend / total) * 100 : 0;
      const breakEvenAcos = num(v.preAdMarginPct);
      return {
        metrics: [
          { label: "ROAS", value: `${roas.toFixed(2)}×`, highlight: true },
          { label: "ACOS", value: formatPct(acos), highlight: true },
          { label: "TACOS (Total Impact)", value: formatPct(tacos) },
        ],
        breakdown: [
          { label: "Break-Even ACOS Threshold", value: formatPct(breakEvenAcos) },
          { label: "Ad Campaign Status", value: acos <= breakEvenAcos ? "Profitable vs break-even" : "Above break-even ACOS" },
        ],
      };
    },
  },
  {
    slug: "marketplace-price-compare",
    hub: "business",
    title: "Marketplace Price & Payout Comparison Calculator",
    description: "Compare net bank settlement and profit margin across two e-commerce channels for the same SKU.",
    keywords: ["marketplace price comparison", "Amazon vs Flipkart payout"],
    lastUpdated: UPDATED,
    disclaimer: BIZ_DISCLAIMER,
    fields: [
      { id: "cost", label: "Product Cost + Packaging (₹)", type: "number", defaultValue: 320, min: 0, step: 10 },
      { id: "priceA", label: "Channel A Selling Price (₹)", type: "number", defaultValue: 749, min: 1, step: 10 },
      { id: "feesA", label: "Channel A Total Fees + Shipping (₹)", type: "number", defaultValue: 185, min: 0, step: 5 },
      { id: "priceB", label: "Channel B Selling Price (₹)", type: "number", defaultValue: 699, min: 1, step: 10 },
      { id: "feesB", label: "Channel B Total Fees + Shipping (₹)", type: "number", defaultValue: 120, min: 0, step: 5 },
    ],
    compute(v) {
      const c = num(v.cost);
      const netA = num(v.priceA) - num(v.feesA) - c;
      const netB = num(v.priceB) - num(v.feesB) - c;
      return {
        metrics: [
          { label: "Channel A Net Profit", value: `${formatInr(netA, 2)} (${formatPct((netA / Math.max(1, num(v.priceA))) * 100)})`, highlight: netA >= netB },
          { label: "Channel B Net Profit", value: `${formatInr(netB, 2)} (${formatPct((netB / Math.max(1, num(v.priceB))) * 100)})`, highlight: netB > netA },
        ],
      };
    },
  },
];

export interface BusinessInteractiveTool extends VerseToolMeta {
  kind:
    | "invoice"
    | "upi-qr"
    | "hsn-sac"
    | "sku-listing"
    | "label-card"
    | "seller-payout"
    | "salary-rent-receipt"
    | "digital-khata"
    | "spreadsheet-csv"
    | "email-sig-cheque";
}

export const businessInteractiveTools: BusinessInteractiveTool[] = [
  {
    slug: "salary-rent-receipt",
    hub: "business",
    kind: "salary-rent-receipt",
    title: "Salary Slip & HRA Rent Receipt Generator",
    description: "Generate printable monthly payslips with earnings/deductions and HRA rent receipts with Indian Rupee amount in words.",
    keywords: ["salary slip generator", "rent receipt generator", "HRA rent receipt"],
    lastUpdated: UPDATED,
  },
  {
    slug: "digital-khata-ledger",
    hub: "business",
    kind: "digital-khata",
    title: "Digital Khata & Customer Credit Ledger",
    description: "Record customer credit given and payments received locally in your browser with automatic net balances and CSV export.",
    keywords: ["digital khata", "customer ledger", "udhar khata online", "उधार खाता", "डिजिटल खाता", "बही खाता"],
    faqs: [
      {
        q: "What is a digital khata?",
        a: "It is a browser ledger for udhaar you gave a customer and the payments they returned. The running balance is calculated on this device. It is not a bank account or a GST return.",
      },
      {
        q: "क्या उधार खाता फोन पर सेव होता है?",
        a: "एंट्री इसी ब्राउज़र में रहती है। सर्वर पर ग्राहक का हिसाब नहीं जाता। डेटा खोने से बचने के लिए CSV एक्सपोर्ट कर लें, क्योंकि ब्राउज़र डेटा साफ करने पर खाता मिट सकता है।",
      },
      {
        q: "Can I download the khata?",
        a: "Yes. Export a CSV and open it in Excel or Google Sheets. The export is a copy for your records, not a certified account statement.",
      },
      {
        q: "Does this replace a paper bahi?",
        a: "You can use it as a day-to-day credit note. For income tax or a dispute, keep bills and your own backup. ContentVerse does not recover a ledger deleted from the browser.",
      },
    ],
    lastUpdated: UPDATED,
  },
  {
    slug: "spreadsheet-csv-cleaner",
    hub: "business",
    kind: "spreadsheet-csv",
    title: "CSV Duplicate Remover, Data Cleaner & Sheet Merger",
    description: "Clean whitespace, remove duplicate or empty rows, merge two CSV files and download a clean spreadsheet locally.",
    keywords: ["csv duplicate remover", "csv cleaner", "spreadsheet merger"],
    lastUpdated: UPDATED,
  },
  {
    slug: "email-signature-cheque",
    hub: "business",
    kind: "email-sig-cheque",
    title: "Email Signature Generator & Cheque Amount Formatter",
    description: "Create clean HTML email signatures and format Indian bank cheque payee/amount in words (Lakhs & Crores).",
    keywords: ["email signature generator", "cheque amount formatter", "rupees in words cheque"],
    lastUpdated: UPDATED,
  },
  {
    slug: "marketplace-seller-payout",
    hub: "business",
    kind: "seller-payout",
    title: "Marketplace Seller Payout Check & Settlement CSV Reconciler",
    description: "Open your Meesho, Amazon, Flipkart or Shopify settlement CSV in your browser to compare expected vs received payout, flag returns/RTO losses & unexpected deductions, and export an audit report.",
    keywords: ["meesho payout vs expected settlement", "seller payout reconciliation", "amazon settlement csv checker", "flipkart payout audit"],
    lastUpdated: UPDATED,
    sources: [
      { label: "Amazon India Seller Fees & Pricing", href: "https://sell.amazon.in/fees-and-pricing" },
      { label: "CBIC GST Portal", href: "https://www.gst.gov.in/" },
    ],
    disclaimer: "All CSV parsing happens locally in your browser. Verify flagged deductions against your marketplace invoice/credit-note before raising a seller support ticket.",
  },
  {
    slug: "invoice-generator",
    hub: "business",
    kind: "invoice",
    title: "Business Document & GST Invoice Generator",
    description: "Create GST/Non-GST Invoices, Proforma, Quotations, Purchase Orders, Delivery Challans, Receipts, Credit/Debit Notes, Vouchers, Letterheads & Packing Slips with PDF export.",
    keywords: [
      "GST invoice generator",
      "proforma invoice",
      "quotation maker",
      "purchase order",
      "delivery challan",
      "credit note",
      "जीएसटी बिल बनाना",
      "gst bill banana",
      "GST invoice Hindi",
    ],
    faqs: [
      {
        q: "How do I make a GST invoice?",
        a: "Enter your business name, GSTIN, buyer details, HSN or SAC, and the tax rate, then export a PDF. This builds a document you can print. It does not upload the invoice to the GST portal or create an IRN.",
      },
      {
        q: "जीएसटी बिल कैसे बनाएं?",
        a: "बिल का प्रकार चुनें, अपनी GSTIN, पार्टी का नाम, HSN/SAC और रेट भरें, फिर PDF डाउनलोड करें। ई-इनवॉइस और रिटर्न अपने CA या GST पोर्टल पर अलग से करें।",
      },
      {
        q: "Is this a valid e-invoice?",
        a: "No. The PDF is a layout for GST or non-GST bills, quotations, and challans. E-invoicing, e-way bills, and GSTR filing stay on the government systems. Verify the rate before you issue the bill.",
      },
      {
        q: "Does the invoice stay on my device?",
        a: "The form is filled in your browser and the PDF downloads locally. Keep a copy for your records. The tool does not replace your books of account.",
      },
    ],
    lastUpdated: UPDATED,
    sources: [{ label: "CBIC GST Portal", href: "https://www.gst.gov.in/" }],
    disclaimer: "Generated invoices and business vouchers do not guarantee statutory e-invoicing or GST legal compliance; verify HSN/SAC rates and GSTIN rules with your CA or GST portal.",
  },
  {
    slug: "upi-qr-generator",
    hub: "business",
    kind: "upi-qr",
    title: "UPI Payment QR Code Generator",
    description: "Generate a standard UPI payment QR code with your UPI ID (VPA), payee name, optional fixed amount and payment note.",
    keywords: ["UPI QR generator", "UPI payment QR", "BHIM QR", "यूपीआई क्यूआर कोड", "UPI QR कोड बनाएं", "payment QR Hindi"],
    faqs: [
      {
        q: "How do I create a UPI QR code?",
        a: "Enter the UPI ID (VPA) and payee name. Add an amount and a note only if you want a fixed-amount code. The QR uses the standard UPI link so scanner apps can open a payment.",
      },
      {
        q: "UPI QR कोड कैसे बनाएं?",
        a: "अपना UPI ID और नाम लिखें। राशि खाली छोड़ें तो ग्राहक खुद रकम भरेगा। कोड बनाने से बैंक अकाउंट वेरिफाई नहीं होता — ID सही टाइप करें।",
      },
      {
        q: "Will GPay, PhonePe, or BHIM read this QR?",
        a: "Apps that support UPI payment links can read it. The tool does not check that the VPA exists or that the name matches the bank account.",
      },
      {
        q: "Is my UPI ID uploaded?",
        a: "The QR is encoded in your browser from what you type. ContentVerse does not receive the payment. Money moves only when a customer pays in their UPI app.",
      },
    ],
    lastUpdated: UPDATED,
    disclaimer: "This tool encodes the UPI ID and payee name exactly as entered and does not verify bank ownership or recipient identity.",
  },
  {
    slug: "hsn-sac-finder",
    hub: "business",
    kind: "hsn-sac",
    title: "HSN & SAC Code Finder (Common Reference)",
    description: "Search common Indian GST HSN goods codes and SAC service codes with standard GST rate slabs.",
    keywords: ["HSN code finder", "SAC code finder", "GST rate lookup"],
    lastUpdated: UPDATED,
    sources: [{ label: "CBIC GST Rate & HSN Portal", href: "https://cbic-gst.gov.in/gst-goods-services-rates.html" }],
    disclaimer: "Rates shown are common reference slabs. Verify current GST Council notifications on CBIC before filing.",
  },
  {
    slug: "sku-listing-helper",
    hub: "business",
    kind: "sku-listing",
    title: "Product SKU Generator & Listing Character Counter",
    description: "Generate structured SKU codes and check Amazon, Flipkart & Meesho title/bullet length budgets.",
    keywords: ["SKU generator", "product listing character counter", "Amazon title length"],
    lastUpdated: UPDATED,
  },
  {
    slug: "product-label-business-card",
    hub: "business",
    kind: "label-card",
    title: "Product Label, Price Tag & Business Card Maker",
    description: "Design printable product labels, retail price tags or visiting cards in your browser and export PNG or PDF.",
    keywords: ["product label maker", "price tag generator", "business card maker"],
    lastUpdated: UPDATED,
  },
];

export const allBusinessToolsMeta: VerseToolMeta[] = [
  ...businessCalcTools,
  ...businessExtraPack,
  ...specializedBusinessTools,
  ...matrixBusinessPack,
  ...exp500Business,
  ...topNotchBusinessTools,
  ...global500BusinessCalc,
  ...global500BusinessInteractive,
  ...global1000BusinessCalc,
  ...global3000MetaForHub("business"),
  ...businessInteractiveTools,
];

export const businessCalcMap = new Map([...businessCalcTools, ...businessExtraPack, ...specializedBusinessTools, ...matrixBusinessPack, ...exp500Business, ...topNotchBusinessTools, ...global500BusinessCalc].map((t) => [t.slug, t]));
export const businessInteractiveMap = new Map(businessInteractiveTools.map((t) => [t.slug, t]));

export const existingBusinessLinks = [
  { title: "GST Calculator", path: "/tools/gst-calculator", description: "Add GST to base price" },
  { title: "GSTIN / PAN Validator", path: "/tools/pan-gstin-checker", description: "Check 15-char GSTIN & PAN checksums" },
  { title: "QR Code Generator", path: "/tools/qr-generator", description: "General text/URL QR codes" },
  { title: "Barcode Generator", path: "/tools/barcode-generator", description: "CODE128 & EAN-13 retail barcodes" },
  { title: "EMI Calculator", path: "/tools/emi-calculator", description: "Business & term loan EMI" },
];
