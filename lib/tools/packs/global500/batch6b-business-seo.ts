import type { CalcToolDef } from "../../verse-types";
import { calcDef, fmtNum, n, numField, s, selField } from "./helpers";

export const global500Batch6Business: CalcToolDef[] = [
  calcDef({
    slug: "freelance-project-quote-builder",
    hub: "business",
    title: "Freelance Project Scope & Buffer Quote Calculator",
    description: "Build profitable fixed-price freelance quotes from estimated hours, revision buffer, platform fees, and tax.",
    keywords: ["freelance project quote calculator", "web design quote estimator"],
    fields: [
      numField("hours", "Estimated Build Hours", 40, { min: 1 }),
      numField("hourlyRate", "Target Hourly Rate", 1500, { min: 100, step: 100 }),
      numField("bufferPct", "Scope & Revision Buffer (%)", 20, { min: 0, max: 60 }),
      numField("platformFeePct", "Platform / Gateway Fee (%)", 5, { min: 0, max: 25 }),
    ],
    compute(v) {
      const base = n(v.hours) * n(v.hourlyRate);
      const withBuf = base * (1 + n(v.bufferPct) / 100);
      const finalQuote = withBuf / Math.max(0.5, 1 - n(v.platformFeePct) / 100);
      return {
        metrics: [
          { label: "Recommended Client Quote", value: fmtNum(finalQuote, 0), highlight: true },
          { label: "Base Labor", value: fmtNum(base, 0) },
          { label: "50% Upfront Deposit", value: fmtNum(finalQuote * 0.5, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "retainer-pricing-discount-calc",
    hub: "business",
    title: "Monthly Client Retainer Pricing & Hour-Bank Calculator",
    description: "Structure monthly agency/freelance retainer packages with effective hourly rate and rollover caps.",
    keywords: ["retainer pricing calculator", "monthly consulting retainer"],
    fields: [
      numField("hoursMonth", "Committed Monthly Hours", 20, { min: 2 }),
      numField("stdRate", "Standard Hourly Rate", 2000, { min: 100, step: 100 }),
      numField("retainerDiscPct", "Retainer Loyalty Discount (%)", 10, { min: 0, max: 40 }),
    ],
    compute(v) {
      const effRate = n(v.stdRate) * (1 - n(v.retainerDiscPct) / 100);
      const monthly = n(v.hoursMonth) * effRate;
      return {
        metrics: [
          { label: "Monthly Retainer Fee", value: fmtNum(monthly, 0), highlight: true },
          { label: "Effective Retainer Rate", value: `${fmtNum(effRate, 0)} / hr` },
          { label: "Annual Contract Value", value: fmtNum(monthly * 12, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "saas-mrr-arr-churn-projector",
    hub: "business",
    title: "SaaS MRR, ARR, Churn & 12-Month Growth Projector",
    description: "Project Monthly Recurring Revenue (MRR) and ARR over 12 months from new signups, ARPU, and monthly churn.",
    keywords: ["saas mrr churn calculator", "arr growth projection"],
    fields: [
      numField("curMrr", "Current MRR", 250000, { min: 0, step: 10000 }),
      numField("newMrrMonth", "New MRR Added / Month", 35000, { min: 0, step: 5000 }),
      numField("churnPct", "Monthly Revenue Churn (%)", 3, { min: 0, max: 50, step: 0.5 }),
    ],
    compute(v) {
      let mrr = n(v.curMrr);
      const c = n(v.churnPct) / 100;
      for (let i = 0; i < 12; i++) mrr = mrr * (1 - c) + n(v.newMrrMonth);
      return {
        metrics: [
          { label: "Projected MRR (Month 12)", value: fmtNum(mrr, 0), highlight: true },
          { label: "Projected ARR (Month 12)", value: fmtNum(mrr * 12, 0) },
          { label: "Steady-State MRR Ceiling", value: c > 0 ? fmtNum(n(v.newMrrMonth) / c, 0) : "Unlimited (0% churn)" },
        ],
      };
    },
  }),
  calcDef({
    slug: "net-promoter-score-nps-calc",
    hub: "business",
    title: "Net Promoter Score (NPS) & Confidence Calculator",
    description: "Calculate official NPS (-100 to +100) from Promoters, Passives, and Detractors counts.",
    keywords: ["nps calculator", "net promoter score formula"],
    fields: [
      numField("promoters", "Promoters (9–10 Score)", 120, { min: 0 }),
      numField("passives", "Passives (7–8 Score)", 45, { min: 0 }),
      numField("detractors", "Detractors (0–6 Score)", 35, { min: 0 }),
    ],
    compute(v) {
      const tot = Math.max(1, n(v.promoters) + n(v.passives) + n(v.detractors));
      const pPct = (n(v.promoters) / tot) * 100;
      const dPct = (n(v.detractors) / tot) * 100;
      const nps = pPct - dPct;
      return {
        metrics: [
          { label: "Official NPS Score", value: fmtNum(nps, 1), highlight: true },
          { label: "Promoters %", value: `${fmtNum(pPct, 1)}%` },
          { label: "Detractors %", value: `${fmtNum(dPct, 1)}%` },
        ],
      };
    },
  }),
  calcDef({
    slug: "csat-ces-survey-score-calc",
    hub: "business",
    title: "Customer Satisfaction (CSAT) & Effort Score Calculator",
    description: "Compute CSAT percentage and response rate from positive ratings and total survey responses.",
    keywords: ["csat score calculator", "customer satisfaction percentage"],
    fields: [
      numField("positive", "Positive Responses (4 or 5 Stars)", 340, { min: 0 }),
      numField("totalResp", "Total Survey Responses", 400, { min: 1 }),
      numField("surveysSent", "Total Surveys Sent", 1600, { min: 1 }),
    ],
    compute(v) {
      const csat = (n(v.positive) / Math.max(1, n(v.totalResp))) * 100;
      const respRate = (n(v.totalResp) / Math.max(1, n(v.surveysSent))) * 100;
      return {
        metrics: [
          { label: "CSAT Score", value: `${fmtNum(csat, 1)}%`, highlight: true },
          { label: "Survey Response Rate", value: `${fmtNum(respRate, 1)}%` },
        ],
      };
    },
  }),
  calcDef({
    slug: "employee-true-cost-employer",
    hub: "business",
    title: "True Cost of Hiring an Employee (Salary + Benefits + Overhead)",
    description: "Calculate total employer cost beyond base salary including payroll taxes, insurance, equipment, and workspace.",
    keywords: ["true cost of employee", "employer burden rate"],
    fields: [
      numField("baseSalary", "Annual Base Salary", 1000000, { min: 50000, step: 25000 }),
      numField("benefitsPct", "Payroll Taxes, PF & Insurance (%)", 14, { min: 0, max: 50 }),
      numField("overheadAnnual", "Laptop, Software & Office Overhead / Yr", 120000, { min: 0, step: 10000 }),
    ],
    compute(v) {
      const tot = n(v.baseSalary) * (1 + n(v.benefitsPct) / 100) + n(v.overheadAnnual);
      const mult = tot / Math.max(1, n(v.baseSalary));
      return {
        metrics: [
          { label: "Total Annual Employer Cost", value: fmtNum(tot, 0), highlight: true },
          { label: "Monthly Burn", value: fmtNum(tot / 12, 0) },
          { label: "Cost Multiplier", value: `${fmtNum(mult, 2)}× base` },
        ],
      };
    },
  }),
  calcDef({
    slug: "invoice-late-fee-interest-calc",
    hub: "business",
    title: "Overdue Invoice Late Fee & Interest Calculator",
    description: "Calculate exact late payment interest and total balance due on overdue B2B or freelance invoices.",
    keywords: ["invoice late fee calculator", "overdue invoice interest"],
    fields: [
      numField("invoiceAmt", "Invoice Principal", 85000, { min: 100, step: 1000 }),
      numField("daysLate", "Days Past Due Date", 45, { min: 1, max: 1000 }),
      numField("annualRate", "Contract / Statutory Annual Interest (%)", 18, { min: 1, max: 48 }),
    ],
    compute(v) {
      const interest = n(v.invoiceAmt) * (n(v.annualRate) / 100) * (n(v.daysLate) / 365);
      return {
        metrics: [
          { label: "Total Amount Payable", value: fmtNum(n(v.invoiceAmt) + interest, 2), highlight: true },
          { label: "Accrued Late Interest", value: fmtNum(interest, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "factoring-invoice-advance-cost",
    hub: "business",
    title: "Invoice Factoring & Receivable Advance APR Calculator",
    description: "Calculate true annualized cost of selling B2B invoices for immediate cashflow advance.",
    keywords: ["invoice factoring cost calculator", "receivable financing apr"],
    fields: [
      numField("invoiceVal", "Invoice Face Value", 200000, { min: 1000, step: 5000 }),
      numField("feePct", "Factoring Discount Fee (%)", 3, { min: 0.2, max: 15, step: 0.25 }),
      numField("daysEarly", "Days Advanced Early", 30, { min: 5, max: 180 }),
    ],
    compute(v) {
      const fee = n(v.invoiceVal) * (n(v.feePct) / 100);
      const apr = (n(v.feePct) / Math.max(1, n(v.daysEarly))) * 365;
      return {
        metrics: [
          { label: "Net Cash Received", value: fmtNum(n(v.invoiceVal) - fee, 0), highlight: true },
          { label: "Factoring Fee", value: fmtNum(fee, 0) },
          { label: "Effective Annualized APR", value: `${fmtNum(apr, 1)}%` },
        ],
      };
    },
  }),
  calcDef({
    slug: "ecommerce-shipping-packaging-margin",
    hub: "business",
    title: "D2C E-Commerce Packaging, COD & RTO Loss Margin Calculator",
    description: "Calculate true net profit per D2C order after box/tape, forward/reverse shipping, COD fee, and RTO return rate.",
    keywords: ["d2c rto loss calculator", "ecommerce net margin cod"],
    fields: [
      numField("sellingPrice", "Order Selling Price", 999, { min: 50, step: 50 }),
      numField("cogs", "Product Cost + Packaging", 380, { min: 10, step: 20 }),
      numField("shipFwd", "Forward + Reverse Shipping Avg", 95, { min: 0, step: 10 }),
      numField("adCac", "Ad Cost Per Order (CPA)", 220, { min: 0, step: 20 }),
      numField("rtoPct", "RTO / Return Rate (%)", 18, { min: 0, max: 70 }),
    ],
    compute(v) {
      const deliveredRate = 1 - n(v.rtoPct) / 100;
      const revPerAttempt = n(v.sellingPrice) * deliveredRate;
      const costPerAttempt = n(v.cogs) * deliveredRate + n(v.shipFwd) + n(v.adCac);
      const net = revPerAttempt - costPerAttempt;
      return {
        metrics: [
          { label: "True Net Profit / Order Attempt", value: fmtNum(net, 0), highlight: true },
          { label: "Net Margin %", value: `${fmtNum((net / Math.max(1, revPerAttempt)) * 100, 1)}%` },
        ],
      };
    },
  }),
  calcDef({
    slug: "marketplace-fee-stripe-paypal-calc",
    hub: "business",
    title: "Payment Gateway Fee & Pass-Through Gross-Up Calculator",
    description: "Calculate Stripe, Razorpay, or PayPal processing fees + GST and exact invoice amount to net your target payout.",
    keywords: ["payment gateway fee calculator", "paypal stripe fee gross up"],
    fields: [
      numField("targetNet", "Desired Net Payout", 10000, { min: 10, step: 100 }),
      numField("feePct", "Gateway Fee (%)", 2.36, { min: 0, max: 15, step: 0.1 }),
      numField("fixedFee", "Fixed Fee Per Transaction", 0, { min: 0, step: 1 }),
    ],
    compute(v) {
      const r = n(v.feePct) / 100;
      const charge = (n(v.targetNet) + n(v.fixedFee)) / Math.max(0.5, 1 - r);
      const fee = charge - n(v.targetNet);
      return {
        metrics: [
          { label: "Invoice / Charge Amount", value: fmtNum(charge, 2), highlight: true },
          { label: "Gateway Fee Deducted", value: fmtNum(fee, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "cloud-kitchen-aggregator-margin",
    hub: "business",
    title: "Cloud Kitchen Delivery App Commission & Net Margin Calculator",
    description: "Calculate net take-home per delivery order after 22%–30% aggregator commission, packaging, discount share, and GST.",
    keywords: ["cloud kitchen margin calculator", "food delivery app commission"],
    fields: [
      numField("menuPrice", "Menu Order Value", 400, { min: 20, step: 20 }),
      numField("foodCost", "Ingredients + Packaging Cost", 145, { min: 10, step: 10 }),
      numField("commPct", "Aggregator Commission + PG (%)", 26, { min: 5, max: 45 }),
      numField("discount", "Restaurant-Funded Discount", 40, { min: 0, step: 10 }),
    ],
    compute(v) {
      const netRev = Math.max(0, n(v.menuPrice) - n(v.discount));
      const comm = netRev * (n(v.commPct) / 100);
      const profit = netRev - comm - n(v.foodCost);
      return {
        metrics: [
          { label: "Net Kitchen Profit / Order", value: fmtNum(profit, 0), highlight: true },
          { label: "Platform Commission", value: fmtNum(comm, 0) },
          { label: "Net Margin %", value: `${fmtNum((profit / Math.max(1, netRev)) * 100, 1)}%` },
        ],
      };
    },
  }),
  calcDef({
    slug: "cafe-bakery-batch-pricing",
    hub: "business",
    title: "Bakery & Catering Per-Unit Batch Cost & Profit Calculator",
    description: "Price cakes, cookies, and catering trays accurately including ingredients, packaging, oven energy, and labor.",
    keywords: ["bakery pricing calculator", "cake cost per piece"],
    fields: [
      numField("ingredients", "Batch Ingredients Cost", 850, { min: 10, step: 50 }),
      numField("packaging", "Boxes, Labels & Energy", 150, { min: 0, step: 25 }),
      numField("labor", "Prep & Baking Labor Cost", 400, { min: 0, step: 50 }),
      numField("units", "Units / Slices in Batch", 12, { min: 1 }),
      numField("marginPct", "Target Profit Margin (%)", 40, { min: 5, max: 85 }),
    ],
    compute(v) {
      const totalCost = n(v.ingredients) + n(v.packaging) + n(v.labor);
      const unitCost = totalCost / Math.max(1, n(v.units));
      const sellPrice = unitCost / Math.max(0.1, 1 - n(v.marginPct) / 100);
      return {
        metrics: [
          { label: "Recommended Price / Unit", value: fmtNum(sellPrice, 0), highlight: true },
          { label: "Cost Per Unit", value: fmtNum(unitCost, 1) },
          { label: "Batch Total Revenue", value: fmtNum(sellPrice * n(v.units), 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "retail-square-foot-sales-metric",
    hub: "business",
    title: "Retail Store Sales Per Square Foot & Inventory Turn Calculator",
    description: "Measure store productivity (revenue per sq.ft/sq.m) and gross margin return on space.",
    keywords: ["sales per square foot calculator", "retail space efficiency"],
    fields: [
      numField("annualSales", "Annual Net Store Sales", 6000000, { min: 10000, step: 100000 }),
      numField("areaSqft", "Selling Floor Area (sq.ft)", 800, { min: 50, step: 50 }),
      numField("annualRent", "Annual Store Rent", 960000, { min: 0, step: 20000 }),
    ],
    compute(v) {
      const salesSqft = n(v.annualSales) / Math.max(1, n(v.areaSqft));
      const rentToSales = (n(v.annualRent) / Math.max(1, n(v.annualSales))) * 100;
      return {
        metrics: [
          { label: "Annual Sales / sq.ft", value: fmtNum(salesSqft, 0), highlight: true },
          { label: "Rent-to-Sales Ratio", value: `${fmtNum(rentToSales, 1)}%` },
        ],
      };
    },
  }),
  calcDef({
    slug: "agency-project-profitability",
    hub: "business",
    title: "Agency Project Gross Margin & Scope Creep Analyzer",
    description: "Compare quoted project fee against actual team hours logged and contractor costs to see true delivery margin.",
    keywords: ["agency project margin calculator", "delivery profitability"],
    fields: [
      numField("fee", "Client Project Fee", 300000, { min: 1000, step: 10000 }),
      numField("hoursLogged", "Actual Team Hours Logged", 110, { min: 1 }),
      numField("blendedCostHr", "Blended Team Cost / Hour", 1400, { min: 100, step: 100 }),
      numField("contractors", "External Contractor / Tool Costs", 25000, { min: 0, step: 2500 }),
    ],
    compute(v) {
      const cost = n(v.hoursLogged) * n(v.blendedCostHr) + n(v.contractors);
      const grossProfit = n(v.fee) - cost;
      const gm = (grossProfit / Math.max(1, n(v.fee))) * 100;
      return {
        metrics: [
          { label: "Project Gross Margin", value: `${fmtNum(gm, 1)}%`, highlight: true },
          { label: "Gross Profit", value: fmtNum(grossProfit, 0) },
          { label: "Total Delivery Cost", value: fmtNum(cost, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "sales-pipeline-quota-calculator",
    hub: "business",
    title: "Sales Pipeline Coverage & Required Leads Calculator",
    description: "Work backward from revenue quota, average deal size, and win rate to see exact leads and demos needed.",
    keywords: ["sales pipeline calculator", "leads needed for revenue goal"],
    fields: [
      numField("quota", "Quarterly Revenue Quota", 2000000, { min: 10000, step: 50000 }),
      numField("acv", "Average Deal Size (ACV)", 100000, { min: 1000, step: 5000 }),
      numField("winRatePct", "Demo-to-Close Win Rate (%)", 20, { min: 1, max: 100 }),
      numField("leadToDemoPct", "Lead-to-Demo Rate (%)", 25, { min: 1, max: 100 }),
    ],
    compute(v) {
      const dealsNeeded = Math.ceil(n(v.quota) / Math.max(1, n(v.acv)));
      const demosNeeded = Math.ceil(dealsNeeded / (Math.max(1, n(v.winRatePct)) / 100));
      const leadsNeeded = Math.ceil(demosNeeded / (Math.max(1, n(v.leadToDemoPct)) / 100));
      return {
        metrics: [
          { label: "Qualified Leads Needed", value: fmtNum(leadsNeeded, 0), highlight: true },
          { label: "Demos / Calls Needed", value: fmtNum(demosNeeded, 0) },
          { label: "Closed-Won Deals", value: String(dealsNeeded) },
          { label: "Pipeline Value Needed", value: fmtNum(demosNeeded * n(v.acv), 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "b2b-commission-tier-calculator",
    hub: "business",
    title: "Tiered Sales Commission & Accelerator Payout Calculator",
    description: "Calculate rep commission payout across base quota attainment and over-quota accelerator tiers.",
    keywords: ["tiered sales commission calculator", "quota accelerator payout"],
    fields: [
      numField("quota", "Monthly/Quarterly Quota", 500000, { min: 1000, step: 10000 }),
      numField("booked", "Actual Revenue Booked", 650000, { min: 0, step: 10000 }),
      numField("baseRatePct", "Base Commission Rate (%)", 8, { min: 0.5, max: 30, step: 0.5 }),
      numField("accelRatePct", "Over-Quota Accelerator Rate (%)", 14, { min: 0.5, max: 50, step: 0.5 }),
    ],
    compute(v) {
      const baseSales = Math.min(n(v.booked), n(v.quota));
      const overSales = Math.max(0, n(v.booked) - n(v.quota));
      const payout = baseSales * (n(v.baseRatePct) / 100) + overSales * (n(v.accelRatePct) / 100);
      return {
        metrics: [
          { label: "Total Commission Payout", value: fmtNum(payout, 0), highlight: true },
          { label: "Quota Attainment", value: `${fmtNum((n(v.booked) / Math.max(1, n(v.quota))) * 100, 1)}%` },
          { label: "Accelerator Bonus", value: fmtNum(overSales * (n(v.accelRatePct) / 100), 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "startup-equity-dilution-calc",
    hub: "business",
    title: "Startup Fundraising Equity Dilution & Post-Money Valuation",
    description: "Calculate post-money valuation, investor ownership percentage, and founder dilution across a funding round.",
    keywords: ["equity dilution calculator", "pre money post money valuation"],
    fields: [
      numField("preMoney", "Pre-Money Valuation", 40000000, { min: 100000, step: 500000 }),
      numField("raised", "New Capital Raised", 10000000, { min: 50000, step: 250000 }),
      numField("founderPrePct", "Founder Ownership Before Round (%)", 85, { min: 1, max: 100 }),
    ],
    compute(v) {
      const post = n(v.preMoney) + n(v.raised);
      const invPct = (n(v.raised) / Math.max(1, post)) * 100;
      const founderPost = n(v.founderPrePct) * (1 - invPct / 100);
      return {
        metrics: [
          { label: "Post-Money Valuation", value: fmtNum(post, 0), highlight: true },
          { label: "New Investor Ownership", value: `${fmtNum(invPct, 2)}%` },
          { label: "Founder Post-Round Equity", value: `${fmtNum(founderPost, 2)}%` },
        ],
      };
    },
  }),
  calcDef({
    slug: "esop-vesting-cliff-schedule",
    hub: "business",
    title: "Employee Stock Option (ESOP) Vesting & Cliff Schedule",
    description: "Calculate vested shares/options at any month with standard 4-year vesting and 1-year cliff.",
    keywords: ["esop vesting calculator", "4 year 1 year cliff schedule"],
    fields: [
      numField("totalOptions", "Total Granted Options", 10000, { min: 100, step: 500 }),
      numField("totalMonths", "Total Vesting Period (Months)", 48, { min: 12, max: 60 }),
      numField("cliffMonths", "Cliff Period (Months)", 12, { min: 0, max: 24 }),
      numField("elapsedMonths", "Months Completed", 18, { min: 0, max: 60 }),
    ],
    compute(v) {
      const tot = n(v.totalOptions);
      const elapsed = Math.min(n(v.totalMonths), Math.max(0, n(v.elapsedMonths)));
      const vested = elapsed < n(v.cliffMonths) ? 0 : Math.floor((tot * elapsed) / Math.max(1, n(v.totalMonths)));
      return {
        metrics: [
          { label: "Vested Options Today", value: fmtNum(vested, 0), highlight: true },
          { label: "Vested Percentage", value: `${fmtNum((vested / Math.max(1, tot)) * 100, 1)}%` },
          { label: "Unvested Remaining", value: fmtNum(tot - vested, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "churn-revenue-impact-12mo",
    hub: "business",
    title: "Monthly Churn to Annual Retention & Revenue Loss Calculator",
    description: "See how 2% vs 5% monthly customer churn compounds into annual logo retention and lost ARR.",
    keywords: ["monthly to annual churn", "customer retention curve"],
    fields: [
      numField("monthlyChurnPct", "Monthly Logo Churn (%)", 4, { min: 0, max: 50, step: 0.5 }),
      numField("customers", "Starting Customers", 500, { min: 1 }),
    ],
    compute(v) {
      const c = n(v.monthlyChurnPct) / 100;
      const retained12 = Math.pow(1 - c, 12);
      const annualChurn = (1 - retained12) * 100;
      return {
        metrics: [
          { label: "Compounded Annual Churn", value: `${fmtNum(annualChurn, 1)}%`, highlight: true },
          { label: "12-Month Retention", value: `${fmtNum(retained12 * 100, 1)}%` },
          { label: "Customers Left After 1 Yr", value: fmtNum(Math.round(n(v.customers) * retained12), 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "wholesale-tiered-discount-sheet",
    hub: "business",
    title: "B2B Wholesale MOQ & Volume Tier Price Calculator",
    description: "Calculate unit price and gross margin across 10, 50, 100, and 500-unit wholesale volume discount tiers.",
    keywords: ["wholesale volume pricing", "moq tier margin"],
    fields: [
      numField("msrp", "Retail Unit Price", 1000, { min: 10, step: 50 }),
      numField("cogs", "Unit Manufacturing Cost", 320, { min: 1, step: 20 }),
      numField("tierDiscPct", "Wholesale Tier Discount (%)", 35, { min: 5, max: 80 }),
      numField("moq", "Order Quantity (Units)", 100, { min: 1 }),
    ],
    compute(v) {
      const whPrice = n(v.msrp) * (1 - n(v.tierDiscPct) / 100);
      const marginUnit = whPrice - n(v.cogs);
      const totalProfit = marginUnit * n(v.moq);
      return {
        metrics: [
          { label: "Wholesale Unit Price", value: fmtNum(whPrice, 2), highlight: true },
          { label: "Gross Margin %", value: `${fmtNum((marginUnit / Math.max(1, whPrice)) * 100, 1)}%` },
          { label: "Total Order Profit", value: fmtNum(totalProfit, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "subscription-trial-to-paid-ltv",
    hub: "business",
    title: "Freemium / Free-Trial Conversion Funnel Revenue Calculator",
    description: "Model expected MRR from monthly website visitors, trial signup rate, and trial-to-paid conversion.",
    keywords: ["trial conversion funnel calculator", "freemium funnel revenue"],
    fields: [
      numField("visitors", "Monthly Website Visitors", 20000, { min: 100, step: 1000 }),
      numField("signupPct", "Visitor → Trial Signup (%)", 4, { min: 0.1, max: 50, step: 0.5 }),
      numField("paidPct", "Trial → Paid Conversion (%)", 18, { min: 0.5, max: 80, step: 1 }),
      numField("arpu", "Monthly Plan Price", 999, { min: 10, step: 50 }),
    ],
    compute(v) {
      const trials = n(v.visitors) * (n(v.signupPct) / 100);
      const paid = trials * (n(v.paidPct) / 100);
      const newMrr = paid * n(v.arpu);
      return {
        metrics: [
          { label: "New MRR / Month", value: fmtNum(newMrr, 0), highlight: true },
          { label: "New Paid Customers", value: fmtNum(paid, 1) },
          { label: "Trial Signups", value: fmtNum(trials, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "webinar-workshop-profit-planner",
    hub: "business",
    title: "Paid Workshop, Cohort & Event Break-Even Planner",
    description: "Calculate minimum ticket sales needed to cover venue/ad/speaker costs and net profit at target attendance.",
    keywords: ["event break even calculator", "workshop ticket profit"],
    fields: [
      numField("fixedCosts", "Venue, Ads & Speaker Fixed Costs", 40000, { min: 0, step: 1000 }),
      numField("ticketPrice", "Ticket Price", 999, { min: 10, step: 50 }),
      numField("varCostPerSeat", "Materials / Snacks / Fee Per Seat", 150, { min: 0, step: 25 }),
      numField("expectedSeats", "Expected Paid Seats", 80, { min: 1 }),
    ],
    compute(v) {
      const contrib = Math.max(1, n(v.ticketPrice) - n(v.varCostPerSeat));
      const beSeats = Math.ceil(n(v.fixedCosts) / contrib);
      const net = contrib * n(v.expectedSeats) - n(v.fixedCosts);
      return {
        metrics: [
          { label: "Projected Net Profit", value: fmtNum(net, 0), highlight: true },
          { label: "Break-Even Tickets Needed", value: `${beSeats} seats` },
        ],
      };
    },
  }),
  calcDef({
    slug: "dropshipping-ad-cpa-breakeven",
    hub: "business",
    title: "Max Allowable CPA (Cost Per Acquisition) Calculator",
    description: "Find the exact maximum Cost Per Purchase you can afford on Meta/Google Ads without losing money.",
    keywords: ["max cpa calculator", "break even cost per acquisition"],
    fields: [
      numField("aov", "Average Order Value (AOV)", 1500, { min: 10, step: 50 }),
      numField("cogsShip", "COGS + Shipping + Gateway Fees", 850, { min: 0, step: 50 }),
      numField("targetProfit", "Desired Min Profit / Order", 150, { min: 0, step: 25 }),
    ],
    compute(v) {
      const maxCpa = Math.max(0, n(v.aov) - n(v.cogsShip));
      const targetCpa = Math.max(0, maxCpa - n(v.targetProfit));
      const beRoas = maxCpa > 0 ? n(v.aov) / maxCpa : 0;
      return {
        metrics: [
          { label: "Target CPA (With Profit)", value: fmtNum(targetCpa, 0), highlight: true },
          { label: "Hard Break-Even CPA", value: fmtNum(maxCpa, 0) },
          { label: "Break-Even ROAS", value: `${fmtNum(beRoas, 2)}×` },
        ],
      };
    },
  }),
  calcDef({
    slug: "support-ticket-sla-staffing",
    hub: "business",
    title: "Customer Support Agent Staffing (Erlang/Ticket Load) Estimator",
    description: "Estimate support agents needed from daily ticket volume, average handle time, and shrinkage buffer.",
    keywords: ["support staffing calculator", "helpdesk agents needed"],
    fields: [
      numField("ticketsDay", "Tickets Per Day", 240, { min: 1, step: 10 }),
      numField("handleMins", "Avg Handle Time (Minutes)", 8, { min: 1, max: 120 }),
      numField("shrinkagePct", "Breaks / Meetings Shrinkage (%)", 25, { min: 0, max: 60 }),
    ],
    compute(v) {
      const workHrs = (n(v.ticketsDay) * n(v.handleMins)) / 60;
      const effAgentHrs = 8 * (1 - n(v.shrinkagePct) / 100);
      const agents = Math.ceil(workHrs / Math.max(1, effAgentHrs));
      return {
        metrics: [
          { label: "Agents Needed Per Day", value: `${agents} agents`, highlight: true },
          { label: "Total Ticket Handle Hours", value: `${fmtNum(workHrs, 1)} hrs` },
        ],
      };
    },
  }),
  calcDef({
    slug: "subscription-annual-prepay-discount",
    hub: "business",
    title: "Annual Prepay Discount vs Cashflow Runway Calculator",
    description: "Compare offering 2 months free (16.7% off) on annual plans vs monthly billing for upfront cashflow.",
    keywords: ["annual billing discount calculator", "2 months free percentage"],
    fields: [
      numField("monthlyPrice", "Monthly Plan Price", 999, { min: 10, step: 50 }),
      numField("monthsFree", "Free Months on Annual Plan", 2, { min: 0, max: 6 }),
      numField("annualSignups", "Annual Subscribers", 100, { min: 1 }),
    ],
    compute(v) {
      const fullYr = n(v.monthlyPrice) * 12;
      const annualPrice = n(v.monthlyPrice) * Math.max(1, 12 - n(v.monthsFree));
      const discPct = ((fullYr - annualPrice) / Math.max(1, fullYr)) * 100;
      return {
        metrics: [
          { label: "Annual Plan Price", value: fmtNum(annualPrice, 0), highlight: true },
          { label: "Effective Discount", value: `${fmtNum(discPct, 1)}%` },
          { label: "Upfront Cash Collected", value: fmtNum(annualPrice * n(v.annualSignups), 0) },
        ],
      };
    },
  }),
];

export const global500Batch6SeoCalc: CalcToolDef[] = [
  calcDef({
    slug: "ab-test-statistical-significance",
    hub: "seo",
    title: "A/B Test Statistical Significance & Conversion Lift Calculator",
    description: "Test whether Variant B's conversion rate beats Control A with 90%/95%/99% statistical confidence (Z-test).",
    keywords: ["ab test significance calculator", "conversion rate p value"],
    fields: [
      numField("visA", "Control (A) Visitors", 5000, { min: 10 }),
      numField("convA", "Control (A) Conversions", 150, { min: 0 }),
      numField("visB", "Variant (B) Visitors", 5000, { min: 10 }),
      numField("convB", "Variant (B) Conversions", 195, { min: 0 }),
    ],
    compute(v) {
      const pA = n(v.convA) / Math.max(1, n(v.visA));
      const pB = n(v.convB) / Math.max(1, n(v.visB));
      const pPool = (n(v.convA) + n(v.convB)) / Math.max(1, n(v.visA) + n(v.visB));
      const se = Math.sqrt(pPool * (1 - pPool) * (1 / Math.max(1, n(v.visA)) + 1 / Math.max(1, n(v.visB))));
      const z = se > 0 ? Math.abs(pB - pA) / se : 0;
      const lift = pA > 0 ? ((pB - pA) / pA) * 100 : 0;
      const sig = z >= 2.576 ? "99%+ Significant" : z >= 1.96 ? "95%+ Significant (Winner)" : z >= 1.645 ? "90% Confidence" : "Not Significant Yet";
      return {
        metrics: [
          { label: "Relative Lift (B vs A)", value: `${lift >= 0 ? "+" : ""}${fmtNum(lift, 1)}%`, highlight: true },
          { label: "Statistical Result", value: sig },
          { label: "Rate A vs Rate B", value: `${fmtNum(pA * 100, 2)}% vs ${fmtNum(pB * 100, 2)}%` },
          { label: "Z-Score", value: fmtNum(z, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "cpc-cpm-ctr-ad-calculator",
    hub: "seo",
    title: "CPC, CPM, CTR & CPA Digital Ad Metrics Calculator",
    description: "Calculate Cost Per Click, Cost Per Mille (1,000 impressions), Click-Through Rate, and Cost Per Lead.",
    keywords: ["cpm cpc ctr calculator", "ad metrics converter"],
    fields: [
      numField("spend", "Total Ad Spend", 25000, { min: 1, step: 500 }),
      numField("impressions", "Impressions", 200000, { min: 1, step: 5000 }),
      numField("clicks", "Clicks", 3200, { min: 0, step: 50 }),
      numField("conversions", "Conversions / Leads", 80, { min: 0 }),
    ],
    compute(v) {
      const cpm = (n(v.spend) / Math.max(1, n(v.impressions))) * 1000;
      const ctr = (n(v.clicks) / Math.max(1, n(v.impressions))) * 100;
      const cpc = n(v.spend) / Math.max(1, n(v.clicks));
      const cpa = n(v.spend) / Math.max(1, n(v.conversions));
      return {
        metrics: [
          { label: "CPC (Cost Per Click)", value: fmtNum(cpc, 2), highlight: true },
          { label: "CPM (Per 1,000 Impr.)", value: fmtNum(cpm, 2) },
          { label: "CTR", value: `${fmtNum(ctr, 2)}%` },
          { label: "CPA (Cost / Conversion)", value: fmtNum(cpa, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "email-marketing-roi-open-ctr",
    hub: "seo",
    title: "Email Campaign Open Rate, CTOR, Unsubscribe & ROI Calculator",
    description: "Compute Click-to-Open Rate (CTOR), deliverability, and net campaign ROI from list size and revenue.",
    keywords: ["email campaign roi calculator", "ctor calculator"],
    fields: [
      numField("delivered", "Emails Delivered", 10000, { min: 1 }),
      numField("opens", "Unique Opens", 3200, { min: 0 }),
      numField("clicks", "Unique Clicks", 480, { min: 0 }),
      numField("revenue", "Attributed Revenue", 45000, { min: 0, step: 500 }),
      numField("cost", "Campaign Cost", 5000, { min: 1, step: 500 }),
    ],
    compute(v) {
      const openRate = (n(v.opens) / Math.max(1, n(v.delivered))) * 100;
      const ctor = (n(v.clicks) / Math.max(1, n(v.opens))) * 100;
      const roi = ((n(v.revenue) - n(v.cost)) / Math.max(1, n(v.cost))) * 100;
      return {
        metrics: [
          { label: "Campaign ROI", value: `${fmtNum(roi, 0)}%`, highlight: true },
          { label: "Open Rate", value: `${fmtNum(openRate, 1)}%` },
          { label: "Click-to-Open (CTOR)", value: `${fmtNum(ctor, 1)}%` },
        ],
      };
    },
  }),
  calcDef({
    slug: "seo-traffic-value-funnel-calc",
    hub: "seo",
    title: "Organic SEO Traffic-to-Revenue Funnel Estimator",
    description: "Model expected leads and revenue from target monthly organic visits, CTR, lead conversion, and deal value.",
    keywords: ["seo roi funnel calculator", "organic traffic revenue"],
    fields: [
      numField("monthlyVisits", "Monthly Organic Visits", 15000, { min: 100, step: 500 }),
      numField("leadConvPct", "Visit-to-Lead Rate (%)", 2.5, { min: 0.1, max: 30, step: 0.25 }),
      numField("closePct", "Lead-to-Customer Rate (%)", 15, { min: 1, max: 100 }),
      numField("customerLtv", "Customer Value / LTV", 4000, { min: 50, step: 100 }),
    ],
    compute(v) {
      const leads = n(v.monthlyVisits) * (n(v.leadConvPct) / 100);
      const customers = leads * (n(v.closePct) / 100);
      const rev = customers * n(v.customerLtv);
      return {
        metrics: [
          { label: "Est. Monthly Organic Revenue", value: fmtNum(rev, 0), highlight: true },
          { label: "Monthly Leads", value: fmtNum(leads, 0) },
          { label: "New Customers / Month", value: fmtNum(customers, 1) },
        ],
      };
    },
  }),
  calcDef({
    slug: "affiliate-commission-payout-calc",
    hub: "seo",
    title: "Affiliate Program EPC (Earnings Per Click) & Commission Calculator",
    description: "Calculate affiliate Earnings Per Click (EPC), conversion rate, and monthly payout across tiered commissions.",
    keywords: ["affiliate epc calculator", "earnings per click"],
    fields: [
      numField("clicks", "Monthly Affiliate Link Clicks", 4000, { min: 1 }),
      numField("convPct", "Merchant Conversion Rate (%)", 3, { min: 0.1, max: 50, step: 0.5 }),
      numField("aov", "Avg Order Value", 2500, { min: 10, step: 100 }),
      numField("commPct", "Commission Rate (%)", 10, { min: 1, max: 75 }),
    ],
    compute(v) {
      const orders = n(v.clicks) * (n(v.convPct) / 100);
      const payout = orders * n(v.aov) * (n(v.commPct) / 100);
      const epc = payout / Math.max(1, n(v.clicks));
      return {
        metrics: [
          { label: "Monthly Affiliate Payout", value: fmtNum(payout, 0), highlight: true },
          { label: "Earnings Per Click (EPC)", value: fmtNum(epc, 2) },
          { label: "Referred Orders", value: fmtNum(orders, 0) },
        ],
      };
    },
  }),
];
