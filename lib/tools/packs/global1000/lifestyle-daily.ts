import type { CalcToolDef } from "../../verse-types";
import { calcDef, clamp, fmtNum, fmtPct, fmtUsd, n, numField, s, selField } from "./helpers";

export const global1000LifestyleDaily: CalcToolDef[] = [
  calcDef({
    slug: "concrete-slab-bags-estimator",
    hub: "lifestyle",
    title: "Concrete Slab Volume & 80lb / 60lb / 50kg Bags Calculator",
    description: "Calculate cubic yards/meters and exact number of premix concrete bags needed for a rectangular patio or footing slab.",
    keywords: ["concrete bag calculator", "slab concrete volume", "80lb concrete bags"],
    fields: [
      numField("lenFt", "Slab Length (ft)", 12, { min: 1, step: 1 }),
      numField("widFt", "Slab Width (ft)", 10, { min: 1, step: 1 }),
      numField("thickIn", "Slab Thickness (inches)", 4, { min: 1, max: 24, step: 0.5 }),
      selField("bag", "Premix Bag Size", "80lb", [
        { label: "80 lb Bag (0.60 cu.ft)", value: "80lb" },
        { label: "60 lb Bag (0.45 cu.ft)", value: "60lb" },
        { label: "50 kg Bag (~0.80 cu.ft)", value: "50kg" },
      ]),
    ],
    compute: (v) => {
      const cuFt = Math.max(1, n(v.lenFt, 12)) * Math.max(1, n(v.widFt, 10)) * (Math.max(1, n(v.thickIn, 4)) / 12);
      const perBag = s(v.bag) === "60lb" ? 0.45 : s(v.bag) === "50kg" ? 0.8 : 0.6;
      const bags = Math.ceil((cuFt / perBag) * 1.05); // +5% wastage
      return {
        primary: { label: "Concrete Bags Needed (+5%)", value: `${bags} bags`, hint: `Volume: ${fmtNum(cuFt / 27, 2)} cu.yd (${fmtNum(cuFt, 1)} cu.ft)` },
      };
    },
  }),
  calcDef({
    slug: "drywall-sheets-screws-estimator",
    hub: "lifestyle",
    title: "Drywall 4×8 Sheets, Joint Compound & Screws Estimator",
    description: "Calculate number of 4×8 ft gypsum drywall panels, screws, and tape rolls for walls and ceilings.",
    keywords: ["drywall calculator", "4x8 drywall sheets", "gypsum board"],
    fields: [
      numField("areaSqft", "Total Wall + Ceiling Area (sq.ft)", 640, { min: 16, step: 16 }),
      numField("wastePct", "Cutout & Waste Buffer (%)", 10, { min: 0, max: 30, step: 5 }),
    ],
    compute: (v) => {
      const eff = Math.max(16, n(v.areaSqft, 640)) * (1 + clamp(n(v.wastePct, 10), 0, 30) / 100);
      const sheets = Math.ceil(eff / 32);
      return {
        primary: { label: "4×8 Drywall Sheets", value: `${sheets} sheets`, hint: `Est. screws: ~${sheets * 32} · Joint compound: ~${Math.ceil(sheets / 8)} buckets` },
      };
    },
  }),
  calcDef({
    slug: "roof-pitch-rafter-slope-calc",
    hub: "lifestyle",
    title: "Roof Pitch Angle, Slope % & Rafter Length Calculator",
    description: "Convert roof pitch (e.g. 6/12) into degrees, slope percentage, and diagonal rafter length from horizontal run.",
    keywords: ["roof pitch calculator", "rafter length", "6/12 pitch degrees"],
    fields: [
      numField("risePer12", "Roof Rise per 12 in Run", 6, { min: 0.5, max: 24, step: 0.5 }),
      numField("runFt", "Horizontal Run (half-span ft)", 14, { min: 1, step: 1 }),
    ],
    compute: (v) => {
      const pitch = Math.max(0.5, n(v.risePer12, 6));
      const run = Math.max(1, n(v.runFt, 14));
      const angle = (Math.atan(pitch / 12) * 180) / Math.PI;
      const rafter = run * Math.sqrt(1 + (pitch / 12) ** 2);
      return {
        primary: { label: "Rafter Length", value: `${fmtNum(rafter, 2)} ft`, hint: `Pitch angle: ${fmtNum(angle, 1)}° (${fmtPct((pitch / 12) * 100, 1)} grade)` },
      };
    },
  }),
  calcDef({
    slug: "fence-posts-pickets-rails-calc",
    hub: "lifestyle",
    title: "Fence Posts, Rails & Pickets Material Estimator",
    description: "Calculate fence posts, horizontal rails, and vertical pickets needed for any yard perimeter length.",
    keywords: ["fence material calculator", "fence posts pickets", "yard fencing"],
    fields: [
      numField("totalLenFt", "Total Fence Length (ft)", 160, { min: 8, step: 8 }),
      numField("postSpacingFt", "Post Spacing (ft)", 8, { min: 4, max: 12, step: 1 }),
      numField("picketWidthIn", "Picket Width (inches)", 5.5, { min: 2, max: 12, step: 0.5 }),
    ],
    compute: (v) => {
      const len = Math.max(8, n(v.totalLenFt, 160));
      const spacing = Math.max(4, n(v.postSpacingFt, 8));
      const sections = Math.ceil(len / spacing);
      const posts = sections + 1;
      const pickets = Math.ceil((len * 12) / Math.max(2, n(v.picketWidthIn, 5.5)));
      return {
        primary: { label: "Fence Posts / Pickets", value: `${posts} posts / ${pickets} pickets`, hint: `${sections} bays · ${sections * 3} horizontal rails (3/bay)` },
      };
    },
  }),
  calcDef({
    slug: "decking-boards-composite-wood-calc",
    hub: "lifestyle",
    title: "Decking Boards & Fasteners Estimator",
    description: "Calculate number of deck boards (with 1/8\" gap) and hidden fasteners/screws for a rectangular outdoor deck.",
    keywords: ["decking board calculator", "composite deck material", "deck screws"],
    fields: [
      numField("deckLenFt", "Deck Length (ft)", 16, { min: 4, step: 1 }),
      numField("deckWidFt", "Deck Depth (ft)", 12, { min: 4, step: 1 }),
      numField("boardWidthIn", "Board Width (inches, 5.5\" = 2×6)", 5.5, { min: 3, max: 12, step: 0.5 }),
    ],
    compute: (v) => {
      const len = Math.max(4, n(v.deckLenFt, 16));
      const wid = Math.max(4, n(v.deckWidFt, 12));
      const rows = Math.ceil((wid * 12) / (Math.max(3, n(v.boardWidthIn, 5.5)) + 0.125));
      const screws = rows * (Math.ceil(len / 1.333) + 1) * 2;
      return {
        primary: { label: "Deck Boards Needed", value: `${rows} boards (${len} ft long)`, hint: `Est. deck screws (16\" OC joists): ~${screws}` },
      };
    },
  }),
  calcDef({
    slug: "sump-pump-gpm-sizing-calc",
    hub: "lifestyle",
    title: "Basement Sump Pump GPM & Horsepower Sizing",
    description: "Estimate required sump pump flow rate (GPM) from basement footprint, heavy rainfall rate, and vertical lift head.",
    keywords: ["sump pump sizing", "basement pump gpm", "drainage calculator"],
    fields: [
      numField("areaSqft", "Foundation Perimeter Area (sq.ft)", 1200, { min: 100, step: 100 }),
      numField("rainInHr", "Peak Rainfall Intensity (in/hr)", 2, { min: 0.5, max: 8, step: 0.5 }),
    ],
    compute: (v) => {
      const gpm = (Math.max(100, n(v.areaSqft, 1200)) * Math.max(0.5, n(v.rainInHr, 2)) * 0.623) / 60;
      const rec = gpm <= 25 ? "1/3 HP (≥30 GPM)" : gpm <= 45 ? "1/2 HP (≥50 GPM)" : "3/4 HP (≥65 GPM)";
      return { primary: { label: "Peak Inflow Rate", value: `${fmtNum(gpm, 1)} GPM`, hint: `Recommended pump: ${rec}` } };
    },
  }),
  calcDef({
    slug: "blood-pressure-mean-arterial-map",
    hub: "lifestyle",
    title: "Mean Arterial Pressure (MAP) & Pulse Pressure Calculator",
    description: "Compute Mean Arterial Pressure MAP = (SBP + 2×DBP)/3 and Pulse Pressure for educational health tracking.",
    keywords: ["mean arterial pressure", "map blood pressure", "pulse pressure"],
    disclaimer: "Educational calculation only — not medical advice or diagnosis.",
    fields: [
      numField("sbp", "Systolic BP (mmHg)", 120, { min: 50, max: 260, step: 2 }),
      numField("dbp", "Diastolic BP (mmHg)", 80, { min: 30, max: 160, step: 2 }),
    ],
    compute: (v) => {
      const sbp = Math.max(50, n(v.sbp, 120));
      const dbp = Math.max(30, n(v.dbp, 80));
      const map = (sbp + 2 * dbp) / 3;
      const pp = sbp - dbp;
      return {
        primary: { label: "Mean Arterial Pressure (MAP)", value: `${fmtNum(map, 1)} mmHg`, hint: `Pulse Pressure: ${pp} mmHg (Typical MAP: 70–100 mmHg)` },
      };
    },
  }),
  calcDef({
    slug: "ldl-friedewald-cholesterol-calc",
    hub: "lifestyle",
    title: "Friedewald LDL Cholesterol Estimator (mg/dL)",
    description: "Estimate LDL-C from Total Cholesterol, HDL, and Triglycerides (<400 mg/dL) using the Friedewald equation.",
    keywords: ["friedewald ldl", "cholesterol calculator", "ldl hdl triglycerides"],
    disclaimer: "Educational formula; valid when triglycerides < 400 mg/dL. Consult a physician for lab interpretation.",
    fields: [
      numField("tc", "Total Cholesterol (mg/dL)", 190, { min: 50, step: 5 }),
      numField("hdl", "HDL Cholesterol (mg/dL)", 55, { min: 10, step: 2 }),
      numField("tg", "Triglycerides (mg/dL)", 120, { min: 20, step: 5 }),
    ],
    compute: (v) => {
      const tg = Math.max(20, n(v.tg, 120));
      const ldl = n(v.tc, 190) - n(v.hdl, 55) - tg / 5;
      return {
        primary: { label: "Estimated LDL-C", value: `${fmtNum(ldl, 0)} mg/dL`, hint: tg >= 400 ? "Note: Triglycerides ≥400 reduces Friedewald accuracy" : `Non-HDL Cholesterol: ${fmtNum(n(v.tc, 190) - n(v.hdl, 55), 0)} mg/dL` },
      };
    },
  }),
  calcDef({
    slug: "corrected-calcium-albumin-calc",
    hub: "lifestyle",
    title: "Albumin-Corrected Serum Calcium Calculator",
    description: "Calculate corrected calcium = Total Ca + 0.8 × (4.0 − Albumin) for educational lab reference.",
    keywords: ["corrected calcium", "albumin calcium formula", "payne formula"],
    disclaimer: "Educational reference only; not clinical advice.",
    fields: [
      numField("ca", "Measured Serum Calcium (mg/dL)", 8.4, { min: 4, max: 16, step: 0.1 }),
      numField("alb", "Serum Albumin (g/dL)", 3.0, { min: 1, max: 6, step: 0.1 }),
    ],
    compute: (v) => {
      const corr = n(v.ca, 8.4) + 0.8 * (4.0 - n(v.alb, 3.0));
      return { primary: { label: "Corrected Calcium", value: `${fmtNum(corr, 2)} mg/dL` } };
    },
  }),
  calcDef({
    slug: "kidney-egfr-creatinine-cockcroft",
    hub: "lifestyle",
    title: "Cockcroft-Gault Creatinine Clearance (CrCl) Estimator",
    description: "Estimate renal creatinine clearance (mL/min) from age, weight, serum creatinine, and biological sex.",
    keywords: ["cockcroft gault", "creatinine clearance", "crcl calculator"],
    disclaimer: "Educational pharmacokinetics formula only; not medical advice.",
    fields: [
      numField("age", "Age (years)", 45, { min: 18, max: 100, step: 1 }),
      numField("weightKg", "Weight (kg)", 72, { min: 30, max: 200, step: 1 }),
      numField("scr", "Serum Creatinine (mg/dL)", 1.0, { min: 0.2, max: 15, step: 0.1 }),
      selField("sex", "Sex Factor", "male", [{ label: "Male (1.0)", value: "male" }, { label: "Female (0.85)", value: "female" }]),
    ],
    compute: (v) => {
      const base = ((140 - clamp(n(v.age, 45), 18, 100)) * Math.max(30, n(v.weightKg, 72))) / (72 * Math.max(0.2, n(v.scr, 1.0)));
      const crcl = base * (s(v.sex) === "female" ? 0.85 : 1);
      return { primary: { label: "Estimated CrCl", value: `${fmtNum(crcl, 1)} mL/min` } };
    },
  }),
  calcDef({
    slug: "bmi-prime-ponderal-index-calc",
    hub: "lifestyle",
    title: "BMI Prime & Rohrer Ponderal Index Calculator",
    description: "Calculate BMI, BMI Prime (ratio to 25.0 upper normal), and Ponderal Index (mass / height³) for tall/short frames.",
    keywords: ["bmi prime", "ponderal index", "body frame index"],
    fields: [
      numField("weightKg", "Weight (kg)", 70, { min: 20, max: 250, step: 1 }),
      numField("heightCm", "Height (cm)", 175, { min: 100, max: 230, step: 1 }),
    ],
    compute: (v) => {
      const w = Math.max(20, n(v.weightKg, 70));
      const hM = Math.max(1, n(v.heightCm, 175) / 100);
      const bmi = w / (hM * hM);
      const prime = bmi / 25;
      const ponderal = w / hM ** 3;
      return {
        primary: { label: "BMI Prime", value: fmtNum(prime, 2), hint: `BMI: ${fmtNum(bmi, 1)} · Ponderal Index: ${fmtNum(ponderal, 1)} kg/m³` },
      };
    },
  }),
  calcDef({
    slug: "swimming-pace-100m-split-calc",
    hub: "lifestyle",
    title: "Swimming Pace per 100m / 100yd & Pool Lap Counter",
    description: "Calculate average pace per 100m, total pool laps (25m or 50m Olympic), and target race finish time.",
    keywords: ["swimming pace calculator", "100m swim split", "pool laps"],
    fields: [
      numField("distM", "Swim Distance (meters)", 1500, { min: 50, step: 50 }),
      numField("totalMins", "Total Swim Time (minutes)", 28, { min: 0.5, step: 1 }),
      selField("poolM", "Pool Length", "25", [{ label: "25m Short Course", value: "25" }, { label: "50m Olympic", value: "50" }]),
    ],
    compute: (v) => {
      const d = Math.max(50, n(v.distM, 1500));
      const mins = Math.max(0.5, n(v.totalMins, 28));
      const paceSec = (mins * 60) / (d / 100);
      const pMin = Math.floor(paceSec / 60);
      const pSec = Math.round(paceSec % 60).toString().padStart(2, "0");
      return {
        primary: { label: "Pace per 100m", value: `${pMin}:${pSec} /100m`, hint: `Total laps (${s(v.poolM, "25")}m pool): ${fmtNum(d / n(v.poolM, 25), 0)} laps` },
      };
    },
  }),
  calcDef({
    slug: "sourdough-starter-hydration-calc",
    hub: "lifestyle",
    title: "Sourdough Bread Total Hydration & Levain Ratio Calculator",
    description: "Calculate true dough hydration % including water & flour contributed by your 100%-hydration sourdough starter.",
    keywords: ["sourdough hydration", "baker percentage levain", "bread dough"],
    fields: [
      numField("flourG", "Main Flour (g)", 500, { min: 50, step: 25 }),
      numField("waterG", "Main Water (g)", 350, { min: 20, step: 10 }),
      numField("starterG", "100%-Hydration Starter (g)", 100, { min: 0, step: 10 }),
      numField("saltG", "Salt (g)", 10, { min: 0, step: 1 }),
    ],
    compute: (v) => {
      const st = Math.max(0, n(v.starterG, 100));
      const totFlour = Math.max(50, n(v.flourG, 500)) + st / 2;
      const totWater = Math.max(20, n(v.waterG, 350)) + st / 2;
      const hyd = (totWater / totFlour) * 100;
      return {
        primary: { label: "True Total Hydration", value: fmtPct(hyd, 1), hint: `Total dough weight: ${fmtNum(totFlour + totWater + Math.max(0, n(v.saltG, 10)), 0)} g` },
      };
    },
  }),
  calcDef({
    slug: "pizza-dough-ball-weight-scaler",
    hub: "lifestyle",
    title: "Neapolitan / NY Pizza Dough Ball Ingredient Calculator",
    description: "Calculate exact flour, water, salt, and yeast grams for N pizza dough balls at your chosen hydration %.",
    keywords: ["pizza dough calculator", "neapolitan dough balls", "pizza hydration"],
    fields: [
      numField("balls", "Number of Dough Balls", 4, { min: 1, max: 100, step: 1 }),
      numField("ballWeightG", "Weight per Ball (g)", 250, { min: 100, max: 600, step: 10 }),
      numField("hydrationPct", "Water Hydration (%)", 65, { min: 50, max: 85, step: 1 }),
    ],
    compute: (v) => {
      const total = Math.max(1, n(v.balls, 4)) * Math.max(100, n(v.ballWeightG, 250));
      const hyd = clamp(n(v.hydrationPct, 65), 50, 85) / 100;
      const flour = total / (1 + hyd + 0.025 + 0.002);
      const water = flour * hyd;
      const salt = flour * 0.025;
      const yeast = flour * 0.002;
      return {
        primary: { label: "Flour / Water Needed", value: `${fmtNum(flour, 0)}g flour / ${fmtNum(water, 0)}g water`, hint: `Salt: ${fmtNum(salt, 1)}g · Instant Yeast: ${fmtNum(yeast, 1)}g` },
      };
    },
  }),
  calcDef({
    slug: "oven-celsius-fahrenheit-gas-mark",
    hub: "lifestyle",
    title: "Oven Temperature Converter (°C / °F / Fan / Gas Mark)",
    description: "Convert baking oven temperatures between Celsius, Convection Fan °C, Fahrenheit, and UK Gas Mark.",
    keywords: ["oven gas mark converter", "celsius to fahrenheit baking", "fan oven"],
    fields: [
      numField("tempC", "Conventional Oven Temp (°C)", 180, { min: 100, max: 280, step: 5 }),
    ],
    compute: (v) => {
      const c = clamp(n(v.tempC, 180), 100, 280);
      const f = (c * 9) / 5 + 32;
      const fanC = c - 20;
      const gas = Math.max(1, Math.round((c - 121) / 14));
      return {
        primary: { label: "Fahrenheit / Fan °C", value: `${fmtNum(f, 0)}°F / ${fmtNum(fanC, 0)}°C Fan`, hint: `Approx. UK Gas Mark ${gas}` },
      };
    },
  }),
  calcDef({
    slug: "wind-chill-feels-like-temp-calc",
    hub: "lifestyle",
    title: "Wind Chill Feels-Like Temperature Calculator",
    description: "Calculate NWS Wind Chill index from air temperature (°C) and wind speed (km/h) for winter outdoor safety.",
    keywords: ["wind chill calculator", "feels like winter", "frostbite temp"],
    fields: [
      numField("tempC", "Air Temperature (°C, ≤10°C)", 0, { min: -50, max: 10, step: 1 }),
      numField("windKmh", "Wind Speed (km/h, ≥5)", 25, { min: 5, max: 150, step: 5 }),
    ],
    compute: (v) => {
      const T = clamp(n(v.tempC, 0), -50, 10);
      const V = Math.max(5, n(v.windKmh, 25));
      const wc = 13.12 + 0.6215 * T - 11.37 * V ** 0.16 + 0.3965 * T * V ** 0.16;
      return { primary: { label: "Wind Chill Feels-Like", value: `${fmtNum(wc, 1)} °C`, hint: `${fmtNum((wc * 9) / 5 + 32, 1)} °F` } };
    },
  }),
  calcDef({
    slug: "dew-point-humidity-magnus-calc",
    hub: "lifestyle",
    title: "Dew Point & Comfort Index (Magnus Formula) Calculator",
    description: "Compute exact dew point temperature from air temperature and relative humidity % to gauge mugginess or mold risk.",
    keywords: ["dew point calculator", "relative humidity", "magnus formula"],
    fields: [
      numField("tempC", "Air Temperature (°C)", 28, { min: -30, max: 55, step: 1 }),
      numField("rhPct", "Relative Humidity (%)", 65, { min: 5, max: 100, step: 5 }),
    ],
    compute: (v) => {
      const T = n(v.tempC, 28);
      const rh = clamp(n(v.rhPct, 65), 5, 100);
      const a = 17.625, b = 243.04;
      const gamma = Math.log(rh / 100) + (a * T) / (b + T);
      const dp = (b * gamma) / (a - gamma);
      const comfort = dp >= 24 ? "Oppressive / Very Muggy" : dp >= 18 ? "Sticky / Humid" : dp >= 10 ? "Comfortable" : "Dry / Crisp";
      return { primary: { label: "Dew Point Temperature", value: `${fmtNum(dp, 1)} °C`, hint: `Comfort: ${comfort}` } };
    },
  }),
  calcDef({
    slug: "water-boiling-point-altitude-calc",
    hub: "lifestyle",
    title: "Water Boiling Point at High Altitude Calculator",
    description: "Calculate water boiling temperature (°C / °F) at mountain elevations (Shimla, Leh, Denver, Everest Base Camp).",
    keywords: ["boiling point altitude", "mountain cooking", "elevation boiling"],
    fields: [
      numField("altMeters", "Elevation Above Sea Level (meters)", 2200, { min: 0, max: 9000, step: 100 }),
    ],
    compute: (v) => {
      const h = clamp(n(v.altMeters, 2200), 0, 9000);
      const bpC = 100 - h / 300; // ~1°C drop per 300m
      return { primary: { label: "Water Boiling Point", value: `${fmtNum(bpC, 1)} °C`, hint: `${fmtNum((bpC * 9) / 5 + 32, 1)} °F` } };
    },
  }),
  calcDef({
    slug: "coffee-espresso-brew-yield-ratio",
    hub: "lifestyle",
    title: "Espresso Dose-to-Yield Brew Ratio (1:2 / Ristretto / Lungo)",
    description: "Calculate target liquid espresso weight in grams from ground coffee dose and brew style ratio.",
    keywords: ["espresso brew ratio", "dose to yield", "ristretto lungo"],
    fields: [
      numField("doseG", "Ground Coffee Dose (g)", 18, { min: 7, max: 30, step: 0.5 }),
      numField("ratio", "Target Yield Ratio (1.5=Ristretto, 2.0=Standard, 3.0=Lungo)", 2.0, { min: 1, max: 5, step: 0.1 }),
    ],
    compute: (v) => {
      const dose = Math.max(7, n(v.doseG, 18));
      const yieldG = dose * Math.max(1, n(v.ratio, 2.0));
      return { primary: { label: "Target Espresso Yield", value: `${fmtNum(yieldG, 1)} g`, hint: `1:${fmtNum(n(v.ratio, 2.0), 1)} ratio (25–30s extraction)` } };
    },
  }),
  calcDef({
    slug: "aquarium-heater-wattage-filter-gph",
    hub: "lifestyle",
    title: "Aquarium Heater Wattage & Filter GPH Sizing Calculator",
    description: "Size aquarium heater watts and canister/HOB filter turnover (4x–6x tank volume per hour) from tank liters or gallons.",
    keywords: ["aquarium heater wattage", "fish tank filter gph", "aquarium sizing"],
    fields: [
      numField("gallons", "Tank Volume (US Gallons)", 40, { min: 2, max: 500, step: 5 }),
    ],
    compute: (v) => {
      const gal = Math.max(2, n(v.gallons, 40));
      const watts = Math.ceil((gal * 4) / 25) * 25;
      const gphMin = gal * 4, gphMax = gal * 6;
      return { primary: { label: "Recommended Heater / Filter", value: `${watts}W / ${gphMin}–${gphMax} GPH`, hint: `Tank volume: ${fmtNum(gal * 3.785, 0)} Liters` } };
    },
  }),
];
