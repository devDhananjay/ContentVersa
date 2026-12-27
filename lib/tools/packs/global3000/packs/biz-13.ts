import { calcDef, numField, n, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "wholesale-cost-to-msrp-retail-calc",
    hub: "business",
    title: "Wholesale Cost to MSRP & Keystone Retail Price Calc",
    description: "Calculate distributor wholesale price and 2× Keystone MSRP from unit manufacturing cost and target margins.",
    keywords: ["wholesale to msrp calculator", "keystone pricing", "retail margin"],
    fields: [
      numField("mfgCost", "Landed Unit Cost ($)", 12, { min: 0.01, max: 1e7 }),
      numField("whMarginPct", "Brand Wholesale Margin (%)", 50, { min: 5, max: 90 }),
      numField("retMarginPct", "Retailer Margin (%)", 50, { min: 5, max: 90 }),
    ],
    compute(v) {
      const c = Math.max(0.01, n(v.mfgCost, 12));
      const wh = c / (1 - Math.min(90, Math.max(5, n(v.whMarginPct, 50))) / 100);
      const msrp = wh / (1 - Math.min(90, Math.max(5, n(v.retMarginPct, 50))) / 100);
      return {
        primary: { label: "Recommended MSRP", value: fmtUsd(msrp, 2) },
        metrics: [{ label: "Wholesale Price", value: fmtUsd(wh, 2) }],
      };
    },
  }),
  calcDef({
    slug: "employee-turnover-rate-cost-calc",
    hub: "business",
    title: "Annual Employee Turnover Rate & Replacement Cost Calc",
    description: "Calculate annual workforce attrition % and estimated replacement cost from departures and average headcount.",
    keywords: ["employee turnover calculator", "hr attrition rate", "replacement cost"],
    fields: [
      numField("departures", "Employees Who Left (12 mo)", 18, { min: 0, max: 1e6 }),
      numField("avgHeadcount", "Average Headcount", 120, { min: 1, max: 1e7 }),
      numField("avgReplCost", "Avg Cost to Replace 1 Employee ($)", 15000, { min: 0, max: 1e7 }),
    ],
    compute(v) {
      const dep = Math.max(0, n(v.departures, 18));
      const hc = Math.max(1, n(v.avgHeadcount, 120));
      const rate = (dep / hc) * 100;
      return {
        primary: { label: "Annual Turnover Rate", value: fmtPct(rate, 1) },
        metrics: [{ label: "Estimated Annual Turnover Cost", value: fmtUsd(dep * Math.max(0, n(v.avgReplCost, 15000)), 0) }],
      };
    },
  }),
  calcDef({
    slug: "staircase-riser-tread-code-calc",
    hub: "business",
    title: "Staircase Step Count, Riser Height & Tread Run Calc",
    description: "Calculate optimal stair step count, riser height (~7–7.75 in), and total horizontal run from floor-to-floor height.",
    keywords: ["staircase calculator", "riser tread steps", "carpentry framing"],
    fields: [
      numField("totalRiseIn", "Total Floor-to-Floor Rise (inches)", 108, { min: 12, max: 600 }),
      numField("treadRunIn", "Tread Depth / Run (inches, std 10–11)", 10.5, { min: 8, max: 16, step: 0.5 }),
    ],
    compute(v) {
      const rise = Math.max(12, n(v.totalRiseIn, 108));
      const steps = Math.max(2, Math.round(rise / 7.25));
      const riser = rise / steps;
      const totRun = (steps - 1) * Math.max(8, n(v.treadRunIn, 10.5));
      return {
        primary: { label: "Number of Risers (Steps)", value: `${steps} steps (${fmtNum(riser, 2)} in each)` },
        metrics: [{ label: "Total Horizontal Run", value: `${fmtNum(totRun / 12, 2)} ft (${fmtNum(totRun, 1)} in)` }],
      };
    },
  }),
  calcDef({
    slug: "fence-posts-rails-pickets-calc",
    hub: "business",
    title: "Wood Fence Posts, Rails & Pickets Material Estimator",
    description: "Estimate 4×4 posts, horizontal 2×4 rails, and vertical pickets needed for any linear fence run.",
    keywords: ["fence material calculator", "wood fence posts pickets", "diy fencing"],
    fields: [
      numField("fenceLenFt", "Total Fence Length (ft)", 160, { min: 8, max: 50000 }),
      numField("postSpacingFt", "Post Spacing (ft, std 8 ft)", 8, { min: 4, max: 12 }),
      numField("picketWidthIn", "Picket Width (inches, std 5.5)", 5.5, { min: 2, max: 12, step: 0.5 }),
    ],
    compute(v) {
      const len = Math.max(8, n(v.fenceLenFt, 160));
      const bays = Math.ceil(len / Math.max(4, n(v.postSpacingFt, 8)));
      const posts = bays + 1;
      const rails = bays * 3;
      const pickets = Math.ceil((len * 12) / Math.max(2, n(v.picketWidthIn, 5.5)));
      return {
        primary: { label: "4×4 Fence Posts Needed", value: `${posts} posts` },
        metrics: [
          { label: "Horizontal 2×4 Rails (3/bay)", value: `${rails} rails` },
          { label: "Vertical Pickets", value: `${pickets} pickets` },
        ],
      };
    },
  }),
  calcDef({
    slug: "gravel-driveway-tonnage-calc",
    hub: "business",
    title: "Crushed Stone / Gravel Driveway Tonnage Calculator",
    description: "Calculate cubic yards and short tons of crushed gravel needed for driveways and walkways (~1.4 tons/yd³).",
    keywords: ["gravel tonnage calculator", "crushed stone driveway", "landscaping"],
    fields: [
      numField("lenFt", "Driveway Length (ft)", 60, { min: 5, max: 10000 }),
      numField("widFt", "Driveway Width (ft)", 12, { min: 2, max: 500 }),
      numField("depthIn", "Compacted Gravel Depth (inches)", 4, { min: 1, max: 24, step: 0.5 }),
    ],
    compute(v) {
      const cy = (Math.max(5, n(v.lenFt, 60)) * Math.max(2, n(v.widFt, 12)) * (Math.max(1, n(v.depthIn, 4)) / 12)) / 27;
      const tons = cy * 1.4;
      return {
        primary: { label: "Gravel Needed (US Short Tons)", value: `${fmtNum(tons, 2)} tons` },
        metrics: [{ label: "Volume (Cubic Yards)", value: `${fmtNum(cy, 2)} yd³` }],
      };
    },
  }),
  calcDef({
    slug: "sleep-cycle-90min-bedtime-calc",
    hub: "business",
    title: "90-Minute REM Sleep Cycle Optimal Wake-Up Calculator",
    description: "Calculate 5-cycle (7.5h) and 6-cycle (9h) sleep durations accounting for 15 minutes to fall asleep.",
    keywords: ["sleep cycle calculator", "90 minute rem sleep", "wake up time"],
    fields: [
      numField("fallAsleepMin", "Time to Fall Asleep (min)", 15, { min: 0, max: 90 }),
      numField("cycles", "Target 90-Min Cycles (5 = 7.5h, 6 = 9h)", 5, { min: 3, max: 8 }),
    ],
    compute(v) {
      const totalMin = Math.max(0, n(v.fallAsleepMin, 15)) + Math.max(3, Math.round(n(v.cycles, 5))) * 90;
      const hrs = Math.floor(totalMin / 60);
      const mins = totalMin % 60;
      return {
        primary: { label: "Total Time in Bed", value: `${hrs}h ${mins}m` },
        metrics: [{ label: "Actual Sleep Time", value: `${fmtNum((Math.max(3, Math.round(n(v.cycles, 5))) * 90) / 60, 1)} hrs` }],
      };
    },
  }),
  calcDef({
    slug: "tip-tax-bill-splitter-calc",
    hub: "business",
    title: "Restaurant Bill, Tax & Tip Per-Person Splitter",
    description: "Split a restaurant or group tab fairly per person including sales tax and custom tip percentage.",
    keywords: ["tip splitter calculator", "split restaurant bill", "dining gratuity"],
    fields: [
      numField("subtotal", "Food & Drink Subtotal ($)", 160, { min: 1, max: 1e6 }),
      numField("taxPct", "Sales Tax (%)", 8.5, { min: 0, max: 30, step: 0.25 }),
      numField("tipPct", "Tip % (on Subtotal)", 18, { min: 0, max: 50 }),
      numField("people", "Number of People", 4, { min: 1, max: 100 }),
    ],
    compute(v) {
      const sub = Math.max(1, n(v.subtotal, 160));
      const tax = sub * (Math.max(0, n(v.taxPct, 8.5)) / 100);
      const tip = sub * (Math.max(0, n(v.tipPct, 18)) / 100);
      const total = sub + tax + tip;
      const ppl = Math.max(1, Math.round(n(v.people, 4)));
      return {
        primary: { label: "Total per Person", value: fmtUsd(total / ppl, 2) },
        metrics: [
          { label: "Grand Total (incl. Tax + Tip)", value: fmtUsd(total, 2) },
          { label: "Tip Amount", value: fmtUsd(tip, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "road-trip-fuel-cost-splitter-calc",
    hub: "business",
    title: "Road Trip Fuel Cost & Passenger Split Calculator",
    description: "Calculate total fuel liters/gallons needed, trip fuel cost, and cost per passenger.",
    keywords: ["road trip fuel calculator", "gas cost splitter", "driving budget"],
    fields: [
      numField("distKm", "Round-Trip Distance (km)", 650, { min: 1, max: 50000 }),
      numField("lPer100Km", "Vehicle Consumption (L / 100 km)", 7.5, { min: 1, max: 40, step: 0.5 }),
      numField("fuelPriceL", "Fuel Price ($/Liter)", 1.45, { min: 0.1, max: 10, step: 0.05 }),
      numField("passengers", "Passengers Splitting Cost", 3, { min: 1, max: 50 }),
    ],
    compute(v) {
      const liters = (Math.max(1, n(v.distKm, 650)) / 100) * Math.max(1, n(v.lPer100Km, 7.5));
      const cost = liters * Math.max(0.1, n(v.fuelPriceL, 1.45));
      const ppl = Math.max(1, Math.round(n(v.passengers, 3)));
      return {
        primary: { label: "Fuel Cost per Person", value: fmtUsd(cost / ppl, 2) },
        metrics: [
          { label: "Total Fuel Cost", value: fmtUsd(cost, 2) },
          { label: "Total Fuel Used", value: `${fmtNum(liters, 1)} L` },
        ],
      };
    },
  }),
];
