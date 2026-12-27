import { calcDef, numField, n, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "ecommerce-cart-abandonment-recovery-calc",
    hub: "business",
    title: "Cart Abandonment Recovery Email Revenue Calculator",
    description: "Estimate recovered monthly e-commerce revenue from abandoned checkouts, recovery rate %, and average order value.",
    keywords: ["cart abandonment calculator", "ecommerce recovery", "shopify email roi"],
    fields: [
      numField("abandonedMo", "Abandoned Checkouts / Month", 800, { min: 1, max: 1e8 }),
      numField("aov", "Average Order Value ($)", 85, { min: 1, max: 100000 }),
      numField("recoveryPct", "Email Flow Recovery Rate (%)", 12, { min: 0.5, max: 60, step: 0.5 }),
    ],
    compute(v) {
      const recOrders = Math.max(1, n(v.abandonedMo, 800)) * (Math.max(0.5, n(v.recoveryPct, 12)) / 100);
      const rev = recOrders * Math.max(1, n(v.aov, 85));
      return {
        primary: { label: "Recovered Monthly Revenue", value: fmtUsd(rev, 0) },
        metrics: [{ label: "Recovered Orders / Mo", value: `${Math.round(recOrders)} orders` }],
      };
    },
  }),
  calcDef({
    slug: "air-freight-chargeable-weight-kg-calc",
    hub: "business",
    title: "Air Freight Chargeable Weight (6000 cm³/kg) Calculator",
    description: "Calculate IATA air cargo volumetric weight (L×W×H cm / 6000) vs gross weight across multiple cartons.",
    keywords: ["air freight chargeable weight", "iata volumetric weight", "cargo logistics"],
    fields: [
      numField("lenCm", "Carton Length (cm)", 60, { min: 1, max: 500 }),
      numField("widCm", "Carton Width (cm)", 40, { min: 1, max: 500 }),
      numField("hgtCm", "Carton Height (cm)", 40, { min: 1, max: 500 }),
      numField("grossKg", "Actual Gross Weight / Carton (kg)", 12, { min: 0.1, max: 5000 }),
      numField("cartons", "Number of Cartons", 10, { min: 1, max: 10000 }),
    ],
    compute(v) {
      const qty = Math.max(1, Math.round(n(v.cartons, 10)));
      const volKg = ((Math.max(1, n(v.lenCm, 60)) * Math.max(1, n(v.widCm, 40)) * Math.max(1, n(v.hgtCm, 40))) / 6000) * qty;
      const actKg = Math.max(0.1, n(v.grossKg, 12)) * qty;
      return {
        primary: { label: "Chargeable Weight", value: `${fmtNum(Math.max(volKg, actKg), 1)} kg` },
        metrics: [
          { label: "Total Volumetric Weight", value: `${fmtNum(volKg, 1)} kg` },
          { label: "Total Actual Weight", value: `${fmtNum(actKg, 1)} kg` },
        ],
      };
    },
  }),
  calcDef({
    slug: "employee-bradford-factor-absenteeism-calc",
    hub: "business",
    title: "HR Bradford Factor Absenteeism Score Calculator",
    description: "Calculate the HR Bradford Factor (S² × D) from separate absence spells S and total days absent D.",
    keywords: ["bradford factor calculator", "hr absenteeism", "attendance score"],
    fields: [
      numField("spells", "Separate Absence Spells (S)", 4, { min: 0, max: 365 }),
      numField("days", "Total Days Absent (D)", 10, { min: 0, max: 365 }),
    ],
    compute(v) {
      const s = Math.max(0, Math.round(n(v.spells, 4)));
      const d = Math.max(0, Math.round(n(v.days, 10)));
      const score = s * s * d;
      const tier = score >= 450 ? "Critical (≥ 450)" : score >= 200 ? "High Concern (200–449)" : score >= 50 ? "Monitor (50–199)" : "Normal (< 50)";
      return {
        primary: { label: "Bradford Factor Score", value: fmtNum(score, 0) },
        metrics: [{ label: "HR Review Tier", value: tier }],
      };
    },
  }),
  calcDef({
    slug: "home-paint-gallons-liters-calc",
    hub: "business",
    title: "Interior Wall Paint Gallons / Liters & Coats Calculator",
    description: "Estimate paint needed after subtracting doors and windows, accounting for 2 coats (~350 sq ft/gal).",
    keywords: ["paint calculator", "gallons of paint needed", "wall painting diy"],
    fields: [
      numField("wallSqFt", "Gross Wall Area (sq ft)", 600, { min: 20, max: 100000 }),
      numField("openingsSqFt", "Doors & Windows Area (sq ft)", 60, { min: 0, max: 50000 }),
      numField("coats", "Number of Coats", 2, { min: 1, max: 5 }),
    ],
    compute(v) {
      const net = Math.max(10, n(v.wallSqFt, 600) - Math.max(0, n(v.openingsSqFt, 60)));
      const gals = (net * Math.max(1, n(v.coats, 2))) / 350;
      return {
        primary: { label: "Paint Needed (US Gallons)", value: `${fmtNum(gals, 2)} gal` },
        metrics: [
          { label: "Liters Equivalent", value: `${fmtNum(gals * 3.78541, 1)} L` },
          { label: "Net Paintable Area", value: `${fmtNum(net, 0)} sq ft` },
        ],
      };
    },
  }),
  calcDef({
    slug: "tile-flooring-boxes-waste-calc",
    hub: "business",
    title: "Floor & Wall Tile Boxes + 10% Cut-Waste Calculator",
    description: "Calculate total square footage and cartons of ceramic/porcelain tile needed including cut breakage allowance.",
    keywords: ["tile calculator", "flooring boxes", "ceramic tile waste"],
    fields: [
      numField("areaSqFt", "Room Area (sq ft)", 240, { min: 5, max: 100000 }),
      numField("boxSqFt", "Coverage per Box (sq ft)", 15, { min: 1, max: 100 }),
      numField("wastePct", "Cut & Breakage Waste (%)", 10, { min: 0, max: 35 }),
    ],
    compute(v) {
      const req = Math.max(5, n(v.areaSqFt, 240)) * (1 + Math.max(0, n(v.wastePct, 10)) / 100);
      const boxes = Math.ceil(req / Math.max(1, n(v.boxSqFt, 15)));
      return {
        primary: { label: "Tile Boxes to Order", value: `${boxes} boxes` },
        metrics: [{ label: "Total Area with Waste", value: `${fmtNum(req, 1)} sq ft` }],
      };
    },
  }),
  calcDef({
    slug: "drywall-4x8-sheets-estimator-calc",
    hub: "business",
    title: "Drywall 4×8 Sheets & Screws Estimator",
    description: "Calculate number of standard 4×8 ft (32 sq ft) drywall/gypsum boards and drywall screws needed.",
    keywords: ["drywall calculator", "gypsum board sheets", "4x8 drywall"],
    fields: [
      numField("areaSqFt", "Total Wall + Ceiling Area (sq ft)", 900, { min: 16, max: 200000 }),
      numField("wastePct", "Cut Waste Allowance (%)", 10, { min: 0, max: 30 }),
    ],
    compute(v) {
      const tot = Math.max(16, n(v.areaSqFt, 900)) * (1 + Math.max(0, n(v.wastePct, 10)) / 100);
      const sheets = Math.ceil(tot / 32);
      return {
        primary: { label: "4×8 ft Drywall Sheets", value: `${sheets} sheets` },
        metrics: [{ label: "Est. Drywall Screws (~32/sheet)", value: `${sheets * 32} screws` }],
      };
    },
  }),
  calcDef({
    slug: "swimming-pool-volume-chlorine-calc",
    hub: "business",
    title: "Swimming Pool Volume (Gallons / Liters) Calculator",
    description: "Calculate rectangular swimming pool water volume in US gallons, liters, and cubic meters.",
    keywords: ["pool volume calculator", "swimming pool gallons", "pool water liters"],
    fields: [
      numField("lenFt", "Pool Length (ft)", 30, { min: 4, max: 300 }),
      numField("widFt", "Pool Width (ft)", 15, { min: 4, max: 200 }),
      numField("avgDepthFt", "Average Depth (ft)", 5, { min: 1, max: 20, step: 0.5 }),
    ],
    compute(v) {
      const cf = Math.max(4, n(v.lenFt, 30)) * Math.max(4, n(v.widFt, 15)) * Math.max(1, n(v.avgDepthFt, 5));
      const gal = cf * 7.48052;
      const liters = gal * 3.78541;
      return {
        primary: { label: "Pool Water Volume", value: `${fmtNum(gal, 0)} US gal` },
        metrics: [
          { label: "Liters", value: `${fmtNum(liters, 0)} L` },
          { label: "Cubic Meters", value: `${fmtNum(liters / 1000, 1)} m³` },
        ],
      };
    },
  }),
  calcDef({
    slug: "dog-cat-daily-calorie-rer-mer-calc",
    hub: "business",
    title: "Dog & Cat Daily Calorie (RER / MER) Calculator",
    description: "Calculate Resting Energy Requirement (70 × kg^0.75) and daily Maintenance calories for dogs and cats.",
    keywords: ["dog calorie calculator", "cat rer mer", "pet food portion"],
    fields: [
      numField("weightKg", "Pet Weight (kg)", 15, { min: 0.5, max: 120, step: 0.5 }),
      numField("factor", "Activity Factor (Neutered Dog=1.6, Cat=1.2)", 1.6, { min: 0.8, max: 4.0, step: 0.1 }),
    ],
    compute(v) {
      const rer = 70 * Math.pow(Math.max(0.5, n(v.weightKg, 15)), 0.75);
      const mer = rer * Math.max(0.8, n(v.factor, 1.6));
      return {
        primary: { label: "Daily Calorie Needs (MER)", value: `${fmtNum(mer, 0)} kcal/day` },
        metrics: [{ label: "Resting Energy (RER)", value: `${fmtNum(rer, 0)} kcal/day` }],
      };
    },
  }),
  calcDef({
    slug: "coffee-brew-ratio-grams-water-calc",
    hub: "business",
    title: "Pour-Over / French Press Coffee Brew Ratio Calculator",
    description: "Calculate exact coffee bean grams and water milliliters for any golden brew ratio (1:15 to 1:18).",
    keywords: ["coffee ratio calculator", "pour over water grams", "french press ratio"],
    fields: [
      numField("waterMl", "Target Water (mL / grams)", 500, { min: 50, max: 5000 }),
      numField("ratio", "Brew Ratio (1 : X, e.g. 16)", 16, { min: 10, max: 22, step: 0.5 }),
    ],
    compute(v) {
      const w = Math.max(50, n(v.waterMl, 500));
      const r = Math.max(10, n(v.ratio, 16));
      const beansG = w / r;
      return {
        primary: { label: "Coffee Beans Needed", value: `${fmtNum(beansG, 1)} g` },
        metrics: [{ label: "Approx. Tablespoons", value: `${fmtNum(beansG / 5.5, 1)} tbsp` }],
      };
    },
  }),
  calcDef({
    slug: "sourdough-bakers-percentage-calc",
    hub: "business",
    title: "Sourdough Bread Baker's Percentage & Hydration Calc",
    description: "Calculate flour, water, levain, and salt weights plus true total dough hydration % for artisan sourdough.",
    keywords: ["sourdough hydration calculator", "bakers percentage", "bread dough"],
    fields: [
      numField("flourG", "Total Flour Weight (g)", 500, { min: 50, max: 50000 }),
      numField("waterG", "Added Water (g)", 350, { min: 20, max: 50000 }),
      numField("starterG", "Active Starter / Levain (100% hydr, g)", 100, { min: 0, max: 10000 }),
      numField("saltG", "Sea Salt (g)", 10, { min: 0, max: 1000 }),
    ],
    compute(v) {
      const f = Math.max(50, n(v.flourG, 500));
      const w = Math.max(20, n(v.waterG, 350));
      const st = Math.max(0, n(v.starterG, 100));
      const sa = Math.max(0, n(v.saltG, 10));
      const totFlour = f + st / 2;
      const totWater = w + st / 2;
      const hydration = (totWater / totFlour) * 100;
      return {
        primary: { label: "True Dough Hydration", value: fmtPct(hydration, 1) },
        metrics: [
          { label: "Total Dough Weight", value: `${fmtNum(f + w + st + sa, 0)} g` },
          { label: "Salt % (of Total Flour)", value: fmtPct((sa / totFlour) * 100, 2) },
        ],
      };
    },
  }),
];
