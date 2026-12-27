import { calcDef, numField, n, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

function biz2(
  slug: string,
  title: string,
  description: string,
  keywords: string[],
  aLabel: string,
  aDef: number,
  bLabel: string,
  bDef: number,
  outLabel: string,
  isPct: boolean,
  unitSuffix: string,
  fn: (a: number, b: number) => number
): CalcToolDef {
  return calcDef({
    slug,
    hub: "business",
    title,
    description,
    keywords,
    fields: [
      numField("a", aLabel, aDef, { min: -1e9, max: 1e11, step: 0.01 }),
      numField("b", bLabel, bDef, { min: 0.01, max: 1e11, step: 0.01 }),
    ],
    compute(v) {
      const val = fn(n(v.a, aDef), Math.max(0.01, n(v.b, bDef)));
      const safe = Number.isFinite(val) ? val : 0;
      return {
        primary: {
          label: outLabel,
          value: isPct ? fmtPct(safe, 2) : `${fmtNum(safe, 2)}${unitSuffix}`,
        },
        metrics: [],
      };
    },
  });
}

export const calc: CalcToolDef[] = [
  biz2("saas-quick-ratio-growth-calc", "SaaS Quick Ratio ((New + Expansion) / Churn) Calculator", "Measure SaaS growth efficiency by comparing recurring revenue added vs lost.", ["saas quick ratio", "mrr growth efficiency", "churn ratio"], "New + Expansion MRR ($)", 28000, "Churned + Contraction MRR ($)", 7000, "SaaS Quick Ratio", false, "×", (a, b) => a / b),
  biz2("saas-arr-per-employee-calc", "ARR per Employee Productivity Calculator", "Measure SaaS capital & team productivity by dividing total ARR by full-time headcount.", ["arr per employee", "saas team efficiency", "revenue per head"], "Annual Recurring Revenue ($)", 6000000, "Full-Time Employees (FTE)", 30, "ARR per Employee", false, " USD", (a, b) => a / b),
  biz2("ecommerce-average-order-value-calc", "Average Order Value (AOV) Calculator", "Calculate e-commerce Average Order Value from total store revenue and order count.", ["aov calculator", "average order value", "ecommerce kpi"], "Total Period Revenue ($)", 84500, "Total Completed Orders", 1300, "Average Order Value (AOV)", false, " USD", (a, b) => a / b),
  biz2("ecommerce-revenue-per-visitor-rpv-calc", "E-Commerce Revenue Per Visitor (RPV) Calculator", "Measure monetization efficiency per site visitor (Total Revenue ÷ Sessions).", ["rpv calculator", "revenue per visitor", "cro metric"], "Total Store Revenue ($)", 52000, "Unique Sessions / Visitors", 40000, "Revenue Per Visitor (RPV)", false, " USD", (a, b) => a / b),
  biz2("ecommerce-gmroi-inventory-return-calc", "Retail GMROI (Gross Margin Return on Inventory) Calculator", "Calculate gross margin dollars earned per dollar invested in average inventory.", ["gmroi calculator", "retail inventory return", "merchandising"], "Annual Gross Margin ($)", 240000, "Average Inventory Cost ($)", 80000, "GMROI", false, "×", (a, b) => a / b),
  biz2("ecommerce-sell-through-rate-calc", "Retail Sell-Through Rate (%) Calculator", "Calculate percentage of received inventory sold within a merchandising period.", ["sell through rate", "retail inventory velocity", "stock turnover"], "Units Sold", 680, "Units Received / Opening Stock", 850, "Sell-Through Rate", true, "", (a, b) => (a / b) * 100),
  biz2("ecommerce-weeks-of-supply-wos-calc", "Inventory Weeks of Supply (WOS) Calculator", "Estimate how many weeks current on-hand stock will last at current weekly unit velocity.", ["weeks of supply", "wos inventory", "stockout planning"], "On-Hand Units", 1400, "Avg Weekly Units Sold", 175, "Weeks of Supply", false, " weeks", (a, b) => a / b),
  biz2("ecommerce-return-rate-pct-calc", "E-Commerce Product Return Rate (%) Calculator", "Track product return percentage against total shipped orders to flag sizing or quality issues.", ["ecommerce return rate", "rto percentage", "reverse logistics"], "Returned Units", 78, "Total Shipped Units", 1200, "Return Rate", true, "", (a, b) => (a / b) * 100),
  biz2("construction-rafter-length-pitch-calc", "Roof Rafter Length (Pythagorean Run & Rise) Calculator", "Calculate sloped roof rafter length in feet/meters from horizontal run and vertical rise.", ["roof rafter length", "carpentry pitch", "framing calculator"], "Horizontal Run", 12, "Vertical Rise", 5, "Rafter Length", false, "", (a, b) => Math.hypot(a, b)),
  biz2("construction-stair-riser-count-calc", "Staircase Riser Count (Total Rise ÷ Target Riser) Calculator", "Calculate exact number of stair steps from floor-to-floor height and target riser height.", ["staircase riser calculator", "stair steps count", "carpentry stairs"], "Total Rise (inches, e.g. 108)", 108, "Target Riser Height (7.0–7.75 in)", 7.5, "Recommended Steps (Risers)", false, " steps", (a, b) => Math.round(Math.max(1, a) / Math.max(4, b))),
  biz2("construction-fence-picket-count-calc", "Fence Picket Quantity Estimator", "Calculate fence pickets needed from total fence linear length and picket+gap spacing.", ["fence picket calculator", "wood fence estimator", "carpentry"], "Total Fence Length (inches, 100ft=1200)", 1200, "Picket + Gap Width (inches)", 5.75, "Pickets Needed", false, " pickets", (a, b) => Math.ceil(Math.max(0, a) / Math.max(1, b))),
  biz2("construction-pool-volume-liters-calc", "Rectangular Swimming Pool Volume (Liters) Calculator", "Calculate swimming pool water capacity in Liters from surface area (m²) and average depth (m).", ["pool volume liters", "swimming pool water", "chlorine dosing"], "Surface Area (L × W m², e.g. 8×4=32)", 32, "Average Depth (m)", 1.5, "Pool Capacity", false, " L", (a, b) => Math.max(0, a) * Math.max(0, b) * 1000),
  biz2("construction-rainwater-harvest-liters-calc", "Roof Rainwater Harvesting Yield (Liters) Calculator", "Estimate harvestable rainwater in Liters from roof area (m²) and rainfall (mm) at 85% runoff.", ["rainwater harvesting calculator", "roof runoff liters", "water tank sizing"], "Roof Catchment Area (m²)", 120, "Rainfall (mm)", 50, "Harvestable Water (85% eff.)", false, " L", (a, b) => Math.max(0, a) * Math.max(0, b) * 0.85),
  biz2("agriculture-crop-yield-tonnes-ha-calc", "Crop Yield (Tonnes / Hectare) Calculator", "Convert harvested total crop weight (kg) and field area (hectares) into Tonnes/ha.", ["crop yield calculator", "tonnes per hectare", "farm productivity"], "Total Harvested Weight (kg)", 18500, "Harvested Area (Hectares)", 4.2, "Crop Yield", false, " t/ha", (a, b) => (Math.max(0, a) / 1000) / b),
  biz2("agriculture-poultry-fcr-feed-ratio-calc", "Livestock / Poultry Feed Conversion Ratio (FCR) Calculator", "Calculate Feed Conversion Ratio (Total Feed Consumed ÷ Total Weight Gain).", ["fcr feed conversion ratio", "poultry farming", "livestock efficiency"], "Total Feed Consumed (kg)", 3400, "Total Live Weight Gain (kg)", 2000, "Feed Conversion Ratio (FCR)", false, "", (a, b) => a / b),
  biz2("agriculture-irrigation-pump-kw-calc", "Irrigation Water Pump Shaft Power (kW) Calculator", "Estimate hydraulic pump power (ρgQH / η) from flow rate (L/s) and total head (m) at 70% efficiency.", ["irrigation pump power", "borewell kw", "water pump sizing"], "Flow Rate Q (Liters/sec)", 12, "Total Head H (meters)", 35, "Motor Power (@ 70% eff.)", false, " kW", (q, h) => (9.80665 * Math.max(0, q) * Math.max(0, h)) / 1000 / 0.7),
];
