import { calcDef, numField, n, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "saas-nrr-net-revenue-retention-calc",
    hub: "business",
    title: "SaaS Net Revenue Retention (NRR) & GRR Calculator",
    description: "Calculate Net Revenue Retention (NRR) and Gross Revenue Retention (GRR) from starting ARR, expansion, and churn.",
    keywords: ["saas nrr calculator", "net revenue retention", "grr saas metrics"],
    fields: [
      numField("startArr", "Starting ARR ($)", 1000000, { min: 1, max: 1e11 }),
      numField("expansion", "Expansion / Upsell ARR ($)", 220000, { min: 0, max: 1e11 }),
      numField("contraction", "Contraction / Downgrade ($)", 40000, { min: 0, max: 1e11 }),
      numField("churn", "Churned ARR ($)", 60000, { min: 0, max: 1e11 }),
    ],
    compute(v) {
      const sArr = Math.max(1, n(v.startArr, 1000000));
      const exp = Math.max(0, n(v.expansion, 220000));
      const con = Math.max(0, n(v.contraction, 40000));
      const chu = Math.max(0, n(v.churn, 60000));
      const nrr = ((sArr + exp - con - chu) / sArr) * 100;
      const grr = (Math.max(0, sArr - con - chu) / sArr) * 100;
      return {
        primary: { label: "Net Revenue Retention (NRR)", value: fmtPct(nrr, 1) },
        metrics: [
          { label: "Gross Revenue Retention (GRR)", value: fmtPct(grr, 1) },
          { label: "Ending Cohort ARR", value: fmtUsd(sArr + exp - con - chu, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "saas-magic-number-sales-efficiency-calc",
    hub: "business",
    title: "SaaS Sales Efficiency Magic Number Calculator",
    description: "Calculate SaaS Magic Number from quarterly net new ARR and prior-quarter sales & marketing spend.",
    keywords: ["saas magic number", "sales efficiency ratio", "b2b saas growth"],
    fields: [
      numField("qCurrArr", "Current Quarter Ending ARR ($)", 1250000, { min: 0, max: 1e11 }),
      numField("qPrevArr", "Prior Quarter Ending ARR ($)", 1050000, { min: 0, max: 1e11 }),
      numField("prevSmSpend", "Prior Quarter S&M Spend ($)", 220000, { min: 1, max: 1e10 }),
    ],
    compute(v) {
      const netNewAnnualized = (n(v.qCurrArr, 1250000) - n(v.qPrevArr, 1050000)) * 4;
      const sm = Math.max(1, n(v.prevSmSpend, 220000));
      const magic = netNewAnnualized / sm;
      return {
        primary: { label: "SaaS Magic Number", value: fmtNum(magic, 2) },
        metrics: [
          { label: "Annualized Net New ARR", value: fmtUsd(netNewAnnualized, 0) },
          { label: "Benchmark", value: magic >= 1 ? "Efficient (≥ 1.0)" : magic >= 0.75 ? "Healthy (0.75–1.0)" : "Needs tuning (< 0.75)" },
        ],
      };
    },
  }),
  calcDef({
    slug: "saas-cac-payback-months-calc",
    hub: "business",
    title: "SaaS CAC Payback Period & LTV:CAC Ratio Calculator",
    description: "Compute customer acquisition cost payback months and LTV:CAC ratio using gross-margin-adjusted ARPA.",
    keywords: ["cac payback period", "ltv cac ratio", "saas unit economics"],
    fields: [
      numField("cac", "Customer Acquisition Cost ($)", 1200, { min: 1, max: 1e8 }),
      numField("arpaMonthly", "Monthly ARPA ($)", 180, { min: 1, max: 1e7 }),
      numField("gmPct", "Gross Margin (%)", 78, { min: 1, max: 100 }),
      numField("monthlyChurnPct", "Monthly Logo Churn (%)", 2.5, { min: 0.1, max: 50, step: 0.1 }),
    ],
    compute(v) {
      const cac = Math.max(1, n(v.cac, 1200));
      const gmArpa = Math.max(1, n(v.arpaMonthly, 180)) * (Math.max(1, n(v.gmPct, 78)) / 100);
      const payback = cac / gmArpa;
      const ltv = gmArpa / Math.max(0.001, n(v.monthlyChurnPct, 2.5) / 100);
      return {
        primary: { label: "CAC Payback Period", value: `${fmtNum(payback, 1)} months` },
        metrics: [
          { label: "LTV : CAC Ratio", value: `${fmtNum(ltv / cac, 2)}×` },
          { label: "Gross-Margin LTV", value: fmtUsd(ltv, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "ecommerce-amazon-fba-margin-calc",
    hub: "business",
    title: "Amazon FBA Net Profit & Referral Fee Calculator",
    description: "Calculate Amazon seller net profit, referral fee, FBA fulfillment cost, and ACOS break-even margin.",
    keywords: ["amazon fba calculator", "fba profit margin", "ecommerce seller fees"],
    fields: [
      numField("price", "Selling Price ($)", 34.99, { min: 0.5, max: 100000 }),
      numField("cogs", "Landed Product Cost ($)", 8.5, { min: 0, max: 100000 }),
      numField("refPct", "Referral Fee (%)", 15, { min: 0, max: 45 }),
      numField("fbaFee", "FBA Pick/Pack/Ship Fee ($)", 5.4, { min: 0, max: 500 }),
      numField("ppcCost", "Ad Spend / Unit ($)", 3.5, { min: 0, max: 1000 }),
    ],
    compute(v) {
      const p = Math.max(0.5, n(v.price, 34.99));
      const ref = p * (Math.max(0, n(v.refPct, 15)) / 100);
      const profit = p - n(v.cogs, 8.5) - ref - n(v.fbaFee, 5.4) - n(v.ppcCost, 3.5);
      return {
        primary: { label: "Net Profit / Unit", value: fmtUsd(profit, 2) },
        metrics: [
          { label: "Net Margin", value: fmtPct((profit / p) * 100, 1) },
          { label: "Referral Fee", value: fmtUsd(ref, 2) },
          { label: "Break-Even ACOS (pre-PPC)", value: fmtPct(((profit + n(v.ppcCost, 3.5)) / p) * 100, 1) },
        ],
      };
    },
  }),
  calcDef({
    slug: "supply-chain-eoq-reorder-point-calc",
    hub: "business",
    title: "Inventory EOQ (Economic Order Quantity) & Reorder Point Calculator",
    description: "Optimize inventory batch size using Wilson's EOQ formula and compute safety-stock reorder point.",
    keywords: ["eoq calculator", "economic order quantity", "reorder point"],
    fields: [
      numField("annualDemand", "Annual Demand (units)", 12000, { min: 1, max: 1e9 }),
      numField("orderCost", "Fixed Cost per Order ($)", 85, { min: 1, max: 1e6 }),
      numField("holdingCost", "Annual Holding Cost / Unit ($)", 4.5, { min: 0.01, max: 1e6 }),
      numField("leadDays", "Supplier Lead Time (days)", 14, { min: 0, max: 365 }),
      numField("safetyUnits", "Safety Stock (units)", 150, { min: 0, max: 1e7 }),
    ],
    compute(v) {
      const D = Math.max(1, n(v.annualDemand, 12000));
      const S = Math.max(1, n(v.orderCost, 85));
      const H = Math.max(0.01, n(v.holdingCost, 4.5));
      const eoq = Math.round(Math.sqrt((2 * D * S) / H));
      const rop = Math.round((D / 365) * Math.max(0, n(v.leadDays, 14)) + Math.max(0, n(v.safetyUnits, 150)));
      return {
        primary: { label: "Optimal Order Qty (EOQ)", value: `${fmtNum(eoq, 0)} units` },
        metrics: [
          { label: "Reorder Point (ROP)", value: `${fmtNum(rop, 0)} units` },
          { label: "Orders / Year", value: fmtNum(D / Math.max(1, eoq), 1) },
        ],
      };
    },
  }),
  calcDef({
    slug: "startup-runway-cash-zero-calc",
    hub: "business",
    title: "Startup Cash Runway & Zero-Cash Date Calculator",
    description: "Calculate monthly net burn rate and exact months of cash runway from cash balance, revenue, and expenses.",
    keywords: ["startup runway calculator", "burn rate calculator", "cash zero months"],
    fields: [
      numField("cash", "Cash in Bank ($)", 650000, { min: 0, max: 1e11 }),
      numField("monthlyRev", "Monthly Revenue ($)", 28000, { min: 0, max: 1e10 }),
      numField("monthlyExp", "Monthly Operating Expenses ($)", 74000, { min: 0, max: 1e10 }),
    ],
    compute(v) {
      const cash = Math.max(0, n(v.cash, 650000));
      const netBurn = n(v.monthlyExp, 74000) - n(v.monthlyRev, 28000);
      if (netBurn <= 0) {
        return {
          primary: { label: "Cash Runway", value: "Cash-Flow Positive (∞)" },
          metrics: [{ label: "Monthly Net Surplus", value: fmtUsd(Math.abs(netBurn), 0) }],
        };
      }
      return {
        primary: { label: "Estimated Runway", value: `${fmtNum(cash / netBurn, 1)} months` },
        metrics: [
          { label: "Monthly Net Burn", value: fmtUsd(netBurn, 0) },
          { label: "Default-Alive Check", value: cash / netBurn >= 18 ? "18+ months buffer" : "Tight (< 18 mo)" },
        ],
      };
    },
  }),
  calcDef({
    slug: "freight-dim-weight-chargeable-calc",
    hub: "business",
    title: "Air/Courier Volumetric (DIM) Weight Calculator",
    description: "Compute dimensional weight and chargeable shipping weight from box L×W×H in cm using 5000 divisor.",
    keywords: ["volumetric weight calculator", "dim weight shipping", "courier chargeable weight"],
    fields: [
      numField("lCm", "Length (cm)", 45, { min: 1, max: 500 }),
      numField("wCm", "Width (cm)", 35, { min: 1, max: 500 }),
      numField("hCm", "Height (cm)", 25, { min: 1, max: 500 }),
      numField("actualKg", "Actual Scale Weight (kg)", 5.2, { min: 0.01, max: 5000 }),
      numField("divisor", "DIM Divisor (5000 Courier / 6000 Air)", 5000, { min: 1000, max: 10000 }),
    ],
    compute(v) {
      const dimKg = (Math.max(1, n(v.lCm)) * Math.max(1, n(v.wCm)) * Math.max(1, n(v.hCm))) / Math.max(1000, n(v.divisor, 5000));
      const actKg = Math.max(0.01, n(v.actualKg, 5.2));
      const billKg = Math.max(dimKg, actKg);
      return {
        primary: { label: "Chargeable Weight", value: `${fmtNum(billKg, 2)} kg` },
        metrics: [
          { label: "Volumetric Weight", value: `${fmtNum(dimKg, 2)} kg` },
          { label: "Billed By", value: dimKg > actKg ? "Volumetric (DIM)" : "Actual Weight" },
        ],
      };
    },
  }),
];
