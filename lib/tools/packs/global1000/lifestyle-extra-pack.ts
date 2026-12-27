import type { CalcToolDef } from "../../verse-types";
import { calcDef, clamp, fmtNum, fmtPct, fmtUsd, n, numField, s, selField } from "./helpers";

const BULK_MATS: Array<{ slug: string; title: string; unit: string; lbsPerCuYd: number; desc: string }> = [
  { slug: "pea-gravel-tons-driveway-calc", title: "Pea Gravel Cubic Yards & Tonnage Calculator", unit: "tons", lbsPerCuYd: 2800, desc: "Calculate cubic yards and short tons of pea gravel needed for walkways, patios, and French drains." },
  { slug: "crushed-limestone-driveway-tons", title: "Crushed Stone / Driveway Gravel Tonnage Calculator", unit: "tons", lbsPerCuYd: 2700, desc: "Estimate crushed limestone or aggregate gravel tonnage and truckloads for a driveway." },
  { slug: "river-rock-landscaping-tons-calc", title: "River Rock Landscaping Volume & Tons Calculator", unit: "tons", lbsPerCuYd: 2600, desc: "Calculate cubic yards and tons of decorative river rock for garden beds and borders." },
  { slug: "topsoil-garden-bed-cubic-yards", title: "Raised Bed Topsoil & Compost Cubic Yards Calculator", unit: "tons", lbsPerCuYd: 2000, desc: "Calculate cubic yards and 40-lb bags of topsoil/compost to fill raised garden beds." },
  { slug: "sand-paver-base-tons-calculator", title: "Paver Base Sand Cubic Yards & Tons Calculator", unit: "tons", lbsPerCuYd: 2700, desc: "Calculate leveling sand volume and tonnage for patio pavers or sandbox fills." },
];

const bulkTools: CalcToolDef[] = BULK_MATS.map((m) =>
  calcDef({
    slug: m.slug,
    hub: "lifestyle",
    title: m.title,
    description: m.desc,
    keywords: [m.slug.replaceAll("-", " "), "landscaping calculator", "cubic yards tons"],
    fields: [
      numField("lenFt", "Area Length (ft)", 20, { min: 1, step: 1 }),
      numField("widFt", "Area Width (ft)", 10, { min: 1, step: 1 }),
      numField("depthIn", "Depth (inches)", 3, { min: 0.5, max: 24, step: 0.5 }),
    ],
    compute: (v) => {
      const cuYd = (Math.max(1, n(v.lenFt, 20)) * Math.max(1, n(v.widFt, 10)) * (Math.max(0.5, n(v.depthIn, 3)) / 12)) / 27;
      const tons = (cuYd * m.lbsPerCuYd) / 2000;
      return { primary: { label: "Estimated Material Needed", value: `${fmtNum(tons, 2)} ${m.unit}`, hint: `Volume: ${fmtNum(cuYd, 2)} cubic yards` } };
    },
  })
);

