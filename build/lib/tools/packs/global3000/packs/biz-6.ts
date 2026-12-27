import { calcDef, numField, n, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "ecommerce-dropshipping-net-margin-calc",
    hub: "business",
    title: "Dropshipping Store Net Profit & ROAS Break-Even Calculator",
    description: "Calculate net profit per order after supplier cost, shipping, payment fees, and ad CPA.",
    keywords: ["dropshipping profit calculator", "breakeven roas", "shopify cpa"],
    fields: [
      numField("price", "Store Retail Price ($)", 49.99, { min: 1, max: 100000 }),
      numField("supplierShip", "Supplier + Shipping Cost ($)", 16.5, { min: 0, max: 100000 }),
      numField("adCpa", "Ad Cost / Purchase ($)", 14, { min: 0, max: 100000 }),
      numField("feePct", "Payment Fee (%)", 3.2, { min: 0, max: 20, step: 0.1 }),
    ],
    compute(v) {
      const p = Math.max(1, n(v.price, 49.99));
      const fees = p * (Math.max(0, n(v.feePct, 3.2)) / 100) + 0.3;
      const preAd = p - Math.max(0, n(v.supplierShip, 16.5)) - fees;
      const net = preAd - Math.max(0, n(v.adCpa, 14));
      const beRoas = preAd > 0 ? p / preAd : 0;
      return {
        primary: { label: "Net Profit / Order", value: fmtUsd(net, 2) },
        metrics: [
          { label: "Break-Even ROAS", value: `${fmtNum(beRoas, 2)}×` },
          { label: "Net Margin", value: fmtPct((net / p) * 100, 1) },
        ],
      };
    },
  }),
  calcDef({
    slug: "print-on-demand-pod-profit-calc",
    hub: "business",
    title: "Print-on-Demand (POD) Apparel Profit Margin Calculator",
    description: "Calculate net profit per t-shirt or hoodie after Printful/Printify base cost, shipping, and marketplace fee.",
    keywords: ["print on demand calculator", "pod profit margin", "printify etsy"],
    fields: [
      numField("retail", "Customer Paid Price ($)", 29.99, { min: 1, max: 10000 }),
      numField("podBase", "POD Print + Shipping Cost ($)", 14.2, { min: 0, max: 10000 }),
      numField("mktFeePct", "Store/Marketplace Fee (%)", 9.5, { min: 0, max: 40, step: 0.5 }),
    ],
    compute(v) {
      const r = Math.max(1, n(v.retail, 29.99));
      const fee = r * (Math.max(0, n(v.mktFeePct, 9.5)) / 100) + 0.45;
      const profit = r - Math.max(0, n(v.podBase, 14.2)) - fee;
      return {
        primary: { label: "Net Profit / Item", value: fmtUsd(profit, 2) },
        metrics: [{ label: "Net Margin", value: fmtPct((profit / r) * 100, 1) }],
      };
    },
  }),
  calcDef({
    slug: "subscription-box-cohort-ltv-calc",
    hub: "business",
    title: "Subscription Box Churn & Gross-Margin LTV Calculator",
    description: "Estimate subscriber lifespan and gross-margin Lifetime Value (LTV) for monthly subscription boxes.",
    keywords: ["subscription box ltv", "monthly churn lifespan", "dtc subscription"],
    fields: [
      numField("boxPrice", "Monthly Box Price ($)", 39, { min: 1, max: 5000 }),
      numField("gmPct", "Gross Margin (%)", 55, { min: 1, max: 100 }),
      numField("churnPct", "Monthly Churn Rate (%)", 8.5, { min: 0.5, max: 80, step: 0.5 }),
    ],
    compute(v) {
      const lifeMo = 1 / Math.max(0.005, n(v.churnPct, 8.5) / 100);
      const ltv = Math.max(1, n(v.boxPrice, 39)) * (Math.max(1, n(v.gmPct, 55)) / 100) * lifeMo;
      return {
        primary: { label: "Gross-Margin Subscriber LTV", value: fmtUsd(ltv, 0) },
        metrics: [{ label: "Avg Subscriber Lifespan", value: `${fmtNum(lifeMo, 1)} months` }],
      };
    },
  }),
  calcDef({
    slug: "construction-mulch-topsoil-cubic-yards-calc",
    hub: "business",
    title: "Landscaping Mulch / Topsoil Cubic Yards & Bags Calculator",
    description: "Calculate cubic yards and 2 cu.ft. bags of mulch, topsoil, or gravel needed for garden beds.",
    keywords: ["mulch cubic yards calculator", "topsoil bags estimator", "landscaping"],
    fields: [
      numField("sqFt", "Bed Area (sq ft)", 400, { min: 1, max: 1000000 }),
      numField("depthIn", "Depth (inches)", 3, { min: 0.5, max: 36, step: 0.5 }),
    ],
    compute(v) {
      const cf = Math.max(1, n(v.sqFt, 400)) * (Math.max(0.5, n(v.depthIn, 3)) / 12);
      const cy = cf / 27;
      const bags2cf = Math.ceil(cf / 2);
      return {
        primary: { label: "Bulk Volume Needed", value: `${fmtNum(cy, 2)} yd³` },
        metrics: [{ label: "2 cu.ft. Retail Bags", value: `${bags2cf} bags` }],
      };
    },
  }),
  calcDef({
    slug: "construction-asphalt-tonnage-calc",
    hub: "business",
    title: "Hot Mix Asphalt Paving Tonnage Calculator",
    description: "Estimate compacted hot-mix asphalt tonnage needed for driveways and parking lots from area, depth, and density.",
    keywords: ["asphalt tonnage calculator", "hot mix asphalt", "driveway paving estimator"],
    fields: [
      numField("areaSqFt", "Paving Area (sq ft)", 1200, { min: 10, max: 1000000 }),
      numField("depthIn", "Compacted Depth (inches)", 3, { min: 1, max: 18, step: 0.5 }),
      numField("densityLbFt3", "Asphalt Density (lb/ft³, avg 145)", 145, { min: 120, max: 165 }),
    ],
    compute(v) {
      const cf = Math.max(10, n(v.areaSqFt, 1200)) * (Math.max(1, n(v.depthIn, 3)) / 12);
      const tons = (cf * Math.max(120, n(v.densityLbFt3, 145))) / 2000;
      const metricTonnes = tons * 0.907185;
      return {
        primary: { label: "Asphalt Needed (US Short Tons)", value: `${fmtNum(tons, 2)} tons` },
        metrics: [
          { label: "Metric Tonnes", value: `${fmtNum(metricTonnes, 2)} t` },
          { label: "Compacted Volume", value: `${fmtNum(cf, 1)} ft³` },
        ],
      };
    },
  }),
  calcDef({
    slug: "hvac-duct-airflow-velocity-fpm-calc",
    hub: "business",
    title: "HVAC Round Duct Airflow Velocity (FPM) Calculator",
    description: "Calculate air velocity in Feet/Min (FPM) inside a round HVAC duct from CFM and duct diameter.",
    keywords: ["hvac duct velocity", "cfm round duct", "airflow fpm"],
    fields: [
      numField("cfm", "Airflow (CFM)", 400, { min: 10, max: 100000 }),
      numField("diamIn", "Duct Diameter (inches)", 10, { min: 3, max: 72 }),
    ],
    compute(v) {
      const rFt = Math.max(3, n(v.diamIn, 10)) / 24;
      const areaFt2 = Math.PI * rFt * rFt;
      const fpm = Math.max(10, n(v.cfm, 400)) / areaFt2;
      return {
        primary: { label: "Duct Air Velocity", value: `${fmtNum(fpm, 0)} FPM` },
        metrics: [{ label: "Velocity (m/s)", value: `${fmtNum(fpm * 0.00508, 2)} m/s` }],
      };
    },
  }),
];
