import { calcDef, numField, n, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "eoq-economic-order-quantity-calc",
    hub: "business",
    title: "Economic Order Quantity (EOQ) Inventory Calculator",
    description: "Find optimal order quantity Q* that minimizes combined annual ordering and inventory holding costs.",
    keywords: ["eoq calculator", "economic order quantity", "inventory optimization"],
    fields: [
      numField("demand", "Annual Demand (units/yr)", 12000, { min: 1, max: 1e9 }),
      numField("orderCost", "Fixed Cost per Order ($)", 75, { min: 0.1, max: 1e6 }),
      numField("holdCost", "Annual Holding Cost / Unit ($)", 4.5, { min: 0.01, max: 1e6, step: 0.1 }),
    ],
    compute(v) {
      const d = Math.max(1, n(v.demand, 12000));
      const s = Math.max(0.1, n(v.orderCost, 75));
      const h = Math.max(0.01, n(v.holdCost, 4.5));
      const eoq = Math.sqrt((2 * d * s) / h);
      const ordersYr = d / eoq;
      return {
        primary: { label: "Optimal Order Qty (EOQ)", value: `${fmtNum(Math.round(eoq), 0)} units` },
        metrics: [
          { label: "Orders per Year", value: fmtNum(ordersYr, 1) },
          { label: "Min Annual Order+Hold Cost", value: fmtUsd(eoq * h, 0) },
        ],
      };
    },
  }),
  calcDef({
    slug: "safety-stock-reorder-point-calc",
    hub: "business",
    title: "Safety Stock & Reorder Point (ROP) Calculator",
    description: "Calculate buffer safety stock and warehouse reorder point from daily demand, lead time, and service z-score.",
    keywords: ["safety stock calculator", "reorder point rop", "supply chain"],
    fields: [
      numField("avgDaily", "Average Daily Demand (units)", 50, { min: 0.1, max: 1e7 }),
      numField("leadDays", "Supplier Lead Time (days)", 10, { min: 0.5, max: 365 }),
      numField("stdDaily", "Daily Demand Std Dev (σ)", 12, { min: 0, max: 1e6 }),
      numField("zScore", "Service Level Z-Score (95%=1.65, 99%=2.33)", 1.65, { min: 0.5, max: 4, step: 0.05 }),
    ],
    compute(v) {
      const d = Math.max(0.1, n(v.avgDaily, 50));
      const l = Math.max(0.5, n(v.leadDays, 10));
      const sd = Math.max(0, n(v.stdDaily, 12));
      const z = Math.max(0.5, n(v.zScore, 1.65));
      const safety = z * sd * Math.sqrt(l);
      const rop = d * l + safety;
      return {
        primary: { label: "Reorder Point (ROP)", value: `${Math.ceil(rop)} units` },
        metrics: [{ label: "Safety Stock Buffer", value: `${Math.ceil(safety)} units` }],
      };
    },
  }),
  calcDef({
    slug: "inventory-turnover-dsi-calc",
    hub: "business",
    title: "Inventory Turnover & Days Sales of Inventory (DSI)",
    description: "Measure how many times inventory turns over annually and average days stock sits before selling.",
    keywords: ["inventory turnover calculator", "days sales of inventory", "retail kpi"],
    fields: [
      numField("cogs", "Annual Cost of Goods Sold ($)", 850000, { min: 1, max: 1e12 }),
      numField("avgInv", "Average Inventory Value ($)", 125000, { min: 1, max: 1e12 }),
    ],
    compute(v) {
      const turn = Math.max(1, n(v.cogs, 850000)) / Math.max(1, n(v.avgInv, 125000));
      const dsi = 365 / Math.max(0.01, turn);
      return {
        primary: { label: "Inventory Turnover", value: `${fmtNum(turn, 2)}× / yr` },
        metrics: [{ label: "Days Sales of Inventory (DSI)", value: `${fmtNum(dsi, 1)} days` }],
      };
    },
  }),
  calcDef({
    slug: "oee-overall-equipment-effectiveness-calc",
    hub: "business",
    title: "OEE (Overall Equipment Effectiveness) Manufacturing Calc",
    description: "Calculate factory OEE = Availability × Performance × Quality and compare against 85% world-class benchmark.",
    keywords: ["oee calculator", "manufacturing effectiveness", "lean production"],
    fields: [
      numField("availPct", "Availability (%)", 90, { min: 1, max: 100 }),
      numField("perfPct", "Performance (%)", 92, { min: 1, max: 100 }),
      numField("qualPct", "Quality (%)", 98, { min: 1, max: 100 }),
    ],
    compute(v) {
      const a = Math.min(100, Math.max(1, n(v.availPct, 90))) / 100;
      const p = Math.min(100, Math.max(1, n(v.perfPct, 92))) / 100;
      const q = Math.min(100, Math.max(1, n(v.qualPct, 98))) / 100;
      const oee = a * p * q * 100;
      return {
        primary: { label: "Overall Equipment Effectiveness", value: fmtPct(oee, 1) },
        metrics: [{ label: "Benchmark", value: oee >= 85 ? "World-Class (≥ 85%)" : oee >= 60 ? "Typical (60%–84%)" : "Needs Improvement (< 60%)" }],
      };
    },
  }),
  calcDef({
    slug: "littles-law-wip-cycle-time-calc",
    hub: "business",
    title: "Little's Law WIP, Throughput & Cycle Time Calculator",
    description: "Calculate average Lead/Cycle Time = WIP / Throughput for Kanban, manufacturing, and ops queues.",
    keywords: ["littles law calculator", "cycle time wip", "kanban throughput"],
    fields: [
      numField("wip", "Work in Progress (WIP items)", 24, { min: 0, max: 1e7 }),
      numField("throughput", "Throughput Rate (items/day)", 6, { min: 0.01, max: 1e7, step: 0.1 }),
    ],
    compute(v) {
      const ct = Math.max(0, n(v.wip, 24)) / Math.max(0.01, n(v.throughput, 6));
      return {
        primary: { label: "Average Cycle Time", value: `${fmtNum(ct, 2)} days` },
        metrics: [{ label: "Weekly Throughput", value: `${fmtNum(n(v.throughput, 6) * 7, 1)} items` }],
      };
    },
  }),
  calcDef({
    slug: "saas-rule-of-40-magic-number-calc",
    hub: "business",
    title: "SaaS Rule of 40 & Sales Magic Number Calculator",
    description: "Evaluate SaaS capital efficiency using Rule of 40 (YoY Growth % + EBITDA Margin %) and Magic Number.",
    keywords: ["saas rule of 40", "saas magic number", "b2b saas metrics"],
    fields: [
      numField("growthPct", "YoY ARR Growth Rate (%)", 35, { min: -50, max: 500 }),
      numField("marginPct", "EBITDA / FCF Margin (%)", 10, { min: -200, max: 90 }),
      numField("netNewArrQ", "Net New ARR This Quarter ($)", 250000, { min: -1e8, max: 1e10 }),
      numField("smPrevQ", "Prior Quarter S&M Spend ($)", 220000, { min: 1, max: 1e10 }),
    ],
    compute(v) {
      const r40 = n(v.growthPct, 35) + n(v.marginPct, 10);
      const magic = (n(v.netNewArrQ, 250000) * 4) / Math.max(1, n(v.smPrevQ, 220000));
      return {
        primary: { label: "Rule of 40 Score", value: fmtPct(r40, 1) },
        metrics: [
          { label: "SaaS Magic Number", value: fmtNum(magic, 2) },
          { label: "Signal", value: r40 >= 40 ? "Healthy (≥ 40%)" : "Below 40% target" },
        ],
      };
    },
  }),
  calcDef({
    slug: "restaurant-food-cost-menu-price-calc",
    hub: "business",
    title: "Restaurant Food Cost % & Target Menu Price Calculator",
    description: "Calculate dish food cost percentage, gross profit, and recommended menu price for a target food cost %.",
    keywords: ["food cost percentage calculator", "restaurant menu pricing", "chef cost"],
    fields: [
      numField("ingCost", "Plate Ingredient Cost ($)", 4.2, { min: 0.01, max: 10000, step: 0.1 }),
      numField("menuPrice", "Current Menu Price ($)", 16, { min: 0.1, max: 10000, step: 0.5 }),
      numField("targetPct", "Target Food Cost (%)", 28, { min: 5, max: 80 }),
    ],
    compute(v) {
      const cost = Math.max(0.01, n(v.ingCost, 4.2));
      const price = Math.max(0.1, n(v.menuPrice, 16));
      const tgt = Math.max(5, n(v.targetPct, 28)) / 100;
      return {
        primary: { label: "Actual Food Cost %", value: fmtPct((cost / price) * 100, 1) },
        metrics: [
          { label: "Recommended Price", value: fmtUsd(cost / tgt, 2) },
          { label: "Gross Profit / Dish", value: fmtUsd(price - cost, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "agriculture-fertilizer-npk-dosage-calc",
    hub: "business",
    title: "Crop Fertilizer NPK Dosage & Bag Count Calculator",
    description: "Calculate kg of Urea (46-0-0) or NPK fertilizer and 50kg bags needed per hectare from target nutrient rate.",
    keywords: ["fertilizer calculator", "npk dosage", "agriculture urea bags"],
    fields: [
      numField("areaHa", "Field Area (Hectares)", 2.5, { min: 0.01, max: 100000, step: 0.1 }),
      numField("targetKgHa", "Target Nutrient Rate (kg/ha)", 120, { min: 1, max: 2000 }),
      numField("gradePct", "Fertilizer Nutrient % (e.g. Urea=46)", 46, { min: 1, max: 100 }),
    ],
    compute(v) {
      const area = Math.max(0.01, n(v.areaHa, 2.5));
      const tgt = Math.max(1, n(v.targetKgHa, 120));
      const pct = Math.max(1, n(v.gradePct, 46)) / 100;
      const totalKg = (area * tgt) / pct;
      return {
        primary: { label: "Total Fertilizer Needed", value: `${fmtNum(totalKg, 1)} kg` },
        metrics: [{ label: "50 kg Standard Bags", value: `${Math.ceil(totalKg / 50)} bags` }],
      };
    },
  }),
  calcDef({
    slug: "livestock-feed-conversion-ratio-calc",
    hub: "business",
    title: "Livestock Feed Conversion Ratio (FCR) Calculator",
    description: "Calculate Feed Conversion Ratio (FCR) from total feed consumed and live weight gained in poultry, fish, or cattle.",
    keywords: ["fcr calculator", "feed conversion ratio", "poultry farming"],
    fields: [
      numField("feedKg", "Total Feed Consumed (kg)", 3600, { min: 1, max: 1e9 }),
      numField("gainKg", "Total Weight Gain (kg)", 2100, { min: 0.1, max: 1e9 }),
    ],
    compute(v) {
      const fcr = Math.max(1, n(v.feedKg, 3600)) / Math.max(0.1, n(v.gainKg, 2100));
      return {
        primary: { label: "Feed Conversion Ratio (FCR)", value: fmtNum(fcr, 2) },
        metrics: [{ label: "Feed Efficiency", value: `${fmtNum((1 / fcr) * 100, 1)}%` }],
      };
    },
  }),
];
