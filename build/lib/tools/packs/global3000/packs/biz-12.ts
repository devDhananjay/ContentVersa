import { calcDef, numField, n, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "tiered-double-discount-stack-calc",
    hub: "business",
    title: "Stacked Double Discount (e.g. 20% + Extra 15% Off) Calc",
    description: "Calculate true combined discount % and final checkout price when stacking two sequential promo discounts.",
    keywords: ["stacked discount calculator", "double discount", "retail promo price"],
    fields: [
      numField("origPrice", "Original Price ($)", 120, { min: 0.01, max: 1e8 }),
      numField("disc1Pct", "First Discount (%)", 20, { min: 0, max: 95 }),
      numField("disc2Pct", "Extra Stacked Discount (%)", 15, { min: 0, max: 95 }),
    ],
    compute(v) {
      const p = Math.max(0.01, n(v.origPrice, 120));
      const d1 = Math.min(95, Math.max(0, n(v.disc1Pct, 20))) / 100;
      const d2 = Math.min(95, Math.max(0, n(v.disc2Pct, 15))) / 100;
      const finalP = p * (1 - d1) * (1 - d2);
      const effDisc = (1 - finalP / p) * 100;
      return {
        primary: { label: "Final Checkout Price", value: fmtUsd(finalP, 2) },
        metrics: [
          { label: "True Combined Discount", value: fmtPct(effDisc, 2) },
          { label: "Total Savings", value: fmtUsd(p - finalP, 2) },
        ],
      };
    },
  }),
  calcDef({
    slug: "pto-vacation-accrual-hours-calc",
    hub: "business",
    title: "Employee PTO / Vacation Accrual Hours Calculator",
    description: "Calculate PTO hours accrued per biweekly paycheck and total days earned per year.",
    keywords: ["pto accrual calculator", "vacation hours per paycheck", "hr payroll"],
    fields: [
      numField("annualDays", "Annual Paid Vacation Days", 15, { min: 1, max: 90 }),
      numField("hrsPerDay", "Hours per Workday", 8, { min: 4, max: 12 }),
      numField("payPeriods", "Pay Periods per Year (26=Biweekly, 24=Semi-Mo)", 26, { min: 12, max: 52 }),
    ],
    compute(v) {
      const totHrs = Math.max(1, n(v.annualDays, 15)) * Math.max(4, n(v.hrsPerDay, 8));
      const perPeriod = totHrs / Math.max(12, n(v.payPeriods, 26));
      return {
        primary: { label: "PTO Accrued / Pay Period", value: `${fmtNum(perPeriod, 2)} hrs` },
        metrics: [{ label: "Annual PTO Hours", value: `${fmtNum(totHrs, 0)} hrs` }],
      };
    },
  }),
  calcDef({
    slug: "hardwood-laminate-flooring-boxes-calc",
    hub: "business",
    title: "Hardwood / Vinyl Plank Flooring Boxes & Underlayment Calc",
    description: "Calculate flooring cartons and 10% plank cut-waste needed for rectangular rooms.",
    keywords: ["hardwood flooring calculator", "lvp vinyl plank boxes", "flooring waste"],
    fields: [
      numField("lenFt", "Room Length (ft)", 18, { min: 2, max: 500 }),
      numField("widFt", "Room Width (ft)", 14, { min: 2, max: 500 }),
      numField("sqFtBox", "Sq Ft per Carton", 22, { min: 5, max: 100 }),
      numField("wastePct", "Cut Waste (%)", 10, { min: 0, max: 25 }),
    ],
    compute(v) {
      const net = Math.max(2, n(v.lenFt, 18)) * Math.max(2, n(v.widFt, 14));
      const gross = net * (1 + Math.max(0, n(v.wastePct, 10)) / 100);
      const boxes = Math.ceil(gross / Math.max(5, n(v.sqFtBox, 22)));
      return {
        primary: { label: "Flooring Cartons Needed", value: `${boxes} boxes` },
        metrics: [{ label: "Total Area incl. Waste", value: `${fmtNum(gross, 1)} sq ft` }],
      };
    },
  }),
  calcDef({
    slug: "roof-shingles-bundles-squares-calc",
    hub: "business",
    title: "Asphalt Roof Shingles Bundles & Roofing Squares Calc",
    description: "Convert roof area (sq ft) into roofing squares (100 sq ft) and standard 3-bundles-per-square shingle packs.",
    keywords: ["roof shingle calculator", "bundles per square", "roofing estimator"],
    fields: [
      numField("roofSqFt", "Total Sloped Roof Area (sq ft)", 2200, { min: 100, max: 200000 }),
      numField("wastePct", "Hip/Valley Waste (%)", 12, { min: 0, max: 30 }),
    ],
    compute(v) {
      const tot = Math.max(100, n(v.roofSqFt, 2200)) * (1 + Math.max(0, n(v.wastePct, 12)) / 100);
      const squares = tot / 100;
      const bundles = Math.ceil(squares * 3);
      return {
        primary: { label: "Shingle Bundles (3/square)", value: `${bundles} bundles` },
        metrics: [{ label: "Roofing Squares (100 sq ft)", value: `${fmtNum(squares, 2)} sq` }],
      };
    },
  }),
  calcDef({
    slug: "portable-generator-wattage-sizing-calc",
    hub: "business",
    title: "Home Backup Generator Wattage (Running + Surge) Sizing",
    description: "Size a portable or standby generator by combining continuous running watts with motor startup surge watts.",
    keywords: ["generator wattage calculator", "backup power sizing", "surge watts"],
    fields: [
      numField("runningW", "Total Continuous Running Watts (W)", 3200, { min: 100, max: 100000 }),
      numField("maxSurgeW", "Largest Motor Startup Surge Extra (W)", 1800, { min: 0, max: 50000 }),
    ],
    compute(v) {
      const run = Math.max(100, n(v.runningW, 3200));
      const peak = run + Math.max(0, n(v.maxSurgeW, 1800));
      const rec = peak * 1.15;
      return {
        primary: { label: "Recommended Generator Rating", value: `${fmtNum(Math.ceil(rec / 500) * 500, 0)} W` },
        metrics: [{ label: "Peak Startup Load", value: `${fmtNum(peak, 0)} W` }],
      };
    },
  }),
  calcDef({
    slug: "vo2-max-cooper-12min-run-calc",
    hub: "business",
    title: "VO2 Max Fitness Estimator (Cooper 12-Minute Run Test)",
    description: "Estimate aerobic VO2 Max (mL/kg/min) from total distance covered in a 12-minute maximal run.",
    keywords: ["vo2 max calculator", "cooper 12 minute run", "cardio fitness"],
    fields: [numField("distMeters", "12-Minute Run Distance (meters)", 2600, { min: 500, max: 5500 })],
    compute(v) {
      const d = Math.max(500, n(v.distMeters, 2600));
      const vo2 = Math.max(10, (d - 504.9) / 44.73);
      return {
        primary: { label: "Estimated VO2 Max", value: `${fmtNum(vo2, 1)} mL/kg/min` },
        metrics: [{ label: "Pace", value: `${fmtNum(12 / (d / 1000), 2)} min/km` }],
      };
    },
  }),
  calcDef({
    slug: "cycling-watts-per-kg-power-calc",
    hub: "business",
    title: "Cycling Power-to-Weight Ratio (Watts / kg) Calculator",
    description: "Calculate cyclist FTP Watts/kg and compare against Coggan amateur-to-WorldTour performance tiers.",
    keywords: ["watts per kg cycling", "ftp calculator", "cycling power weight"],
    fields: [
      numField("ftpWatts", "Functional Threshold Power FTP (W)", 260, { min: 50, max: 600 }),
      numField("weightKg", "Rider Weight (kg)", 70, { min: 35, max: 180 }),
    ],
    compute(v) {
      const wkg = Math.max(50, n(v.ftpWatts, 260)) / Math.max(35, n(v.weightKg, 70));
      const cat = wkg >= 5.5 ? "Pro / Cat 1" : wkg >= 4.2 ? "Cat 2 / Strong Racer" : wkg >= 3.2 ? "Cat 3 / Fast Club" : "Recreational";
      return {
        primary: { label: "FTP Power-to-Weight", value: `${fmtNum(wkg, 2)} W/kg` },
        metrics: [{ label: "Performance Tier", value: cat }],
      };
    },
  }),
  calcDef({
    slug: "daily-protein-intake-goal-calc",
    hub: "business",
    title: "Daily Protein Intake Calculator (by Weight & Fitness Goal)",
    description: "Calculate optimal daily protein grams from body weight (kg) and target multiplier (1.2–2.2 g/kg).",
    keywords: ["daily protein calculator", "protein grams per kg", "muscle nutrition"],
    fields: [
      numField("weightKg", "Body Weight (kg)", 75, { min: 25, max: 250 }),
      numField("gPerKg", "Protein Target (g/kg: Sedentary 0.8, Hypertrophy 1.8)", 1.8, { min: 0.8, max: 3.0, step: 0.1 }),
    ],
    compute(v) {
      const grams = Math.max(25, n(v.weightKg, 75)) * Math.max(0.8, n(v.gPerKg, 1.8));
      return {
        primary: { label: "Daily Protein Target", value: `${Math.round(grams)} g/day` },
        metrics: [{ label: "Per Meal (4 meals/day)", value: `${Math.round(grams / 4)} g/meal` }],
      };
    },
  }),
  calcDef({
    slug: "daily-water-hydration-liters-calc",
    hub: "business",
    title: "Daily Water Hydration Intake (Liters & oz) Calculator",
    description: "Estimate daily fluid intake from body weight (35 mL/kg baseline) plus exercise sweat replenishment.",
    keywords: ["daily water intake calculator", "hydration liters", "fluid needs"],
    fields: [
      numField("weightKg", "Body Weight (kg)", 70, { min: 20, max: 250 }),
      numField("exerciseMin", "Daily Exercise (minutes)", 45, { min: 0, max: 360 }),
    ],
    compute(v) {
      const liters = (Math.max(20, n(v.weightKg, 70)) * 35 + Math.max(0, n(v.exerciseMin, 45)) * 12) / 1000;
      return {
        primary: { label: "Daily Fluid Target", value: `${fmtNum(liters, 2)} Liters` },
        metrics: [{ label: "US Fluid Ounces", value: `${fmtNum(liters * 33.814, 0)} fl oz` }],
      };
    },
  }),
  calcDef({
    slug: "fx-currency-exchange-spread-cost-calc",
    hub: "business",
    title: "Currency Exchange Markup & Hidden FX Spread Calculator",
    description: "See how much money banks or airport kiosks charge you in hidden FX spread compared to the mid-market rate.",
    keywords: ["fx spread calculator", "currency exchange fee", "hidden bank markup"],
    fields: [
      numField("amount", "Amount Exchanging (Source Currency)", 2000, { min: 1, max: 1e9 }),
      numField("midRate", "Google / Mid-Market Rate", 84.5, { min: 0.0001, max: 1e6, step: 0.01 }),
      numField("offeredRate", "Bank / Kiosk Offered Rate", 81.8, { min: 0.0001, max: 1e6, step: 0.01 }),
    ],
    compute(v) {
      const amt = Math.max(1, n(v.amount, 2000));
      const mid = Math.max(0.0001, n(v.midRate, 84.5));
      const off = Math.max(0.0001, n(v.offeredRate, 81.8));
      const markupPct = Math.abs((mid - off) / mid) * 100;
      const lostDest = Math.abs(mid - off) * amt;
      return {
        primary: { label: "Hidden FX Markup", value: fmtPct(markupPct, 2) },
        metrics: [{ label: "Value Lost in Spread", value: fmtNum(lostDest, 2) }],
      };
    },
  }),
];
