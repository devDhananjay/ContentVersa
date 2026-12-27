import { calcDef, numField, n, fmtNum, fmtUsd, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "ideal-body-weight-devine-robinson-calc",
    hub: "business",
    title: "Ideal Body Weight (Devine & Robinson Formulas) Calc",
    description: "Estimate clinical Ideal Body Weight (IBW in kg & lb) from height (cm) using Devine and Robinson equations.",
    keywords: ["ideal body weight calculator", "devine formula ibw", "clinical health"],
    fields: [
      numField("heightCm", "Height (cm)", 175, { min: 130, max: 230 }),
      numField("isMale", "Sex (1 = Male, 0 = Female)", 1, { min: 0, max: 1 }),
    ],
    compute(v) {
      const inchesOver60 = Math.max(0, Math.max(130, n(v.heightCm, 175)) / 2.54 - 60);
      const male = Math.round(n(v.isMale, 1)) === 1;
      const devine = (male ? 50 : 45.5) + 2.3 * inchesOver60;
      const robinson = (male ? 52 : 49) + (male ? 1.9 : 1.7) * inchesOver60;
      return {
        primary: { label: "Devine Ideal Weight", value: `${fmtNum(devine, 1)} kg (${fmtNum(devine * 2.20462, 0)} lb)` },
        metrics: [{ label: "Robinson Formula", value: `${fmtNum(robinson, 1)} kg` }],
      };
    },
  }),
  calcDef({
    slug: "lean-body-mass-boer-ffmi-calc",
    hub: "business",
    title: "Lean Body Mass (Boer Formula) & FFMI Calculator",
    description: "Calculate Lean Body Mass (kg) and Fat-Free Mass Index (FFMI) from height, weight, and body fat %.",
    keywords: ["lean body mass calculator", "ffmi calculator", "boer formula"],
    fields: [
      numField("weightKg", "Total Weight (kg)", 78, { min: 30, max: 250 }),
      numField("heightCm", "Height (cm)", 178, { min: 120, max: 230 }),
      numField("bodyFatPct", "Estimated Body Fat (%)", 16, { min: 3, max: 60 }),
    ],
    compute(v) {
      const w = Math.max(30, n(v.weightKg, 78));
      const hM = Math.max(120, n(v.heightCm, 178)) / 100;
      const bf = Math.min(60, Math.max(3, n(v.bodyFatPct, 16))) / 100;
      const lbm = w * (1 - bf);
      const ffmi = lbm / (hM * hM);
      return {
        primary: { label: "Lean Body Mass (LBM)", value: `${fmtNum(lbm, 1)} kg` },
        metrics: [{ label: "Fat-Free Mass Index (FFMI)", value: fmtNum(ffmi, 1) }],
      };
    },
  }),
  calcDef({
    slug: "lawn-topsoil-grass-seed-calc",
    hub: "business",
    title: "Lawn Grass Seed & Topsoil Coverage Estimator",
    description: "Calculate pounds/kg of grass seed (new lawn vs overseeding) and topsoil bags needed for your yard.",
    keywords: ["grass seed calculator", "lawn topsoil estimator", "gardening"],
    fields: [
      numField("sqFt", "Lawn Area (sq ft)", 2500, { min: 50, max: 500000 }),
      numField("lbsPer1000", "Seed Rate (lb / 1,000 sq ft: New=6, Overseed=3)", 4, { min: 1, max: 15, step: 0.5 }),
    ],
    compute(v) {
      const lbs = (Math.max(50, n(v.sqFt, 2500)) / 1000) * Math.max(1, n(v.lbsPer1000, 4));
      return {
        primary: { label: "Grass Seed Needed", value: `${fmtNum(lbs, 1)} lb` },
        metrics: [{ label: "Kilograms", value: `${fmtNum(lbs * 0.453592, 1)} kg` }],
      };
    },
  }),
  calcDef({
    slug: "decking-boards-joists-material-calc",
    hub: "business",
    title: "Wood / Composite Decking Boards Estimator",
    description: "Estimate linear feet and number of 12-ft deck boards (5.5 in wide + 1/8 in gap) needed for a patio deck.",
    keywords: ["deck board calculator", "composite decking estimator", "carpentry"],
    fields: [
      numField("lenFt", "Deck Length (ft)", 20, { min: 4, max: 200 }),
      numField("widFt", "Deck Width / Depth (ft)", 12, { min: 4, max: 200 }),
      numField("boardLenFt", "Board Stock Length (ft, e.g. 12 or 16)", 12, { min: 8, max: 24 }),
    ],
    compute(v) {
      const area = Math.max(4, n(v.lenFt, 20)) * Math.max(4, n(v.widFt, 12));
      const linFt = (area * 12) / 5.625 * 1.1; // 5.5" board + 0.125" gap + 10% waste
      const boards = Math.ceil(linFt / Math.max(8, n(v.boardLenFt, 12)));
      return {
        primary: { label: "Deck Boards to Order", value: `${boards} boards` },
        metrics: [{ label: "Total Linear Feet (incl. 10% waste)", value: `${fmtNum(linFt, 0)} lin ft` }],
      };
    },
  }),
  calcDef({
    slug: "aquarium-heater-wattage-sizing-calc",
    hub: "business",
    title: "Aquarium Heater Wattage Sizing Calculator",
    description: "Size a submersible aquarium heater (Watts) from tank volume and desired temperature rise above room temp.",
    keywords: ["aquarium heater wattage", "fish tank heater size", "aquatics"],
    fields: [
      numField("liters", "Aquarium Volume (Liters)", 150, { min: 10, max: 10000 }),
      numField("tempRiseC", "Temp Rise Above Room (°C)", 6, { min: 1, max: 20 }),
    ],
    compute(v) {
      const lit = Math.max(10, n(v.liters, 150));
      const dt = Math.max(1, n(v.tempRiseC, 6));
      const watts = lit * (dt >= 10 ? 1.5 : dt >= 5 ? 1.1 : 0.8);
      const std = [25, 50, 100, 150, 200, 300, 500].find((w) => w >= watts) || Math.ceil(watts / 100) * 100;
      return {
        primary: { label: "Recommended Heater Wattage", value: `${std} W` },
        metrics: [{ label: "Calculated Minimum", value: `${Math.round(watts)} W` }],
      };
    },
  }),
  calcDef({
    slug: "cost-per-hire-recruiting-calc",
    hub: "business",
    title: "HR Cost Per Hire (CPH) Recruiting Calculator",
    description: "Calculate SHRM-standard Cost Per Hire from external agency/job-board spend, internal recruiting costs, and hires.",
    keywords: ["cost per hire calculator", "hr recruiting metric", "talent acquisition"],
    fields: [
      numField("extCosts", "External Recruiting Spend ($)", 24000, { min: 0, max: 1e9 }),
      numField("intCosts", "Internal Recruiter & Referral Costs ($)", 18000, { min: 0, max: 1e9 }),
      numField("hires", "Total Hires Completed", 10, { min: 1, max: 100000 }),
    ],
    compute(v) {
      const cph = (Math.max(0, n(v.extCosts, 24000)) + Math.max(0, n(v.intCosts, 18000))) / Math.max(1, n(v.hires, 10));
      return {
        primary: { label: "Cost Per Hire (CPH)", value: fmtUsd(cph, 0) },
        metrics: [{ label: "Total Recruiting Spend", value: fmtUsd(Math.max(0, n(v.extCosts, 24000)) + Math.max(0, n(v.intCosts, 18000)), 0) }],
      };
    },
  }),
  calcDef({
    slug: "consulting-utilization-realization-calc",
    hub: "business",
    title: "Agency / Consulting Utilization & Realization Rate Calc",
    description: "Track billable utilization % (Billed Hrs / Available Hrs) and realization % (Collected / Billed Value).",
    keywords: ["utilization rate calculator", "agency realization rate", "consulting kpi"],
    fields: [
      numField("availHrs", "Available Work Hours / Month", 160, { min: 1, max: 400 }),
      numField("billableHrs", "Logged Billable Hours", 124, { min: 0, max: 400 }),
      numField("billedUsd", "Standard Billed Value ($)", 18600, { min: 1, max: 1e8 }),
      numField("collectedUsd", "Actually Collected ($)", 17200, { min: 0, max: 1e8 }),
    ],
    compute(v) {
      const util = (Math.max(0, n(v.billableHrs, 124)) / Math.max(1, n(v.availHrs, 160))) * 100;
      const real = (Math.max(0, n(v.collectedUsd, 17200)) / Math.max(1, n(v.billedUsd, 18600))) * 100;
      return {
        primary: { label: "Billable Utilization Rate", value: fmtPct(util, 1) },
        metrics: [{ label: "Fee Realization Rate", value: fmtPct(real, 1) }],
      };
    },
  }),
  calcDef({
    slug: "sea-container-teu-carton-capacity-calc",
    hub: "business",
    title: "20ft / 40ft Shipping Container Carton Fill Estimator",
    description: "Estimate how many export cartons fit into a 20ft (33 m³) or 40ft (67 m³) ocean container with 85% packing efficiency.",
    keywords: ["container load calculator", "20ft 40ft carton capacity", "freight shipping"],
    fields: [
      numField("lenCm", "Carton Length (cm)", 50, { min: 5, max: 300 }),
      numField("widCm", "Carton Width (cm)", 40, { min: 5, max: 300 }),
      numField("hgtCm", "Carton Height (cm)", 30, { min: 5, max: 300 }),
    ],
    compute(v) {
      const cbm = (Math.max(5, n(v.lenCm, 50)) * Math.max(5, n(v.widCm, 40)) * Math.max(5, n(v.hgtCm, 30))) / 1e6;
      const fit20 = Math.floor((33.2 * 0.85) / cbm);
      const fit40 = Math.floor((67.7 * 0.85) / cbm);
      return {
        primary: { label: "20ft Container Est. Cartons", value: `${fmtNum(fit20, 0)} cartons` },
        metrics: [
          { label: "40ft Container Est. Cartons", value: `${fmtNum(fit40, 0)} cartons` },
          { label: "CBM per Carton", value: `${fmtNum(cbm, 4)} m³` },
        ],
      };
    },
  }),
];
