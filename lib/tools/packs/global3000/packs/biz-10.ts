import { calcDef, numField, n, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "cylindrical-water-tank-liters-calc",
    hub: "business",
    title: "Cylindrical Water Tank Capacity (Liters & Gallons) Calc",
    description: "Calculate exact storage capacity of vertical cylindrical water tanks (Sintex/overhead/farm) in Liters and Gallons.",
    keywords: ["cylindrical tank volume", "water tank liters", "sintex tank capacity"],
    fields: [
      numField("diamCm", "Tank Diameter (cm)", 120, { min: 10, max: 5000 }),
      numField("heightCm", "Tank Height (cm)", 150, { min: 10, max: 5000 }),
    ],
    compute(v) {
      const r = Math.max(10, n(v.diamCm, 120)) / 2;
      const h = Math.max(10, n(v.heightCm, 150));
      const liters = (Math.PI * r * r * h) / 1000;
      return {
        primary: { label: "Tank Capacity", value: `${fmtNum(liters, 0)} Liters` },
        metrics: [{ label: "US Gallons", value: `${fmtNum(liters * 0.264172, 0)} gal` }],
      };
    },
  }),
  calcDef({
    slug: "rectangular-water-sump-liters-calc",
    hub: "business",
    title: "Rectangular Water Sump / Tank Volume (Liters) Calc",
    description: "Calculate underground sump or rectangular tank capacity in Liters, Cubic Meters, and Gallons.",
    keywords: ["rectangular tank liters", "water sump capacity", "underground tank"],
    fields: [
      numField("lenM", "Length (meters)", 3.0, { min: 0.1, max: 500, step: 0.1 }),
      numField("widM", "Width (meters)", 2.0, { min: 0.1, max: 500, step: 0.1 }),
      numField("depM", "Water Depth (meters)", 1.8, { min: 0.1, max: 100, step: 0.1 }),
    ],
    compute(v) {
      const m3 = Math.max(0.1, n(v.lenM, 3)) * Math.max(0.1, n(v.widM, 2)) * Math.max(0.1, n(v.depM, 1.8));
      const liters = m3 * 1000;
      return {
        primary: { label: "Sump Capacity", value: `${fmtNum(liters, 0)} Liters` },
        metrics: [{ label: "Cubic Feet", value: `${fmtNum(m3 * 35.3147, 1)} ft³` }],
      };
    },
  }),
  calcDef({
    slug: "ups-battery-backup-runtime-calc",
    hub: "business",
    title: "UPS / Inverter Battery Backup Runtime (Minutes) Calc",
    description: "Estimate inverter or PC UPS runtime from battery Ah, DC voltage, and connected AC load in Watts.",
    keywords: ["ups runtime calculator", "inverter battery backup", "pc ups minutes"],
    fields: [
      numField("ah", "Battery Capacity (Ah)", 150, { min: 5, max: 5000 }),
      numField("volts", "Battery Voltage (12V / 24V / 48V)", 12, { min: 12, max: 96 }),
      numField("loadW", "Connected Load (Watts)", 400, { min: 10, max: 50000 }),
      numField("effPct", "Inverter Efficiency (%)", 85, { min: 50, max: 98 }),
    ],
    compute(v) {
      const wh = Math.max(5, n(v.ah, 150)) * Math.max(12, n(v.volts, 12)) * (Math.max(50, n(v.effPct, 85)) / 100);
      const hrs = wh / Math.max(10, n(v.loadW, 400));
      return {
        primary: { label: "Estimated Backup Runtime", value: `${fmtNum(hrs, 2)} hours` },
        metrics: [{ label: "Minutes", value: `${Math.round(hrs * 60)} min` }],
      };
    },
  }),
  calcDef({
    slug: "caffeine-half-life-bedtime-calc",
    hub: "business",
    title: "Caffeine Half-Life Remaining at Bedtime Calculator",
    description: "Calculate how many mg of caffeine remain in your bloodstream after N hours (average 5-hour half-life).",
    keywords: ["caffeine half life calculator", "coffee sleep time", "caffeine mg"],
    fields: [
      numField("mg", "Caffeine Consumed (mg, 1 Espresso≈65, Cold Brew≈200)", 180, { min: 10, max: 1500 }),
      numField("hours", "Hours Until Bedtime", 8, { min: 0.5, max: 36, step: 0.5 }),
      numField("halfLife", "Personal Half-Life (hrs, avg 5.0)", 5, { min: 2, max: 12, step: 0.5 }),
    ],
    compute(v) {
      const rem = Math.max(10, n(v.mg, 180)) * Math.pow(0.5, Math.max(0.5, n(v.hours, 8)) / Math.max(2, n(v.halfLife, 5)));
      return {
        primary: { label: "Remaining Caffeine at Bedtime", value: `${fmtNum(rem, 1)} mg` },
        metrics: [{ label: "Sleep Impact Note", value: rem <= 50 ? "Low (< 50 mg)" : "May delay deep sleep (≥ 50 mg)" }],
      };
    },
  }),
  calcDef({
    slug: "aquarium-filter-turnover-gph-calc",
    hub: "business",
    title: "Aquarium Filter Flow Rate (GPH / LPH Turnover) Calc",
    description: "Calculate required aquarium canister/HOB filter flow rate for 4×–10× hourly tank volume turnover.",
    keywords: ["aquarium filter gph", "fish tank turnover", "aquarium pump"],
    fields: [
      numField("tankGal", "Tank Volume (US Gallons)", 55, { min: 1, max: 5000 }),
      numField("turnover", "Target Turnovers/Hour (4× Community, 8× Cichlid)", 6, { min: 2, max: 15 }),
    ],
    compute(v) {
      const gph = Math.max(1, n(v.tankGal, 55)) * Math.max(2, n(v.turnover, 6));
      return {
        primary: { label: "Recommended Filter Flow", value: `${fmtNum(gph, 0)} GPH` },
        metrics: [{ label: "Liters per Hour", value: `${fmtNum(gph * 3.78541, 0)} LPH` }],
      };
    },
  }),
  calcDef({
    slug: "call-center-aht-staffing-calc",
    hub: "business",
    title: "Support / Call Center AHT & Agent Hours Required Calc",
    description: "Estimate total agent hours and headcount needed from daily ticket/call volume, AHT, and occupancy %.",
    keywords: ["call center staffing calculator", "average handle time aht", "support headcount"],
    fields: [
      numField("callsDay", "Daily Calls / Tickets", 600, { min: 1, max: 1e7 }),
      numField("ahtMin", "Average Handle Time (minutes)", 6.5, { min: 0.5, max: 120, step: 0.5 }),
      numField("occPct", "Target Agent Occupancy (%)", 80, { min: 40, max: 95 }),
    ],
    compute(v) {
      const workHrs = (Math.max(1, n(v.callsDay, 600)) * Math.max(0.5, n(v.ahtMin, 6.5))) / 60;
      const paidHrs = workHrs / (Math.max(40, n(v.occPct, 80)) / 100);
      return {
        primary: { label: "Paid Agent Hours Needed / Day", value: `${fmtNum(paidHrs, 1)} hrs` },
        metrics: [{ label: "8-Hour Shift Headcount", value: `${Math.ceil(paidHrs / 8)} agents` }],
      };
    },
  }),
  calcDef({
    slug: "enps-employee-net-promoter-calc",
    hub: "business",
    title: "Employee Net Promoter Score (eNPS) HR Calculator",
    description: "Measure workplace loyalty with eNPS (-100 to +100) from employee survey responses.",
    keywords: ["enps calculator", "employee net promoter score", "hr engagement"],
    fields: [
      numField("promoters", "Promoters (9–10)", 55, { min: 0, max: 1e7 }),
      numField("passives", "Passives (7–8)", 30, { min: 0, max: 1e7 }),
      numField("detractors", "Detractors (0–6)", 15, { min: 0, max: 1e7 }),
    ],
    compute(v) {
      const p = Math.max(0, n(v.promoters, 55)), pa = Math.max(0, n(v.passives, 30)), d = Math.max(0, n(v.detractors, 15));
      const tot = Math.max(1, p + pa + d);
      const enps = ((p - d) / tot) * 100;
      return {
        primary: { label: "Employee NPS (eNPS)", value: fmtNum(enps, 1) },
        metrics: [{ label: "Benchmark", value: enps >= 30 ? "Strong (≥ +30)" : enps >= 10 ? "Good (+10 to +29)" : "Needs Focus (< +10)" }],
      };
    },
  }),
  calcDef({
    slug: "flight-co2-carbon-footprint-calc",
    hub: "business",
    title: "Flight Carbon Footprint (CO₂ Emissions) Estimator",
    description: "Estimate passenger CO₂ emissions (kg) for Economy vs Business class flights using ICAO distance factors.",
    keywords: ["flight carbon footprint calculator", "co2 emissions travel", "air travel"],
    fields: [
      numField("distKm", "One-Way Flight Distance (km)", 1500, { min: 50, max: 20000 }),
      numField("cabinMult", "Cabin Multiplier (Econ=1.0, Biz=2.5)", 1.0, { min: 1, max: 4, step: 0.5 }),
    ],
    compute(v) {
      const kg = Math.max(50, n(v.distKm, 1500)) * 0.115 * Math.max(1, n(v.cabinMult, 1.0));
      return {
        primary: { label: "Estimated CO₂ Emissions (One-Way)", value: `${fmtNum(kg, 0)} kg CO₂e` },
        metrics: [{ label: "Round-Trip Total", value: `${fmtNum(kg * 2, 0)} kg CO₂e` }],
      };
    },
  }),
  calcDef({
    slug: "waist-to-height-ratio-health-calc",
    hub: "business",
    title: "Waist-to-Height Ratio (WHtR) Central Adiposity Calc",
    description: "Calculate Waist-to-Height Ratio and compare against the global 0.50 cardiometabolic health guideline.",
    keywords: ["waist to height ratio calculator", "whtr health", "body composition"],
    fields: [
      numField("waistCm", "Waist Circumference (cm)", 82, { min: 40, max: 220 }),
      numField("heightCm", "Height (cm)", 175, { min: 100, max: 250 }),
    ],
    compute(v) {
      const r = Math.max(40, n(v.waistCm, 82)) / Math.max(100, n(v.heightCm, 175));
      const cat = r < 0.4 ? "Slim (< 0.40)" : r < 0.5 ? "Healthy (0.40–0.49)" : r < 0.6 ? "Increased Risk (0.50–0.59)" : "High Risk (≥ 0.60)";
      return {
        primary: { label: "Waist-to-Height Ratio", value: fmtNum(r, 3) },
        metrics: [{ label: "Guideline Category", value: cat }],
      };
    },
  }),
  calcDef({
    slug: "cpm-ad-impressions-budget-calc",
    hub: "business",
    title: "Ad Campaign CPM (Cost Per 1,000 Impressions) Calc",
    description: "Calculate total impressions delivered from ad spend and CPM, or compute effective CPM from spend & views.",
    keywords: ["cpm calculator", "cost per mille", "digital advertising"],
    fields: [
      numField("spend", "Total Ad Spend ($)", 2500, { min: 1, max: 1e9 }),
      numField("cpm", "Target CPM ($)", 12.5, { min: 0.1, max: 500, step: 0.25 }),
    ],
    compute(v) {
      const imps = (Math.max(1, n(v.spend, 2500)) / Math.max(0.1, n(v.cpm, 12.5))) * 1000;
      return {
        primary: { label: "Estimated Ad Impressions", value: fmtNum(Math.round(imps), 0) },
        metrics: [{ label: "Cost per Single Impression", value: fmtUsd(Math.max(0.1, n(v.cpm, 12.5)) / 1000, 4) }],
      };
    },
  }),
];
