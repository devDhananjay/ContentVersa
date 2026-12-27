import { calcDef, numField, selField, n, s, fmtNum } from "../../global1000/helpers";
import type { CalcToolDef } from "../../../verse-types";

export const calc: CalcToolDef[] = [
  calcDef({
    slug: "physics-ohms-law-power-calc",
    hub: "education",
    title: "Ohm's Law Voltage, Current, Resistance & Power Calculator",
    description: "Compute electrical resistance, power (Watts), and energy per hour from voltage and current.",
    keywords: ["ohms law calculator", "voltage current power", "electrical resistance"],
    fields: [
      numField("volts", "Voltage (V)", 12, { min: 0, max: 1e6 }),
      numField("amps", "Current (A)", 2.5, { min: 0.0001, max: 1e5, step: 0.1 }),
    ],
    compute(v) {
      const V = Math.max(0, n(v.volts, 12));
      const I = Math.max(0.0001, n(v.amps, 2.5));
      return {
        primary: { label: "Resistance (R = V / I)", value: `${fmtNum(V / I, 3)} Ω` },
        metrics: [
          { label: "Power (P = V × I)", value: `${fmtNum(V * I, 2)} W` },
          { label: "Energy / Hour", value: `${fmtNum((V * I) / 1000, 4)} kWh` },
        ],
      };
    },
  }),
  calcDef({
    slug: "physics-rc-time-constant-calc",
    hub: "education",
    title: "RC Circuit Time Constant (τ) & Cutoff Frequency Calculator",
    description: "Calculate RC filter time constant τ = R×C, 99% charge time (5τ), and -3dB low-pass cutoff frequency.",
    keywords: ["rc time constant", "rc filter cutoff frequency", "electronics calculator"],
    fields: [
      numField("resOhm", "Resistance (Ω)", 10000, { min: 1, max: 1e9 }),
      numField("capUf", "Capacitance (µF)", 10, { min: 0.0001, max: 1e6, step: 0.1 }),
    ],
    compute(v) {
      const R = Math.max(1, n(v.resOhm, 10000));
      const C = Math.max(1e-10, n(v.capUf, 10) * 1e-6);
      const tau = R * C;
      const fc = 1 / (2 * Math.PI * R * C);
      return {
        primary: { label: "Time Constant (τ = R·C)", value: `${fmtNum(tau * 1000, 3)} ms` },
        metrics: [
          { label: "99.3% Charge Time (5τ)", value: `${fmtNum(tau * 5000, 2)} ms` },
          { label: "-3dB Cutoff Frequency", value: `${fmtNum(fc, 3)} Hz` },
        ],
      };
    },
  }),
  calcDef({
    slug: "physics-ideal-gas-law-calc",
    hub: "education",
    title: "Ideal Gas Law (PV = nRT) Pressure & Volume Calculator",
    description: "Solve for gas pressure in kPa and atm using PV = nRT from moles, temperature, and container volume.",
    keywords: ["ideal gas law calculator", "pv nrt", "chemistry pressure"],
    fields: [
      numField("moles", "Moles of Gas (n)", 2, { min: 0.001, max: 1e6 }),
      numField("tempC", "Temperature (°C)", 25, { min: -270, max: 5000 }),
      numField("volL", "Volume (Liters)", 22.4, { min: 0.01, max: 1e6 }),
    ],
    compute(v) {
      const nMol = Math.max(0.001, n(v.moles, 2));
      const T = Math.max(0.1, n(v.tempC, 25) + 273.15);
      const V = Math.max(0.01, n(v.volL, 22.4));
      const P_kpa = (nMol * 8.31446 * T) / V;
      return {
        primary: { label: "Gas Pressure", value: `${fmtNum(P_kpa, 2)} kPa` },
        metrics: [
          { label: "Pressure (atm)", value: `${fmtNum(P_kpa / 101.325, 3)} atm` },
          { label: "Absolute Temp (K)", value: `${fmtNum(T, 2)} K` },
        ],
      };
    },
  }),
  calcDef({
    slug: "chemistry-molarity-dilution-c1v1-calc",
    hub: "education",
    title: "Chemistry Dilution (C₁V₁ = C₂V₂) Volume Calculator",
    description: "Calculate stock solution volume V₁ and solvent volume needed to prepare a target molarity dilution.",
    keywords: ["c1v1 c2v2 calculator", "molarity dilution", "lab stock preparation"],
    fields: [
      numField("c1", "Stock Concentration C₁ (M)", 5, { min: 0.0001, max: 100 }),
      numField("c2", "Target Concentration C₂ (M)", 0.5, { min: 0.0001, max: 100 }),
      numField("v2", "Final Volume V₂ (mL)", 500, { min: 0.1, max: 1e6 }),
    ],
    compute(v) {
      const c1 = Math.max(0.0001, n(v.c1, 5));
      const c2 = Math.max(0.0001, n(v.c2, 0.5));
      const v2 = Math.max(0.1, n(v.v2, 500));
      const v1 = (c2 * v2) / c1;
      return {
        primary: { label: "Stock Volume Needed (V₁)", value: `${fmtNum(v1, 2)} mL` },
        metrics: [{ label: "Solvent / Water to Add", value: `${fmtNum(Math.max(0, v2 - v1), 2)} mL` }],
      };
    },
  }),
  calcDef({
    slug: "chemistry-henderson-hasselbalch-buffer-calc",
    hub: "education",
    title: "Henderson-Hasselbalch Buffer pH Calculator",
    description: "Calculate buffer solution pH from weak acid pKa and conjugate base [A⁻] to acid [HA] molar ratio.",
    keywords: ["henderson hasselbalch calculator", "buffer ph", "pka ratio"],
    fields: [
      numField("pka", "Acid pKa", 4.76, { min: -5, max: 20, step: 0.01 }),
      numField("baseM", "Conjugate Base [A⁻] (M)", 0.25, { min: 0.0001, max: 100, step: 0.01 }),
      numField("acidM", "Weak Acid [HA] (M)", 0.15, { min: 0.0001, max: 100, step: 0.01 }),
    ],
    compute(v) {
      const pka = n(v.pka, 4.76);
      const ratio = Math.max(0.0001, n(v.baseM, 0.25)) / Math.max(0.0001, n(v.acidM, 0.15));
      const ph = pka + Math.log10(ratio);
      return {
        primary: { label: "Buffer Solution pH", value: fmtNum(ph, 3) },
        metrics: [
          { label: "Base / Acid Ratio", value: fmtNum(ratio, 3) },
          { label: "log₁₀([A⁻]/[HA])", value: fmtNum(Math.log10(ratio), 3) },
        ],
      };
    },
  }),
  calcDef({
    slug: "chemistry-radioactive-half-life-calc",
    hub: "education",
    title: "Radioactive Decay & Half-Life Remaining Calculator",
    description: "Compute remaining isotope mass/activity N(t) = N₀ × (1/2)^(t / t½) after elapsed time.",
    keywords: ["half life calculator", "radioactive decay", "exponential decay"],
    fields: [
      numField("n0", "Initial Amount (N₀)", 100, { min: 0, max: 1e9 }),
      numField("halfLife", "Half-Life (t½)", 5.27, { min: 0.0001, max: 1e12 }),
      numField("elapsed", "Elapsed Time (t)", 12, { min: 0, max: 1e12 }),
    ],
    compute(v) {
      const n0 = Math.max(0, n(v.n0, 100));
      const hl = Math.max(0.0001, n(v.halfLife, 5.27));
      const t = Math.max(0, n(v.elapsed, 12));
      const rem = n0 * 0.5 ** (t / hl);
      return {
        primary: { label: "Remaining Quantity N(t)", value: fmtNum(rem, 4) },
        metrics: [
          { label: "Half-Lives Elapsed", value: fmtNum(t / hl, 3) },
          { label: "Decayed Percentage", value: `${fmtNum(n0 > 0 ? ((n0 - rem) / n0) * 100 : 0, 2)}%` },
        ],
      };
    },
  }),
  calcDef({
    slug: "physics-projectile-motion-range-calc",
    hub: "education",
    title: "Projectile Motion Range, Max Height & Flight Time Calculator",
    description: "Calculate horizontal range, apex height, and air time of a projectile launched at angle θ.",
    keywords: ["projectile motion calculator", "trajectory range", "kinematics"],
    fields: [
      numField("v0", "Launch Speed (m/s)", 30, { min: 0, max: 10000 }),
      numField("angleDeg", "Launch Angle (°)", 45, { min: 1, max: 89 }),
    ],
    compute(v) {
      const v0 = Math.max(0, n(v.v0, 30));
      const rad = (Math.min(89, Math.max(1, n(v.angleDeg, 45))) * Math.PI) / 180;
      const g = 9.80665;
      const vx = v0 * Math.cos(rad);
      const vy = v0 * Math.sin(rad);
      const tFlight = (2 * vy) / g;
      const hMax = (vy * vy) / (2 * g);
      const range = vx * tFlight;
      return {
        primary: { label: "Horizontal Range", value: `${fmtNum(range, 2)} m` },
        metrics: [
          { label: "Maximum Height", value: `${fmtNum(hMax, 2)} m` },
          { label: "Total Flight Time", value: `${fmtNum(tFlight, 2)} s` },
        ],
      };
    },
  }),
  calcDef({
    slug: "physics-doppler-shift-frequency-calc",
    hub: "education",
    title: "Acoustic Doppler Effect Observed Frequency Calculator",
    description: "Calculate observed sound frequency when source and observer move toward or away from each other.",
    keywords: ["doppler effect calculator", "observed frequency", "sound wave physics"],
    fields: [
      numField("f0", "Emitted Frequency (Hz)", 440, { min: 1, max: 1e8 }),
      numField("vSound", "Speed of Sound (m/s)", 343, { min: 50, max: 6000 }),
      numField("vSource", "Source Speed Toward Observer (m/s)", 25, { min: -300, max: 300 }),
    ],
    compute(v) {
      const f0 = Math.max(1, n(v.f0, 440));
      const c = Math.max(50, n(v.vSound, 343));
      const vs = Math.min(c - 1, Math.max(-c + 1, n(v.vSource, 25)));
      const fObs = f0 * (c / (c - vs));
      return {
        primary: { label: "Observed Frequency", value: `${fmtNum(fObs, 2)} Hz` },
        metrics: [{ label: "Frequency Shift (Δf)", value: `${fObs - f0 >= 0 ? "+" : ""}${fmtNum(fObs - f0, 2)} Hz` }],
      };
    },
  }),
  calcDef({
    slug: "stats-z-score-confidence-interval-calc",
    hub: "education",
    title: "Statistics Z-Score & 95% Confidence Interval Calculator",
    description: "Calculate standard error, Z-score, and 95% / 99% sample mean confidence intervals.",
    keywords: ["z score calculator", "confidence interval", "standard error"],
    fields: [
      numField("mean", "Sample Mean (x̄)", 74, { min: -1e6, max: 1e6 }),
      numField("popMean", "Population / Null Mean (μ)", 70, { min: -1e6, max: 1e6 }),
      numField("sd", "Standard Deviation (σ)", 12, { min: 0.001, max: 1e6 }),
      numField("nSize", "Sample Size (n)", 36, { min: 1, max: 1e8 }),
    ],
    compute(v) {
      const x = n(v.mean, 74);
      const mu = n(v.popMean, 70);
      const sd = Math.max(0.001, n(v.sd, 12));
      const nVal = Math.max(1, n(v.nSize, 36));
      const se = sd / Math.sqrt(nVal);
      const z = (x - mu) / se;
      const moe95 = 1.96 * se;
      return {
        primary: { label: "Z-Score", value: fmtNum(z, 3) },
        metrics: [
          { label: "Standard Error (SE)", value: fmtNum(se, 3) },
          { label: "95% CI", value: `[${fmtNum(x - moe95, 2)}, ${fmtNum(x + moe95, 2)}]` },
        ],
      };
    },
  }),
  calcDef({
    slug: "stats-chi-square-2x2-independence-calc",
    hub: "education",
    title: "2×2 Contingency Table Chi-Square (χ²) Calculator",
    description: "Compute Pearson's Chi-Square statistic (df=1) for a 2×2 categorical independence table.",
    keywords: ["chi square 2x2 calculator", "contingency table chi2", "hypothesis testing"],
    fields: [
      numField("a", "Cell (Row 1, Col 1)", 30, { min: 0, max: 1e9 }),
      numField("bVal", "Cell (Row 1, Col 2)", 20, { min: 0, max: 1e9 }),
      numField("c", "Cell (Row 2, Col 1)", 15, { min: 0, max: 1e9 }),
      numField("d", "Cell (Row 2, Col 2)", 35, { min: 0, max: 1e9 }),
    ],
    compute(v) {
      const a = Math.max(0, n(v.a, 30)), bVal = Math.max(0, n(v.bVal, 20));
      const c = Math.max(0, n(v.c, 15)), d = Math.max(0, n(v.d, 35));
      const N = a + bVal + c + d;
      const denom = (a + bVal) * (c + d) * (a + c) * (bVal + d);
      const chi2 = denom > 0 ? (N * (a * d - bVal * c) ** 2) / denom : 0;
      return {
        primary: { label: "Chi-Square (χ², df=1)", value: fmtNum(chi2, 4) },
        metrics: [
          { label: "Total Observations (N)", value: fmtNum(N, 0) },
          { label: "Significant @ α=0.05 (χ² > 3.841)", value: chi2 > 3.841 ? "Yes (p < 0.05)" : "No (p ≥ 0.05)" },
        ],
      };
    },
  }),
  calcDef({
    slug: "math-combinations-permutations-calc",
    hub: "education",
    title: "Permutations (nPr) & Combinations (nCr) Calculator",
    description: "Compute exact nPr permutations and nCr binomial combinations for probability and combinatorics.",
    keywords: ["ncr npr calculator", "combinations permutations", "binomial coefficient"],
    fields: [
      numField("nItems", "Total Items (n)", 12, { min: 0, max: 170 }),
      numField("rItems", "Chosen Items (r)", 4, { min: 0, max: 170 }),
    ],
    compute(v) {
      const N = Math.min(170, Math.max(0, Math.floor(n(v.nItems, 12))));
      const R = Math.min(N, Math.max(0, Math.floor(n(v.rItems, 4))));
      let npr = 1, ncr = 1;
      for (let i = 0; i < R; i++) {
        npr *= N - i;
        ncr = (ncr * (N - i)) / (i + 1);
      }
      return {
        primary: { label: "Combinations (nCr)", value: fmtNum(Math.round(ncr), 0) },
        metrics: [{ label: "Permutations (nPr)", value: fmtNum(Math.round(npr), 0) }],
      };
    },
  }),
  calcDef({
    slug: "global-ects-german-uk-grade-calc",
    hub: "education",
    title: "German (1.0–5.0) & UK Honours Grade to US 4.0 GPA Converter",
    description: "Convert German Bavarian formula grades (1.0–5.0) or percentage scores to US 4.0 GPA and UK Honours equivalents.",
    keywords: ["german grade to gpa", "bavarian formula calculator", "ects gpa converter"],
    fields: [
      numField("scorePct", "Obtained Percentage (%)", 82, { min: 0, max: 100 }),
      numField("passPct", "Minimum Pass Percentage (%)", 50, { min: 20, max: 75 }),
    ],
    compute(v) {
      const pct = Math.min(100, Math.max(0, n(v.scorePct, 82)));
      const pass = Math.min(90, Math.max(10, n(v.passPct, 50)));
      const german = pct < pass ? 5.0 : Math.min(4.0, Math.max(1.0, 1 + 3 * ((100 - pct) / (100 - pass))));
      const usGpa = Math.min(4.0, Math.max(0, (pct / 100) * 4));
      const ukClass = pct >= 70 ? "First Class (1st)" : pct >= 60 ? "Upper Second (2:1)" : pct >= 50 ? "Lower Second (2:2)" : pct >= 40 ? "Third (3rd)" : "Fail";
      return {
        primary: { label: "German Grade (Bavarian)", value: fmtNum(german, 2) },
        metrics: [
          { label: "US 4.0 Scale Approx.", value: fmtNum(usGpa, 2) },
          { label: "UK Honours Equivalent", value: ukClass },
        ],
      };
    },
  }),
];
