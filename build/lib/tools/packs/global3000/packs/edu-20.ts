import { calcDef, numField, n, fmtNum, fmtPct } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "hash-table-load-factor-probe-calc",
    hub: "education",
    title: "Hash Table Load Factor (α = n / m) & Probe Estimator",
    description: "Calculate hash table load factor and expected chaining / open-addressing probe counts.",
    keywords: ["hash table load factor", "data structures", "computer science"],
    fields: [
      numField("keysN", "Stored Keys (n)", 750, { min: 1, max: 1e9 }),
      numField("bucketsM", "Bucket Array Size (m)", 1024, { min: 1, max: 1e9 }),
    ],
    compute(v) {
      const alpha = Math.max(1, n(v.keysN, 750)) / Math.max(1, n(v.bucketsM, 1024));
      const linearProbes = alpha < 0.99 ? 0.5 * (1 + 1 / Math.pow(1 - alpha, 2)) : 999;
      return {
        primary: { label: "Load Factor (α)", value: fmtNum(alpha, 3) },
        metrics: [
          { label: "Chaining Avg Miss Probes", value: fmtNum(1 + alpha, 2) },
          { label: "Linear Probing Miss Est.", value: alpha < 0.99 ? fmtNum(linearProbes, 1) : "Full (>0.99)" },
        ],
      };
    },
  }),
  calcDef({
    slug: "fiber-optic-link-budget-margin-calc",
    hub: "education",
    title: "Fiber Optic Link Loss & Power Margin (dB) Calculator",
    description: "Calculate total optical attenuation (fiber km + splices + connectors) and link power margin in dB.",
    keywords: ["fiber optic link budget", "optical attenuation db", "networking"],
    fields: [
      numField("txPowerDbm", "Transmitter Power (dBm)", -3, { min: -30, max: 20, step: 0.5 }),
      numField("rxSensDbm", "Receiver Sensitivity (dBm)", -20, { min: -40, max: 0, step: 0.5 }),
      numField("km", "Fiber Cable Length (km)", 12, { min: 0.1, max: 500, step: 0.5 }),
      numField("lossPerKm", "Fiber Attenuation (dB/km, 1310nm≈0.35)", 0.35, { min: 0.15, max: 4.0, step: 0.05 }),
      numField("connPairs", "Connector Pairs (0.5 dB each)", 4, { min: 0, max: 30 }),
    ],
    compute(v) {
      const budget = n(v.txPowerDbm, -3) - n(v.rxSensDbm, -20);
      const totLoss = Math.max(0.1, n(v.km, 12)) * Math.max(0.15, n(v.lossPerKm, 0.35)) + Math.max(0, n(v.connPairs, 4)) * 0.5;
      const margin = budget - totLoss;
      return {
        primary: { label: "Optical Link Margin", value: `${fmtNum(margin, 2)} dB` },
        metrics: [
          { label: "Total Link Loss", value: `${fmtNum(totLoss, 2)} dB` },
          { label: "Link Status", value: margin >= 3 ? "Healthy (≥ 3 dB margin)" : margin >= 0 ? "Tight (< 3 dB)" : "Signal Too Weak (< 0 dB)" },
        ],
      };
    },
  }),
  calcDef({
    slug: "triangular-tetrahedral-numbers-calc",
    hub: "education",
    title: "Triangular (T_n) & Tetrahedral (Te_n) Number Calculator",
    description: "Compute the nth Triangular number n(n+1)/2 and 3D Tetrahedral cannonball-stack number n(n+1)(n+2)/6.",
    keywords: ["triangular number calculator", "tetrahedral number", "combinatorics"],
    fields: [numField("n", "Index n (≥ 1)", 15, { min: 1, max: 100000 })],
    compute(v) {
      const k = Math.max(1, Math.round(n(v.n, 15)));
      const tri = (k * (k + 1)) / 2;
      const tet = (k * (k + 1) * (k + 2)) / 6;
      return {
        primary: { label: `Triangular Number T_${k}`, value: fmtNum(tri, 0) },
        metrics: [{ label: `Tetrahedral Number Te_${k}`, value: fmtNum(tet, 0) }],
      };
    },
  }),
  calcDef({
    slug: "weighted-average-4-scores-calc",
    hub: "education",
    title: "Weighted Average of 4 Scores / Grades Calculator",
    description: "Compute weighted mean across 4 exams, courses, or rubric categories with custom percentage weights.",
    keywords: ["weighted average calculator", "grade calculator", "weighted mean"],
    fields: [
      numField("v1", "Score 1", 88, { min: -1e6, max: 1e6 }),
      numField("w1", "Weight 1 (%)", 20, { min: 0, max: 100 }),
      numField("v2", "Score 2", 92, { min: -1e6, max: 1e6 }),
      numField("w2", "Weight 2 (%)", 30, { min: 0, max: 100 }),
      numField("v3", "Score 3", 84, { min: -1e6, max: 1e6 }),
      numField("w3", "Weight 3 (%)", 25, { min: 0, max: 100 }),
      numField("v4", "Score 4", 95, { min: -1e6, max: 1e6 }),
      numField("w4", "Weight 4 (%)", 25, { min: 0, max: 100 }),
    ],
    compute(v) {
      const wSum = Math.max(0.001, n(v.w1, 20) + n(v.w2, 30) + n(v.w3, 25) + n(v.w4, 25));
      const num = n(v.v1, 88) * n(v.w1, 20) + n(v.v2, 92) * n(v.w2, 30) + n(v.v3, 84) * n(v.w3, 25) + n(v.v4, 95) * n(v.w4, 25);
      return {
        primary: { label: "Weighted Average", value: fmtNum(num / wSum, 2) },
        metrics: [{ label: "Total Weight Sum", value: `${fmtNum(wSum, 1)}%` }],
      };
    },
  }),
  calcDef({
    slug: "charles-law-v1t1-v2t2-gas-calc",
    hub: "education",
    title: "Charles's Law Isobaric Gas Volume (V₁/T₁ = V₂/T₂) Calc",
    description: "Calculate final gas volume V₂ at constant pressure when temperature changes from T₁ (°C) to T₂ (°C).",
    keywords: ["charles law calculator", "v1/t1=v2/t2", "chemistry gas"],
    fields: [
      numField("v1", "Initial Volume V₁ (L)", 5, { min: 0.01, max: 1e6 }),
      numField("t1C", "Initial Temp T₁ (°C)", 20, { min: -250, max: 3000 }),
      numField("t2C", "Final Temp T₂ (°C)", 100, { min: -250, max: 3000 }),
    ],
    compute(v) {
      const t1 = Math.max(1, n(v.t1C, 20) + 273.15);
      const t2 = Math.max(1, n(v.t2C, 100) + 273.15);
      const v2 = Math.max(0.01, n(v.v1, 5)) * (t2 / t1);
      return {
        primary: { label: "Final Gas Volume (V₂)", value: `${fmtNum(v2, 3)} L` },
        metrics: [{ label: "Volume Expansion Ratio", value: `${fmtNum(t2 / t1, 3)}×` }],
      };
    },
  }),
  calcDef({
    slug: "ideal-gas-moles-n-pv-rt-calc",
    hub: "education",
    title: "Ideal Gas Moles (n = PV / RT) Calculator",
    description: "Calculate number of moles (n) of an ideal gas from pressure (kPa), volume (L), and temperature (°C).",
    keywords: ["ideal gas moles calculator", "n=pv/rt", "stoichiometry"],
    fields: [
      numField("pKpa", "Pressure P (kPa)", 101.325, { min: 0.01, max: 1e7 }),
      numField("volL", "Volume V (Liters)", 22.414, { min: 0.001, max: 1e7 }),
      numField("tempC", "Temperature (°C)", 0, { min: -260, max: 4000 }),
    ],
    compute(v) {
      const pPa = Math.max(0.01, n(v.pKpa, 101.325)) * 1000;
      const vM3 = Math.max(0.001, n(v.volL, 22.414)) * 0.001;
      const tK = Math.max(1, n(v.tempC, 0) + 273.15);
      const mol = (pPa * vM3) / (8.3144626 * tK);
      return {
        primary: { label: "Gas Moles (n)", value: `${fmtNum(mol, 4)} mol` },
        metrics: [{ label: "Millimoles", value: `${fmtNum(mol * 1000, 1)} mmol` }],
      };
    },
  }),
  calcDef({
    slug: "nusselt-convective-heat-transfer-calc",
    hub: "education",
    title: "Convective Heat Transfer Coefficient from Nusselt Number",
    description: "Compute convective heat transfer coefficient h = (Nu · k) / L and Newton's cooling heat rate (W).",
    keywords: ["nusselt number calculator", "convective heat transfer", "mechanical engineering"],
    fields: [
      numField("nu", "Nusselt Number (Nu)", 45, { min: 0.5, max: 10000 }),
      numField("k", "Fluid Thermal Conductivity k (W/(m·K), Air≈0.026)", 0.026, { min: 0.001, max: 100, step: 0.005 }),
      numField("lenM", "Characteristic Length L (m)", 0.5, { min: 0.001, max: 100, step: 0.05 }),
    ],
    compute(v) {
      const h = (Math.max(0.5, n(v.nu, 45)) * Math.max(0.001, n(v.k, 0.026))) / Math.max(0.001, n(v.lenM, 0.5));
      return {
        primary: { label: "Convective Coefficient (h)", value: `${fmtNum(h, 2)} W/(m²·K)` },
        metrics: [{ label: "Heat Flux per 10°C ΔT", value: `${fmtNum(h * 10, 1)} W/m²` }],
      };
    },
  }),
  calcDef({
    slug: "impulse-momentum-impact-force-calc",
    hub: "education",
    title: "Impulse & Average Impact Force (F = m·Δv / Δt) Calc",
    description: "Calculate impulse (N·s) and average collision impact force (kN) from mass, velocity change, and contact time.",
    keywords: ["impulse impact force calculator", "momentum collision", "physics"],
    fields: [
      numField("massKg", "Object Mass (kg)", 1500, { min: 0.001, max: 1e9 }),
      numField("dvMs", "Velocity Change Δv (m/s)", 15, { min: 0.01, max: 1e5 }),
      numField("dtMs", "Impact / Contact Duration (ms)", 80, { min: 0.1, max: 60000 }),
    ],
    compute(v) {
      const imp = Math.max(0.001, n(v.massKg, 1500)) * Math.max(0.01, n(v.dvMs, 15));
      const fN = imp / (Math.max(0.1, n(v.dtMs, 80)) / 1000);
      return {
        primary: { label: "Average Impact Force", value: `${fmtNum(fN / 1000, 2)} kN` },
        metrics: [
          { label: "Impulse (Δp)", value: `${fmtNum(imp, 1)} N·s` },
          { label: "Peak Deceleration", value: `${fmtNum(fN / Math.max(0.001, n(v.massKg, 1500)) / 9.80665, 1)} g` },
        ],
      };
    },
  }),
];