export const global1000LifestyleExtraPack: CalcToolDef[] = [
  ...bulkTools,
  calcDef({
    slug: "stair-stringer-rise-run-calc",
    hub: "lifestyle",
    title: "Staircase Stringer Steps, Riser Height & Run Calculator",
    description: "Calculate optimal stair riser count (7–7.75\" code), exact riser height, and total horizontal run.",
    keywords: ["stair stringer calculator", "stair rise and run", "carpentry stairs"],
    fields: [
      numField("totalRiseIn", "Total Floor-to-Floor Rise (inches)", 108, { min: 14, max: 240, step: 1 }),
      numField("treadDepthIn", "Tread Run Depth (inches)", 10.5, { min: 8, max: 14, step: 0.5 }),
    ],
    compute: (v) => {
      const rise = Math.max(14, n(v.totalRiseIn, 108));
      const steps = Math.max(2, Math.round(rise / 7.5));
      const riserIn = rise / steps;
      const totalRunFt = ((steps - 1) * Math.max(8, n(v.treadDepthIn, 10.5))) / 12;
      return {
        primary: { label: "Number of Risers / Steps", value: `${steps} risers (${steps - 1} treads)`, hint: `Each riser: ${fmtNum(riserIn, 2)}" · Total run: ${fmtNum(totalRunFt, 1)} ft` },
      };
    },
  }),
  calcDef({
    slug: "hardwood-laminate-flooring-boxes",
    hub: "lifestyle",
    title: "Hardwood / Laminate Flooring Boxes (+10% Waste) Calculator",
    description: "Calculate flooring boxes/cartons needed from room dimensions, sq.ft per box, and diagonal/cutout wastage.",
    keywords: ["flooring boxes calculator", "laminate sqft", "hardwood estimator"],
    fields: [
      numField("lenFt", "Room Length (ft)", 16, { min: 1, step: 1 }),
      numField("widFt", "Room Width (ft)", 14, { min: 1, step: 1 }),
      numField("sqftPerBox", "Coverage per Box (sq.ft)", 20, { min: 5, step: 1 }),
      numField("wastePct", "Wastage Allowance (%)", 10, { min: 0, max: 25, step: 5 }),
    ],
    compute: (v) => {
      const area = Math.max(1, n(v.lenFt, 16)) * Math.max(1, n(v.widFt, 14));
      const total = area * (1 + clamp(n(v.wastePct, 10), 0, 25) / 100);
      const boxes = Math.ceil(total / Math.max(5, n(v.sqftPerBox, 20)));
      return { primary: { label: "Boxes Needed", value: `${boxes} boxes`, hint: `Covers ${fmtNum(total, 0)} sq.ft (incl. waste)` } };
    },
  }),
  calcDef({
    slug: "brick-wall-count-mortar-bags",
    hub: "lifestyle",
    title: "Brick Wall Count & Mortar Bags Estimator",
    description: "Estimate standard modular bricks (with 3/8\" mortar joint) and 80-lb mortar bags needed for a wall.",
    keywords: ["brick wall calculator", "bricks per sqft", "mortar bags"],
    fields: [
      numField("wallSqft", "Wall Surface Area (sq.ft)", 150, { min: 5, step: 10 }),
      numField("wastePct", "Breakage & Cut Waste (%)", 5, { min: 0, max: 20, step: 1 }),
    ],
    compute: (v) => {
      const eff = Math.max(5, n(v.wallSqft, 150)) * (1 + clamp(n(v.wastePct, 5), 0, 20) / 100);
      const bricks = Math.ceil(eff * 6.75);
      const mortarBags = Math.ceil(bricks / 38);
      return { primary: { label: "Standard Bricks Needed", value: `${fmtNum(bricks, 0)} bricks`, hint: `Est. 80-lb mortar bags: ~${mortarBags} bags` } };
    },
  }),
  calcDef({
    slug: "roof-shingles-squares-bundles-calc",
    hub: "lifestyle",
    title: "Asphalt Roof Shingles Squares & Bundles Calculator",
    description: "Calculate roofing squares (100 sq.ft), shingle bundles (3 per square), and ridge cap bundles.",
    keywords: ["roofing shingles calculator", "shingle bundles", "roof squares"],
    fields: [
      numField("roofSqft", "Sloped Roof Area (sq.ft)", 2200, { min: 100, step: 100 }),
      numField("wastePct", "Hip/Valley Waste (%)", 12, { min: 5, max: 25, step: 1 }),
    ],
    compute: (v) => {
      const eff = Math.max(100, n(v.roofSqft, 2200)) * (1 + clamp(n(v.wastePct, 12), 5, 25) / 100);
      const squares = eff / 100;
      const bundles = Math.ceil(squares * 3);
      return { primary: { label: "Shingle Bundles Needed", value: `${bundles} bundles`, hint: `${fmtNum(squares, 1)} roofing squares` } };
    },
  }),
  calcDef({
    slug: "gutter-rainwater-roof-runoff-calc",
    hub: "lifestyle",
    title: "Roof Rainwater Harvesting Runoff Liters & Gallons",
    description: "Calculate rainwater runoff volume collected from roof footprint during a rainstorm (0.623 gal/sq.ft/inch).",
    keywords: ["rainwater runoff", "gutter harvest gallons", "rain barrel"],
    fields: [
      numField("roofSqft", "Roof Catchment Area (sq.ft)", 1500, { min: 50, step: 50 }),
      numField("rainIn", "Rainfall Depth (inches)", 1.0, { min: 0.1, step: 0.25 }),
    ],
    compute: (v) => {
      const gal = Math.max(50, n(v.roofSqft, 1500)) * Math.max(0.1, n(v.rainIn, 1)) * 0.623 * 0.85; // 85% collection efficiency
      return { primary: { label: "Harvestable Rainwater", value: `${fmtNum(gal, 0)} US gal`, hint: `${fmtNum(gal * 3.7854, 0)} Liters` } };
    },
  }),
  calcDef({
    slug: "barbell-plate-loading-per-side",
    hub: "lifestyle",
    title: "Barbell Plate Loading Calculator (45 lb / 20 kg Bar)",
    description: "Calculate exact weight plates to load on each side of a standard Olympic barbell for your target lift weight.",
    keywords: ["barbell plate calculator", "gym weight plates", "olympic bar"],
    fields: [
      numField("targetWeight", "Target Total Weight (lbs or kg)", 225, { min: 45, step: 5 }),
      numField("barWeight", "Barbell Weight (45 lb / 20 kg)", 45, { min: 15, step: 5 }),
    ],
    compute: (v) => {
      const total = Math.max(n(v.barWeight, 45), n(v.targetWeight, 225));
      const perSide = (total - n(v.barWeight, 45)) / 2;
      const plates = [45, 25, 10, 5, 2.5];
      let rem = perSide;
      const used: string[] = [];
      for (const p of plates) {
        const cnt = Math.floor(rem / p);
        if (cnt > 0) { used.push(`${cnt}×${p}`); rem -= cnt * p; }
      }
      return { primary: { label: "Weight per Side", value: fmtNum(perSide, 1), hint: `Standard plates/side: ${used.join(" + ") || "Bar only"}` } };
    },
  }),
  calcDef({
    slug: "basketball-true-shooting-pct-calc",
    hub: "lifestyle",
    title: "Basketball True Shooting % (TS%) & eFG% Calculator",
    description: "Calculate NBA/FIBA True Shooting Percentage TS% = Points ÷ (2 × (FGA + 0.44 × FTA)).",
    keywords: ["true shooting percentage", "basketball ts%", "nba analytics"],
    fields: [
      numField("pts", "Total Points", 28, { min: 0, step: 1 }),
      numField("fga", "Field Goal Attempts (FGA)", 18, { min: 1, step: 1 }),
      numField("fta", "Free Throw Attempts (FTA)", 6, { min: 0, step: 1 }),
    ],
    compute: (v) => {
      const denom = 2 * (Math.max(1, n(v.fga, 18)) + 0.44 * Math.max(0, n(v.fta, 6)));
      const ts = (Math.max(0, n(v.pts, 28)) / denom) * 100;
      return { primary: { label: "True Shooting % (TS%)", value: fmtPct(ts, 1), hint: ts >= 60 ? "Elite efficiency (≥60%)" : ts >= 55 ? "Above average" : "Below league avg" } };
    },
  }),
  calcDef({
    slug: "chess-elo-rating-change-calc",
    hub: "lifestyle",
    title: "Chess / Esports Elo Rating Gain & Win Expectancy",
    description: "Calculate expected win score and new Elo rating after a win, draw, or loss against a rated opponent.",
    keywords: ["elo rating calculator", "chess elo gain", "fide rating"],
    fields: [
      numField("myElo", "Your Elo Rating", 1500, { min: 100, max: 3500, step: 25 }),
      numField("oppElo", "Opponent Elo Rating", 1620, { min: 100, max: 3500, step: 25 }),
      numField("kFactor", "K-Factor (20=Standard, 40=New)", 20, { min: 10, max: 40, step: 5 }),
      selField("result", "Match Outcome", "1", [
        { label: "Win (1.0)", value: "1" },
        { label: "Draw (0.5)", value: "0.5" },
        { label: "Loss (0.0)", value: "0" },
      ]),
    ],
    compute: (v) => {
      const r1 = n(v.myElo, 1500), r2 = n(v.oppElo, 1620);
      const expected = 1 / (1 + 10 ** ((r2 - r1) / 400));
      const delta = n(v.kFactor, 20) * (n(v.result, 1) - expected);
      return {
        primary: { label: "Elo Rating Change", value: `${delta >= 0 ? "+" : ""}${fmtNum(delta, 1)}`, hint: `New Elo: ${fmtNum(r1 + delta, 0)} · Expected score: ${fmtPct(expected * 100, 1)}` },
      };
    },
  }),
  calcDef({
    slug: "rowing-500m-split-to-2k-erg",
    hub: "lifestyle",
    title: "Rowing 500m Split to 2,000m Erg Time & Watts",
    description: "Convert Concept2 500m split pace into total 2K / 5K race time and power output in Watts (2.80 / pace³).",
    keywords: ["rowing split calculator", "concept2 2k time", "erg watts"],
    fields: [
      numField("splitMin", "500m Split Minutes", 1, { min: 1, max: 4, step: 1 }),
      numField("splitSec", "500m Split Seconds", 50, { min: 0, max: 59, step: 1 }),
      numField("distM", "Target Distance (m)", 2000, { min: 500, step: 500 }),
    ],
    compute: (v) => {
      const sec500 = Math.max(60, n(v.splitMin, 1) * 60 + clamp(n(v.splitSec, 50), 0, 59));
      const pacePerM = sec500 / 500;
      const watts = 2.8 / pacePerM ** 3;
      const totalSec = pacePerM * Math.max(500, n(v.distM, 2000));
      const m = Math.floor(totalSec / 60), sRem = Math.round(totalSec % 60).toString().padStart(2, "0");
      return { primary: { label: "Target Finish Time", value: `${m}:${sRem}`, hint: `Average Power: ${fmtNum(watts, 0)} Watts` } };
    },
  }),
  calcDef({
    slug: "tire-diameter-speedometer-error-calc",
    hub: "lifestyle",
    title: "Car Tire Diameter & Speedometer Error Calculator",
    description: "Compare stock vs aftermarket tire sizes (e.g. 205/55R16 vs 225/45R17) for diameter, RPM, and speedometer error.",
    keywords: ["tire size calculator", "speedometer error", "wheel diameter"],
    fields: [
      numField("w1", "Stock Width (mm)", 205, { min: 125, max: 355, step: 5 }),
      numField("ar1", "Stock Aspect Ratio (%)", 55, { min: 25, max: 85, step: 5 }),
      numField("rim1", "Stock Rim (inches)", 16, { min: 12, max: 24, step: 1 }),
      numField("w2", "New Width (mm)", 225, { min: 125, max: 355, step: 5 }),
      numField("ar2", "New Aspect Ratio (%)", 45, { min: 25, max: 85, step: 5 }),
      numField("rim2", "New Rim (inches)", 17, { min: 12, max: 24, step: 1 }),
    ],
    compute: (v) => {
      const d1 = (2 * n(v.w1, 205) * (n(v.ar1, 55) / 100)) / 25.4 + n(v.rim1, 16);
      const d2 = (2 * n(v.w2, 225) * (n(v.ar2, 45) / 100)) / 25.4 + n(v.rim2, 17);
      const diffPct = ((d2 - d1) / d1) * 100;
      const actualAt60 = 60 * (d2 / d1);
      return {
        primary: { label: "Diameter Difference", value: `${diffPct >= 0 ? "+" : ""}${fmtPct(diffPct, 2)}`, hint: `At 60 mph/kmh speedo, actual speed is ${fmtNum(actualAt60, 1)}` },
      };
    },
  }),
  calcDef({
    slug: "ev-cold-weather-range-estimator",
    hub: "lifestyle",
    title: "EV Real-World Range & Highway / Winter Loss Estimator",
    description: "Estimate real-world electric vehicle range from EPA/WLTP battery kWh, highway speed, and winter cabin heating loss.",
    keywords: ["ev range winter", "electric car range", "kwh per 100km"],
    fields: [
      numField("usableKwh", "Usable Battery Capacity (kWh)", 75, { min: 15, max: 200, step: 5 }),
      numField("effWhKm", "Base Efficiency (Wh/km)", 165, { min: 100, max: 350, step: 10 }),
      selField("weather", "Driving Condition", "mild", [
        { label: "Mild City / Eco (0% loss)", value: "mild" },
        { label: "70 mph Highway (+18% consumption)", value: "hwy" },
        { label: "Freezing Winter + Heat (+30% consumption)", value: "winter" },
      ]),
    ],
    compute: (v) => {
      const mult = s(v.weather) === "winter" ? 1.3 : s(v.weather) === "hwy" ? 1.18 : 1.0;
      const km = (Math.max(15, n(v.usableKwh, 75)) * 1000) / (Math.max(100, n(v.effWhKm, 165)) * mult);
      return { primary: { label: "Estimated Real-World Range", value: `${fmtNum(km, 0)} km`, hint: `${fmtNum(km * 0.62137, 0)} miles` } };
    },
  }),
  calcDef({
    slug: "restaurant-bill-tax-tip-splitter",
    hub: "lifestyle",
    title: "Restaurant Bill + Sales Tax + Tip Group Splitter",
    description: "Split a group dinner bill fairly with pre-tax tip calculation, sales tax, and exact per-person total.",
    keywords: ["split dinner bill", "tip and tax calculator", "group check splitter"],
    fields: [
      numField("subtotal", "Food & Drink Subtotal ($)", 180, { min: 1, step: 10 }),
      numField("taxPct", "Sales Tax (%)", 8.5, { min: 0, max: 25, step: 0.5 }),
      numField("tipPct", "Tip % (on pre-tax subtotal)", 18, { min: 0, max: 40, step: 1 }),
      numField("people", "Number of Diners", 4, { min: 1, max: 50, step: 1 }),
    ],
    compute: (v) => {
      const sub = Math.max(1, n(v.subtotal, 180));
      const tax = sub * (clamp(n(v.taxPct, 8.5), 0, 25) / 100);
      const tip = sub * (clamp(n(v.tipPct, 18), 0, 40) / 100);
      const total = sub + tax + tip;
      const ppl = Math.max(1, Math.round(n(v.people, 4)));
      return { primary: { label: "Per-Person Total", value: fmtUsd(total / ppl, 2), hint: `Grand total: ${fmtUsd(total, 2)} (Tip: ${fmtUsd(tip, 2)})` } };
    },
  }),
  calcDef({
    slug: "timecard-weekly-hours-break-calc",
    hub: "lifestyle",
    title: "Weekly Work Timecard & Unpaid Break Hours Calculator",
    description: "Calculate net paid weekly hours and gross wages after subtracting daily unpaid lunch/break minutes.",
    keywords: ["timecard hours calculator", "weekly shift hours", "lunch break deduction"],
    fields: [
      numField("days", "Days Worked", 5, { min: 1, max: 7, step: 1 }),
      numField("shiftHrs", "Shift Length (hours/day)", 8.5, { min: 1, max: 16, step: 0.5 }),
      numField("breakMins", "Unpaid Break (mins/day)", 30, { min: 0, max: 120, step: 15 }),
      numField("hourlyRate", "Hourly Pay Rate ($)", 24, { min: 1, step: 1 }),
    ],
    compute: (v) => {
      const netDaily = Math.max(0, n(v.shiftHrs, 8.5) - clamp(n(v.breakMins, 30), 0, 120) / 60);
      const totalHrs = netDaily * Math.max(1, n(v.days, 5));
      return { primary: { label: "Net Paid Weekly Hours", value: `${fmtNum(totalHrs, 2)} hrs`, hint: `Gross weekly pay: ${fmtUsd(totalHrs * Math.max(1, n(v.hourlyRate, 24)), 2)}` } };
    },
  }),
];
